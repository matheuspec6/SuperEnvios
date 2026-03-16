import { NextResponse } from "next/server"
import { getQueue } from "@/server/queue"
import { ensureWorker } from "@/server/worker"
import { supabase } from "@/lib/supabase"
import Redis from "ioredis"

async function enqueueBlocksFromPlan(plan: any, trackEnqueue?: boolean) {
  const body = plan || {}
  const blocks = Array.isArray(body.blocks) ? body.blocks : []
  const campaignId = body.campaignId ? String(body.campaignId) : undefined
  const kanbanBoardId = body.kanbanBoardId ? String(body.kanbanBoardId) : undefined
  const intervalSec = Math.max(0, Number(body.intervalSec) || 0)
  const now = Date.now()

  const provider = "uazapi"

  const tokensByName = new Map<string, string>()
  try {
    const adminUrl = (process.env.UAZAPI_ADMIN_URL || process.env.UAZAPI_URL || "").replace(/\/$/, "")
    const adminToken = (process.env.UAZAPI_ADMIN_TOKEN || "").trim()
    if (adminUrl && adminToken) {
      const resp = await fetch(`${adminUrl}/instance/all`, {
        headers: { Accept: "application/json", AdminToken: adminToken },
        cache: "no-store",
      })
      if (resp.ok) {
        const json = await resp.json()
        if (Array.isArray(json)) {
          for (const it of json) {
            const nm = String(it?.name || "").trim()
            const tk = String(it?.token || "")
            const st = String(it?.status || "").toLowerCase().trim()
            if (nm && tk && st === "connected") tokensByName.set(nm, tk)
          }
        }
      }
    }
    try {
      const { data: tokenRows } = await supabase
        .from("app_settings")
        .select("key, value")
        .like("key", "uazapi_token_%")
      if (Array.isArray(tokenRows)) {
        for (const row of tokenRows) {
          const key = String(row.key || "")
          const nm = key.startsWith("uazapi_token_") ? key.substring("uazapi_token_".length) : ""
          const tk = String(row.value || "")
          if (nm && tk && !tokensByName.has(nm)) {
            tokensByName.set(nm, tk)
          }
        }
      }
    } catch {}
  } catch {}

  let count = 0
  let planned = 0
  let url = process.env.REDIS_URL || "redis://127.0.0.1:6379"
  if (body.redisUrl) {
    url = String(body.redisUrl)
  } else if (body.redisHost && body.redisPort) {
    const host = String(body.redisHost)
    const port = Number(body.redisPort)
    const pw = body.redisPassword ? String(body.redisPassword) : ""
    url = pw ? `redis://:${pw}@${host}:${port}` : `redis://${host}:${port}`
  }
  try {
    const probe = new Redis(url)
    await probe.ping()
    probe.disconnect()
  } catch {
    return { enqueued: 0, planned: 0, skipped: 0, redisUrl: url, error: "redis_unavailable" }
  }
  ensureWorker(url)
  const sendQueue = getQueue(url)
  const normalize = (s: any) => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim()
  const getTokenForName = (name?: string) => {
    const chosen = String(name || "").trim()
    if (!chosen) return ""
    const direct = tokensByName.get(chosen) || ""
    if (direct) return direct
    const nChosen = normalize(chosen)
    for (const [key, value] of tokensByName.entries()) {
      if (normalize(key) === nChosen) return value
    }
    return ""
  }
  const applyTemplate = (tpl: string, lead: any) => {
    const name = String(lead?.name ?? "")
    const phone = String(lead?.phone ?? "")
    const extras = typeof lead?.original === "object" && lead.original ? lead.original : {}
    const fullName = name || String(extras?.nome ?? extras?.name ?? "")
    const firstName = String(fullName).trim().split(/\s+/)[0] || ""
    const map = new Map<string, string>()
    map.set("nome", name)
    map.set("name", name)
    map.set("primeiro.nome", firstName)
    map.set("primeiro_nome", firstName)
    map.set("primeironome", firstName)
    map.set("telefone", phone)
    map.set("whatsapp", phone)
    map.set("celular", phone)
    map.set("phone", phone)
    map.set("numero", phone)
    Object.keys(extras).forEach((k) => {
      const v = extras[k]
      map.set(k, String(v ?? ""))
      map.set(normalize(k), String(v ?? ""))
    })
    return String(tpl || "").replace(/\{([^}]+)\}/g, (_m, key) => {
      const k = String(key || "")
      const n = normalize(k)
      if (map.has(k)) return map.get(k) as string
      if (map.has(n)) return map.get(n) as string
      return _m
    })
  }
  for (const b of blocks) {
    const when = new Date(b.scheduledAt).getTime()
    const delay = Math.max(0, when - now)
    const instance = b.instance
    const blockIndex = typeof b.index === "number" ? Number(b.index) : undefined
    const list = Array.isArray(b.leads) ? b.leads : []
    const leadDelays = Array.isArray(b.leadDelaysSec) ? b.leadDelaysSec : null
    planned += list.length
    for (let i = 0; i < list.length; i++) {
      const lead = list[i]
      const number = String(lead.phone || "").replace(/\D/g, "")
      let text = ""
      let choices: string[] | undefined = undefined
      let footerText: string | undefined = undefined
      let imageButton: string | undefined = undefined
      let jobProvider = provider
      const rawMsg = String(b.message || "")
      try {
        const parsed = JSON.parse(rawMsg)
        const isMenu = !!parsed && typeof parsed === "object" && ((parsed.type === "menu") || (Array.isArray(parsed.choices) && parsed.choices.length))
        if (isMenu) {
          text = applyTemplate(String(parsed.text || ""), lead)
          if (Array.isArray(parsed.choices) && parsed.choices.length) {
            choices = parsed.choices.map((c: any) => String(c))
          }
          footerText = parsed.footerText ? String(parsed.footerText) : undefined
          imageButton = parsed.imageButton ? String(parsed.imageButton) : undefined
          jobProvider = "uazapi"
        } else {
          text = applyTemplate(rawMsg, lead)
        }
      } catch {
        text = applyTemplate(rawMsg, lead)
      }
      if (!number || !text) continue
      const leadDelay = delay + ((leadDelays && Number.isFinite(leadDelays[i])) ? Number(leadDelays[i]) * 1000 : i * intervalSec * 1000)
      const jobData: any = { number, text, campaignId, blockIndex, delay: 0, provider: jobProvider, name: lead.name }
      if (kanbanBoardId) jobData.kanbanBoardId = kanbanBoardId
      if (choices && choices.length) jobData.choices = choices
      if (footerText) jobData.footerText = footerText
      if (imageButton) jobData.imageButton = imageButton
      const leadInstance = lead && (lead as any).instance ? String((lead as any).instance) : ""
      let chosen = leadInstance || (instance ? String(instance) : "")
      if (!chosen && tokensByName.size > 0) {
        chosen = Array.from(tokensByName.keys())[0]
      }
      jobData.instance = chosen
      const tk = getTokenForName(chosen)
      if (tk) jobData.uazapiToken = tk

      await sendQueue.add(
        "send-text",
        jobData,
        { 
          delay: leadDelay, 
          removeOnComplete: { count: 1000, age: 24 * 3600 }, 
          removeOnFail: { count: 5000, age: 7 * 24 * 3600 },
          attempts: 5,
          backoff: {
            type: 'exponential',
            delay: 10000
          }
        }
      )
      count++
    }
  }
  const skipped = Math.max(0, planned - count)
  if (trackEnqueue !== false && campaignId) {
    try {
      const { data: camp } = await supabase
        .from("campaigns")
        .select("settings")
        .eq("id", campaignId)
        .maybeSingle()
      const settings = (camp && typeof camp.settings === "object" && camp.settings) ? camp.settings : {}
      const nextSettings = { 
        ...settings, 
        queue_expected: planned, 
        queue_enqueued: count, 
        queue_enqueued_at: new Date().toISOString(),
        queue_redis_url: url
      }
      await supabase
        .from("campaigns")
        .update({ settings: nextSettings })
        .eq("id", campaignId)
    } catch {}
  }
  return { enqueued: count, planned, skipped, redisUrl: url }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const result = await enqueueBlocksFromPlan(body, true)
    if (result && (result as any).error === "redis_unavailable") {
      return NextResponse.json({ error: "redis_unavailable" }, { status: 503 })
    }
    return NextResponse.json({ enqueued: result.enqueued, planned: result.planned, skipped: result.skipped })
  } catch {
    return NextResponse.json({ enqueued: 0 }, { status: 200 })
  }
}
