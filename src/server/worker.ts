import { Worker } from "bullmq"
import { createClient } from "@supabase/supabase-js"
import { getQueue } from "./queue"
import { processAutomationJob } from "@/lib/automation-runner"

const workers = new Map<string, Worker>()
let supabaseServer: any = null

function getSupabaseServer(): any {
  if (supabaseServer) return supabaseServer
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ""
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY
    || process.env.SUPABASE_SERVICE_KEY
    || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    || ""
  supabaseServer = createClient(supabaseUrl, supabaseKey, { auth: { persistSession: false } })
  return supabaseServer
}

async function withTimeout<T>(ms: number, fn: () => Promise<T>): Promise<T> {
  return await new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("job_timeout")), ms)
    fn().then(
      (value) => {
        clearTimeout(timer)
        resolve(value)
      },
      (error) => {
        clearTimeout(timer)
        reject(error)
      }
    )
  })
}

export function ensureWorker(url?: string): Worker {
  // 1. Ensure Automation Worker (Always on default Redis)
  const defaultRedisUrl = process.env.REDIS_URL || "redis://127.0.0.1:6379"
  const automationKey = `automation:${defaultRedisUrl}`
  
  if (!workers.has(automationKey)) {
      console.log(`[Worker] Starting worker for queue: automation`)
      const w = new Worker("automation", async job => {
          try {
            await processAutomationJob(job)
          } catch (e: any) {
            console.error(`[Automation Worker] Job ${job.id} failed: ${e.message}`)
            throw e
          }
      }, { 
          connection: { url: defaultRedisUrl },
          concurrency: 10,
          removeOnComplete: { count: 1000 },
          removeOnFail: { count: 5000 }
      })
      w.on("error", err => console.error("[Automation Worker] Connection error:", err))
      workers.set(automationKey, w)
  }

  // 2. Ensure SendMessages Worker (Can be on custom Redis)
  const key = url || defaultRedisUrl
  if (!workers.has(key)) {
    console.log(`[Worker] Starting worker for queue: sendMessages`)
    const w = new Worker(
      "sendMessages",
      async job => {
        console.log(`[Worker] Processing job ${job.id}: ${job.name}`)
        return await withTimeout(35000, async () => {
          const data = job.data as {
          baseUrl: string
          instance: string
          number: string
          text: string
          campaignId?: string
          blockIndex?: number
          delay?: number
          attemptedInstances?: string[] // Rastreia instâncias já tentadas
          provider?: string
          }
          let timeoutId: any = undefined
          let controller: AbortController | undefined = undefined

          const supabase = getSupabaseServer()
          try {
          const campaignId = data.campaignId
          let campaignName = ""
          if (campaignId) {
            try {
              const { data: campaign } = await supabase
                .from("campaigns")
                .select("status, name")
                .eq("id", campaignId)
                .maybeSingle()
              const status = String(campaign?.status || "")
              campaignName = String(campaign?.name || "").trim()
              if (status === "cancelado" || status === "excluido") {
                console.log(`[Worker] Job skipped: Campaign ${campaignId} status is ${status}`)
                return { ok: true, skipped: true, reason: status, campaignId }
              }
            } catch {}
          }

          controller = new AbortController()
          timeoutId = setTimeout(() => controller?.abort(), 30000)
          let ok = false
          let status = 0
          let body: any = null
          let endpoint = ""
          let payload: any = {}

          const uazapiUrl = (process.env.UAZAPI_ADMIN_URL || process.env.UAZAPI_URL || "https://free.uazapi.com").replace(/\/$/, "")
          let uazapiToken = String((data as any).uazapiToken || "").trim()
          
          if (!uazapiToken) {
            const name = String((data as any).instance || "").trim()
            if (name) {
              try {
                const { data: setting } = await supabase
                  .from("app_settings")
                  .select("value")
                  .eq("key", `uazapi_token_${name}`)
                  .maybeSingle()
                if (setting?.value) {
                  uazapiToken = String(setting.value).trim()
                }
              } catch {}
            }
          }
          
          console.log(`[Worker] Config: URL=${uazapiUrl}, Token=${uazapiToken ? '***' : 'MISSING'}, Instance=${data.instance}, Phone=${data.number}`)

          if (!uazapiUrl || !uazapiToken) {
             console.error("[Worker] Configuração da Uazapi incompleta (URL ou Token ausente)")
             throw new Error("Configuração da Uazapi incompleta (URL ou Token ausente)")
          }

          const hasChoices = Array.isArray((data as any).choices) && ((data as any).choices).length > 0
          if (hasChoices) {
            endpoint = `${uazapiUrl}/send/menu`
            payload = {
              number: data.number,
              type: "button",
              text: data.text,
              choices: (data as any).choices,
              footerText: (data as any).footerText || undefined,
              imageButton: (data as any).imageButton || undefined
            }
          } else {
            endpoint = `${uazapiUrl}/send/text`
            payload = {
              number: data.number,
              text: data.text
            }
          }

          console.log(`[Worker] Sending request to ${endpoint}...`)
          const resp = await fetch(endpoint, {
            method: "POST",
            headers: {
              "Accept": "application/json",
              "Content-Type": "application/json",
              "Token": uazapiToken
            },
            body: JSON.stringify(payload),
            signal: controller.signal
          })
          
          if (timeoutId) clearTimeout(timeoutId)
          status = resp.status
          ok = resp.ok
          
          try {
             const txt = await resp.text()
             try { body = JSON.parse(txt) } catch { body = txt }
          } catch {}
          
          console.log(`[Worker] Response status=${status}, ok=${ok}, body=${JSON.stringify(body)}`)
          
          const phone = String(data.number || "").replace(/\D/g, "")
          
          if (campaignId && phone) {
            try {
              const error_reason = ok ? null : (typeof body === "string" ? body : JSON.stringify(body))
              let extras: any = {}
              try {
                const { data: leadRow } = await supabase
                  .from("leads")
                  .select("id, custom_fields")
                  .eq("campaign_id", campaignId)
                  .eq("phone", phone)
                  .maybeSingle()
                if (leadRow && typeof leadRow.custom_fields === "object" && leadRow.custom_fields) {
                  extras = leadRow.custom_fields
                }
              } catch {}
              const updatedExtras = { ...(extras || {}), instance: data.instance }
              
              // Só atualiza como falha definitiva se NÃO for lançar erro (ou seja, erros 400/401/404 que não adianta tentar de novo)
              // Se o job falhar por throw, o BullMQ não executa isso agora, só quando esgotar as tentativas
              await supabase
                .from("leads")
                .update({ status: ok ? "enviado" : "falhou", error_reason, sent_at: ok ? new Date().toISOString() : null, custom_fields: updatedExtras })
                .eq("campaign_id", campaignId)
                .eq("phone", phone)
            } catch {}

            // Criar card no Kanban se solicitado
            if (ok && (data as any).kanbanBoardId) {
                const boardId = (data as any).kanbanBoardId
                try {
                    const { data: cols } = await supabase
                        .from("kanban_columns")
                        .select("id")
                        .eq("board_id", boardId)
                        .order("position", { ascending: true })
                    
                    if (cols && cols.length > 0) {
                        const colIds = cols.map((c: any) => c.id)
                        const firstColId = cols[0].id
                        const baseName = (data as any).name || phone
                        const contactName = campaignName ? `${campaignName} - ${baseName}` : baseName
                        
                        // Tenta encontrar contato existente pelo telefone para vincular
                        let contactId = null
                        if (phone) {
                          const { data: contact } = await supabase
                            .from("contacts")
                            .select("id")
                            .eq("phone", phone)
                            .maybeSingle()
                          if (contact) contactId = contact.id
                        }

                        // Verifica duplicidade no board inteiro
                        let query = supabase
                          .from("kanban_cards")
                          .select("id", { count: 'exact', head: true })
                          .in("column_id", colIds)
                        
                        if (contactId) {
                          query = query.eq("contact_id", contactId)
                        } else {
                          query = query.eq("content", contactName)
                        }
                        
                        const { count } = await query
                        
                        if (count && count > 0) {
                          console.log(`[Worker] Card já existe para ${contactName} (contact_id=${contactId}) no board ${boardId}. Ignorando.`)
                        } else {
                          const { data: maxPos } = await supabase
                              .from("kanban_cards")
                              .select("position")
                              .eq("column_id", firstColId)
                              .order("position", { ascending: false })
                              .limit(1)
                          
                          const newPos = (maxPos && maxPos.length > 0) ? (maxPos[0].position + 1024) : 1024
  
                          await supabase
                              .from("kanban_cards")
                              .insert({
                                  column_id: firstColId,
                                  content: contactName,
                                  position: newPos,
                                  contact_id: contactId,
                                  created_at: new Date().toISOString()
                              })
                        }
                    }
                } catch (e) {
                    console.error("[Worker] Failed to create Kanban card:", e)
                }
            }
            
            // Atualiza status da campanha
            try {
              const { data: stats } = await supabase
                .from("campaign_stats")
                .select("*")
                .eq("campaign_id", campaignId)
                .maybeSingle()
              if (stats) {
                const pending = Number(stats.pending_count || 0)
                const scheduled = Number(stats.scheduled_count || 0)
                const next = pending + scheduled > 0 ? "processando" : "concluido"
                await supabase
                  .from("campaigns")
                  .update({ status: next })
                  .eq("id", campaignId)
              }
            } catch {}
          }
          
          return { ok, status, body, endpoint, payload, campaignId, blockIndex: data.blockIndex }

          } catch (err: any) {
            if (timeoutId) clearTimeout(timeoutId)
            try {
              const campaignId = (job.data as any)?.campaignId
              const phone = String((job.data as any)?.number || "").replace(/\D/g, "")
              if (campaignId && phone) {
                const error_reason = typeof err?.message === "string" ? err.message : String(err)
                await supabase
                  .from("leads")
                  .update({ status: "falhou", error_reason, sent_at: null })
                  .eq("campaign_id", campaignId)
                  .eq("phone", phone)
                try {
                  const { data: stats } = await supabase
                    .from("campaign_stats")
                    .select("*")
                    .eq("campaign_id", campaignId)
                    .maybeSingle()
                  if (stats) {
                    const pending = Number(stats.pending_count || 0)
                    const scheduled = Number(stats.scheduled_count || 0)
                    const next = pending + scheduled > 0 ? "processando" : "concluido"
                    await supabase
                      .from("campaigns")
                      .update({ status: next })
                      .eq("id", campaignId)
                      .neq("status", "cancelado")
                      .neq("status", "excluido")
                      .neq("status", "deleted")
                  }
                } catch {}
              }
            } catch {}
            throw err
          }
        })
      },
      { 
        connection: { url: key },
        concurrency: 3, // Processa 3 mensagens simultaneamente
        limiter: { max: 10, duration: 1000 },
        lockDuration: 35000, // Garante que o job não expire enquanto processa (35s)
        stalledInterval: 10000,
        maxStalledCount: 2
      }
    )
    w.on("error", (err) => {
      console.error("Worker error:", err?.message || err)
    })
    workers.set(key, w)
  }
  return workers.get(key)!
}
