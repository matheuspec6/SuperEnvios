import { NextResponse } from "next/server"
import { getQueue } from "@/server/queue"
import { supabase } from "@/lib/supabase"
import Redis from "ioredis"

export async function GET(request: Request) {
  try {
    const url = new URL(request.url)
    const campaignId = url.searchParams.get("campaignId") || undefined
    const limit = Number(url.searchParams.get("limit") || 100)
    let queueUrl: string | undefined = undefined
    if (campaignId) {
      try {
        const { data: campaign } = await supabase
          .from("campaigns")
          .select("settings")
          .eq("id", campaignId)
          .maybeSingle()
        const settings = (campaign && typeof campaign.settings === "object") ? campaign.settings : {}
        if (settings && typeof settings.queue_redis_url === "string" && settings.queue_redis_url) {
          queueUrl = String(settings.queue_redis_url)
        }
      } catch {}
    }
    const queue = queueUrl ? getQueue(queueUrl) : getQueue()
    const counts = await queue.getJobCounts("waiting", "delayed", "active", "completed", "failed")
    let byCampaign: any = null
    if (campaignId) {
      const statuses = ["waiting", "delayed", "active", "completed", "failed"] as const
      const totals: Record<string, number> = { waiting: 0, delayed: 0, active: 0, completed: 0, failed: 0 }
      const batch = Math.max(50, Math.min(1000, Number.isFinite(limit) ? limit : 100))
      for (const s of statuses) {
        let start = 0
        while (true) {
          const jobs = await queue.getJobs([s], start, start + batch - 1)
          if (!jobs.length) break
          for (const j of jobs) {
            if ((j.data as any)?.campaignId === campaignId) totals[s]++
          }
          start += batch
        }
      }
      byCampaign = { campaignId, totals }
    }
    return NextResponse.json({ counts, byCampaign })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || String(e) }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const campaignId = String(body.campaignId || "")
    const action = String(body.action || "verify")
    const limit = Number(body.limit || 1000)
    if (!campaignId) {
      return NextResponse.json({ error: "missing_campaignId" }, { status: 400 })
    }
    const { data: campaign } = await supabase
      .from("campaigns")
      .select("id, message_template, settings, start_date, end_date")
      .eq("id", campaignId)
      .maybeSingle()
    if (!campaign) {
      return NextResponse.json({ error: "campaign_not_found" }, { status: 404 })
    }
    const settings = (campaign.settings && typeof campaign.settings === "object") ? campaign.settings : {}
    const splitCount = Math.max(1, Number(settings.split_count) || 1)
    const intervalMinSec = Math.max(0, Number(settings.message_interval_min ?? settings.message_interval) || 0)
    const intervalMaxSec = Math.max(intervalMinSec, Number(settings.message_interval_max ?? settings.message_interval) || intervalMinSec)
    const intervalRandom = settings.message_interval_random !== undefined ? !!settings.message_interval_random : false
    const groupMinSec = Math.max(0, Number(settings.group_interval_min ?? settings.group_interval) || 0)
    const groupMaxSec = Math.max(groupMinSec, Number(settings.group_interval_max ?? settings.group_interval) || groupMinSec)
    const groupRandom = settings.group_interval_random !== undefined ? !!settings.group_interval_random : false
    const pickMessageInterval = () => intervalRandom ? Math.floor(Math.random() * (intervalMaxSec - intervalMinSec + 1)) + intervalMinSec : intervalMinSec
    const pickGroupInterval = () => groupRandom ? Math.floor(Math.random() * (groupMaxSec - groupMinSec + 1)) + groupMinSec : groupMinSec
    const intervalSec = intervalMinSec
    const groupIntervalSec = groupMinSec
    const instances = Array.isArray(settings.instances) ? settings.instances : []
    const scheduleStart = settings.schedule_start || campaign.start_date
    const scheduleEnd = settings.schedule_end || campaign.end_date
    const startMs = scheduleStart ? new Date(scheduleStart).getTime() : Date.now()
    const endMs = scheduleEnd ? new Date(scheduleEnd).getTime() : null
    const messageText = String(campaign.message_template || "")
    const isMenu = settings.message_type === "menu"
    const menuChoices = Array.isArray(settings.menu_choices) ? settings.menu_choices : []
    const menuFooter = settings.menu_footer_text ? String(settings.menu_footer_text) : undefined
    const menuImage = settings.menu_image_button ? String(settings.menu_image_button) : undefined

    const { data: leads } = await supabase
      .from("leads")
      .select("name, phone, custom_fields, status, created_at")
      .eq("campaign_id", campaignId)
      .in("status", ["pendente", "agendado"])
      .order("created_at", { ascending: true })

    const redisUrl = (settings && typeof settings.queue_redis_url === "string" && settings.queue_redis_url)
      ? String(settings.queue_redis_url)
      : (process.env.REDIS_URL || "redis://127.0.0.1:6379")
    const queue = getQueue(redisUrl)
    const statuses = ["waiting", "delayed", "active"] as const
    const totals: Record<string, number> = { waiting: 0, delayed: 0, active: 0 }
    const existingNumbers = new Set<string>()
    const batch = Math.max(50, Math.min(1000, Number.isFinite(limit) ? limit : 1000))
    for (const s of statuses) {
      let start = 0
      while (true) {
        const jobs = await queue.getJobs([s], start, start + batch - 1)
        if (!jobs.length) break
        for (const j of jobs) {
          if ((j.data as any)?.campaignId === campaignId) {
            totals[s]++
            const num = String((j.data as any)?.number || "").replace(/\D/g, "")
            if (num) existingNumbers.add(num)
          }
        }
        start += batch
      }
    }

    const pendingLeads = Array.isArray(leads) ? leads : []
    const missingLeads = pendingLeads.filter((l: any) => {
      const num = String(l.phone || "").replace(/\D/g, "")
      return num && !existingNumbers.has(num)
    })

    if (action === "verify") {
      const completedNumbers = new Set<string>()
      const failedNumbers = new Set<string>()
      {
        let start = 0
        while (true) {
          const jobs = await queue.getJobs(["completed"], start, start + batch - 1)
          if (!jobs.length) break
          for (const j of jobs) {
            if ((j.data as any)?.campaignId === campaignId) {
              const num = String((j.data as any)?.number || "").replace(/\D/g, "")
              if (num) completedNumbers.add(num)
            }
          }
          start += batch
        }
      }
      {
        let start = 0
        while (true) {
          const jobs = await queue.getJobs(["failed"], start, start + batch - 1)
          if (!jobs.length) break
          for (const j of jobs) {
            if ((j.data as any)?.campaignId === campaignId) {
              const num = String((j.data as any)?.number || "").replace(/\D/g, "")
              if (num) failedNumbers.add(num)
            }
          }
          start += batch
        }
      }
      const toUpdateSuccess = pendingLeads.filter((l: any) => completedNumbers.has(String(l.phone || "").replace(/\D/g, "")))
      const toUpdateFail = pendingLeads.filter((l: any) => failedNumbers.has(String(l.phone || "").replace(/\D/g, "")))
      if (toUpdateSuccess.length) {
        for (const it of toUpdateSuccess) {
          const num = String(it.phone || "").replace(/\D/g, "")
          await supabase
            .from("leads")
            .update({ status: "enviado", sent_at: new Date().toISOString(), error_reason: null })
            .eq("campaign_id", campaignId)
            .eq("phone", num)
        }
      }
      if (toUpdateFail.length) {
        for (const it of toUpdateFail) {
          const num = String(it.phone || "").replace(/\D/g, "")
          await supabase
            .from("leads")
            .update({ status: "falhou", sent_at: null })
            .eq("campaign_id", campaignId)
            .eq("phone", num)
        }
      }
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

    let retryResult: any = null
    if (action === "retry") {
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
      const redisUrlRetry = redisUrl
      try {
        const probe = new Redis(redisUrlRetry)
        await probe.ping()
        probe.disconnect()
      } catch {
        return NextResponse.json({ error: "redis_unavailable" }, { status: 503 })
      }
      const sendQueue = getQueue(redisUrlRetry)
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
      const blocks: any[] = []
      const chunks: any[] = []
      const effectiveSplitCount = instances.length ? instances.length : splitCount
      for (let i = 0; i < missingLeads.length; i += effectiveSplitCount) {
        chunks.push(missingLeads.slice(i, i + effectiveSplitCount))
      }
      let cursorSec = 0
      for (let i = 0; i < chunks.length; i++) {
        const group = chunks[i]
        const groupStartSec = cursorSec
        const offsets: number[] = []
        let leadCursor = 0
        for (let k = 0; k < group.length; k++) {
          if (k === 0) {
            offsets.push(0)
          } else {
            leadCursor += pickMessageInterval()
            offsets.push(leadCursor)
          }
        }
        const blockDuration = offsets.length ? offsets[offsets.length - 1] : 0
        const lastLeadOffset = groupStartSec + blockDuration
        const when = new Date(startMs + groupStartSec * 1000)
        const lastLeadAt = new Date(startMs + lastLeadOffset * 1000)
        if (endMs && (when.getTime() > endMs || lastLeadAt.getTime() > endMs)) {
          cursorSec += blockDuration
          if (i < chunks.length - 1) cursorSec += pickGroupInterval()
          continue
        }
        const instance = instances.length ? instances[i % instances.length] : null
        blocks.push({
          index: i + 1,
          scheduledAt: when.getTime(),
          leadDelaysSec: offsets,
          leads: group.map((g: any, leadIndex: number) => {
            const digits = String(g.phone || "").replace(/\D/g, "")
            const leadInstance = instances.length ? instances[leadIndex % instances.length] : null
            return { name: g.name, phone: digits, original: g.custom_fields, instance: leadInstance }
          }),
          message: isMenu ? JSON.stringify({
            type: "menu",
            text: messageText,
            choices: menuChoices,
            footerText: menuFooter,
            imageButton: menuImage
          }) : messageText,
          instance
        })
        cursorSec += blockDuration
        if (i < chunks.length - 1) cursorSec += pickGroupInterval()
      }
      let enqueued = 0
      let planned = 0
      for (const b of blocks) {
        const when = new Date(b.scheduledAt).getTime()
        const now = Date.now()
        const delay = Math.max(0, when - now)
        const instance = b.instance
        const list = Array.isArray(b.leads) ? b.leads : []
        const leadDelays = Array.isArray(b.leadDelaysSec) ? b.leadDelaysSec : null
        planned += list.length
        for (let i = 0; i < list.length; i++) {
          const lead = list[i]
          const number = String(lead.phone || "").replace(/\D/g, "")
          const rawMsg = String(b.message || "")
          let text = ""
          let choices: string[] | undefined = undefined
          let footerText: string | undefined = undefined
          let imageButton: string | undefined = undefined
          try {
            const parsed = JSON.parse(rawMsg)
            const isMenu = !!parsed && typeof parsed === "object" && ((parsed.type === "menu") || (Array.isArray(parsed.choices) && parsed.choices.length))
            if (isMenu) {
              text = String(parsed.text || "")
              if (Array.isArray(parsed.choices) && parsed.choices.length) {
                choices = parsed.choices.map((c: any) => String(c))
              }
              footerText = parsed.footerText ? String(parsed.footerText) : undefined
              imageButton = parsed.imageButton ? String(parsed.imageButton) : undefined
            } else {
              text = rawMsg
            }
          } catch {
            text = rawMsg
          }
          if (!number || !text) continue
          const leadDelay = delay + ((leadDelays && Number.isFinite(leadDelays[i])) ? Number(leadDelays[i]) * 1000 : i * intervalSec * 1000)
          const jobData: any = { number, text, campaignId, delay: 0, provider: "uazapi" }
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
          enqueued++
        }
      }
      retryResult = { planned, enqueued }
      try {
        const nextSettings = {
          ...settings,
          queue_retry_planned: retryResult?.planned ?? 0,
          queue_retry_enqueued: retryResult?.enqueued ?? 0,
          queue_retry_at: new Date().toISOString(),
          queue_redis_url: redisUrlRetry
        }
        await supabase
          .from("campaigns")
          .update({ settings: nextSettings })
          .eq("id", campaignId)
      } catch {}
    }

    return NextResponse.json({
      ok: true,
      redis: totals,
      pending: pendingLeads.length,
      missing: missingLeads.length,
      retry: retryResult
    })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || String(e) }, { status: 500 })
  }
}
