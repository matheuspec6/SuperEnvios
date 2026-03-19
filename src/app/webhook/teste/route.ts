import { NextResponse } from "next/server"
import { supabase } from "@/lib/supabase"

const webhookBase = (process.env.WEBHOOK_BASE_URL || process.env.NEXT_PUBLIC_WEBHOOK_BASE_URL || "").replace(/\/$/, "")

export async function GET(req: Request) {
  try {
    const url = new URL(req.url)
    const q = Object.fromEntries(url.searchParams.entries())
    return NextResponse.json({
      ok: true,
      path: "/webhook/teste",
      method: "GET",
      query: q,
      baseUrl: webhookBase || url.origin,
      callback: (webhookBase || url.origin) + "/webhook/teste",
      timestamp: new Date().toISOString(),
    })
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || String(e) }, { status: 200 })
  }
}

export async function POST(req: Request) {
  try {
    const url = new URL(req.url)
    const provider = url.searchParams.get("provider") || req.headers.get("x-provider") || "uazapi"
    const hasEnv =
      !!(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
    const raw = await req.text()
    let payload: any = null
    try {
      payload = JSON.parse(raw)
    } catch {}
    const headers = Object.fromEntries(req.headers.entries())
    const eventType =
      (payload && (payload.EventType || payload.eventType || payload.event || payload.type || payload.action)) ||
      url.searchParams.get("event") ||
      "webhook.teste"
    const deliveryId =
      (payload && (payload.id || payload.event_id || payload.delivery_id)) ||
      headers["x-event-id"] ||
      headers["x-delivery-id"] ||
      null
    let data: any = null
    let error: any = null
    if (hasEnv) {
      const resp = await supabase
        .from("webhook_events")
        .insert([
          {
            provider,
            event_type: eventType,
            payload,
            raw_body: payload ? null : raw,
            headers,
            status: "received",
            delivery_id: deliveryId,
          },
        ])
        .select("id")
        .single()
      data = resp.data
      error = resp.error
    }
    if (error) {
      return NextResponse.json({ ok: false, error: error.message }, { status: 200 })
    }
    
    let contactId: string | null = null
    let receiptId: string | null = null
    let isMessageEvent = false
    let messageIdsCount = 0
    if (!hasEnv) {
      return NextResponse.json(
        {
          ok: false,
          step: "env",
          error: "Missing Supabase env",
          id: data?.id || null,
        },
        { status: 200 }
      )
    }
    try {
      const evtLower = String(eventType || "").toLowerCase()
      const isMessagesUpdate = evtLower === "messages_update"
      isMessageEvent =
        evtLower.startsWith("message.received") ||
        evtLower === "message" ||
        evtLower === "message_received" ||
        evtLower === "messages" ||
        evtLower === "messages_update"
      
      if (payload) {
        const phoneRaw =
          payload.number ||
          payload.phone ||
          payload.from ||
          payload.sender ||
          (payload.contact && (payload.contact.number || payload.contact.phone)) ||
          (payload.chat && (payload.chat.phone || payload.chat.wa_chatid)) ||
          payload.chatId ||
          payload.remoteJid ||
          payload.remote_id ||
          (payload.event && (payload.event.sender_pn || payload.event.Sender)) ||
          (payload.event && (payload.event.Chat || payload.event.chatid)) ||
          (payload.message && (payload.message.chatid || payload.message.sender_pn)) ||
          ""
        const phone = String(phoneRaw).replace(/\D+/g, "")
        const name =
          payload.name ||
          payload.senderName ||
          (payload.contact && payload.contact.name) ||
          ""
        if (phone) {
          const { data: upserted } = await supabase
            .from("contacts")
            .upsert([{ name: String(name || phone), phone }], { onConflict: "phone" })
            .select("id")
            .single()
          contactId = upserted?.id || null
        }
        const messageIds = (
          (payload?.event?.MessageIDs || payload?.MessageIDs || []) as any[]
        )
          .map(String)
          .concat(
            payload?.message?.messageid ? [String(payload.message.messageid)] : [],
            payload?.message?.id ? [String(payload.message.id)] : []
          )
        messageIdsCount = messageIds.length
        const stateRaw = String(payload?.state || "").toLowerCase()
        const evtTypeRaw = String(payload?.event?.Type || "").toLowerCase()
        const typeRaw = String(payload?.type || payload?.message?.type || "").toLowerCase()
        const isRead =
          stateRaw === "read" || evtTypeRaw === "read" || typeRaw.includes("read")
        const isDelivered =
          stateRaw === "delivered" || evtTypeRaw === "delivered"
        const state = isRead ? "Read" : isDelivered ? "Delivered" : "Delivered"
        const chatJid =
          payload?.event?.chatid ||
          payload?.event?.Chat ||
          payload?.chatId ||
          payload?.message?.chatid ||
          payload?.chat?.wa_chatid ||
          null
        const senderJid =
          payload?.event?.sender_pn ||
          payload?.event?.Sender ||
          payload?.sender ||
          payload?.message?.sender_pn ||
          null
        const chatLid = payload?.event?.chatlid || null
        const senderLid = payload?.event?.sender_lid || null
        const isFromMe = Boolean(payload?.event?.IsFromMe)
        const isGroup = Boolean(payload?.event?.IsGroup)
        const instanceName = payload?.instanceName || null
        const owner = payload?.owner || null
        const deliveryId = headers["x-delivery-id"] || headers["x-event-id"] || null
        const tsNum = Number(payload?.event?.Timestamp || 0)
        const eventTimestamp = tsNum ? new Date(tsNum * 1000).toISOString() : null
        let leadId: string | null = null
        let campaignId: string | null = null
        if (phone) {
          const { data: lead } = await supabase
            .from("leads")
            .select("id, campaign_id")
            .eq("phone", phone)
            .order("created_at", { ascending: false })
            .limit(1)
            .maybeSingle()
          leadId = lead?.id || null
          campaignId = lead?.campaign_id || null
        }
        if (messageIdsCount > 0) {
          const { data: saved, error: recErr } = await supabase
            .from("message_receipts")
            .upsert([
              {
                provider,
                event_type: eventType,
                type: payload?.type || payload?.message?.type || "unknown",
                state,
                message_ids: messageIds,
                phone,
              },
            ], { onConflict: "message_id,state" })
            .select("id")
          if (recErr) {
            return NextResponse.json(
              {
                ok: false,
                step: "message_receipts",
                error: recErr.message,
                id: data?.id || null,
                contactId,
                eventType,
                messageIds: messageIds,
              },
              { status: 200 }
            )
          }
          receiptId = Array.isArray(saved) && saved.length ? saved[0]?.id : null
        } else {
          return NextResponse.json(
            {
              ok: false,
              step: "message_ids",
              error: "Missing MessageIDs",
              id: data?.id || null,
              contactId,
              eventType,
            },
            { status: 200 }
          )
        }
      }
    } catch {}
    return NextResponse.json({
      ok: true,
      id: data?.id || null,
      contactId,
      receiptId,
      path: "/webhook/teste",
      method: "POST",
      eventType,
      isMessageEvent,
      messageIdsCount,
      baseUrl: webhookBase || url.origin,
      callback: (webhookBase || url.origin) + "/webhook/teste",
      timestamp: new Date().toISOString(),
    })
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || String(e) }, { status: 200 })
  }
}
