import { NextResponse } from "next/server"
import { runMessageViewed, runMessageReplied } from "@/lib/automation-runner"

const webhookBase = (process.env.WEBHOOK_BASE_URL || process.env.NEXT_PUBLIC_WEBHOOK_BASE_URL || "").replace(/\/$/, "")

const normalizePhone = (value: any) => {
  let cleaned = String(value || "").replace(/\D+/g, "")
  if (cleaned && !cleaned.startsWith("55") && (cleaned.length === 10 || cleaned.length === 11)) {
    cleaned = `55${cleaned}`
  }
  return cleaned
}

export async function GET(req: Request) {
  try {
    const url = new URL(req.url)
    const q = Object.fromEntries(url.searchParams.entries())
    const hasEnv = !!(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
    const nome = String(url.searchParams.get("nome") || url.searchParams.get("name") || "").trim()
    let id: string | null = null
    if (hasEnv && nome) {
      try {
        const { supabase } = await import("@/lib/supabase")
        const { data, error } = await supabase
          .from("webhook_teste2")
          .insert([{ nome }])
          .select("id")
          .single()
        if (!error) id = data?.id || null
      } catch {}
    }
    return NextResponse.json(
      {
        ok: true,
        path: "/webhook/teste2",
        method: "GET",
        query: q,
        nome,
        id,
        baseUrl: webhookBase || url.origin,
        callback: (webhookBase || url.origin) + "/webhook/teste2",
        timestamp: new Date().toISOString(),
      },
      { status: 200 }
    )
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || String(e) }, { status: 200 })
  }
}

export async function POST(req: Request) {
  try {
    const hasEnv = !!(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
    const url = new URL(req.url)
    const raw = await req.text()
    let body: any = null
    try {
      body = JSON.parse(raw)
    } catch {}
    const nome =
      String(url.searchParams.get("nome") || url.searchParams.get("name") || body?.nome || body?.name || "")
        .trim()
    if (!hasEnv) {
      return NextResponse.json(
        { ok: false, step: "env", error: "Missing Supabase env" },
        { status: 200 }
      )
    }
    const { supabase } = await import("@/lib/supabase")
    const eventType =
      (body && (body.EventType || body.eventType || body.event || body.type || body.action)) ||
      url.searchParams.get("event") ||
      ""
    const normalizedEvent = String(eventType || "")
      .toLowerCase()
      .replace(/[-\s]/g, "_")
    const isMessagesUpdate = normalizedEvent === "messages_update"
    const isMessages = normalizedEvent === "messages" || !!body?.message?.messageid
    if (isMessagesUpdate) {
      const evt = body?.event || {}
      const rawIds = (evt?.MessageIDs || body?.MessageIDs || []) as any[]
      const messageIds = rawIds.map((id: any) => String(id).trim()).filter(Boolean)
      if (!messageIds.length) {
        return NextResponse.json(
          { ok: false, step: "message_ids", error: "Missing MessageIDs" },
          { status: 200 }
        )
      }
      const chatId = String(evt?.chatid || evt?.Chat || "").trim()
      let senderId = String(evt?.sender_pn || evt?.Sender || "").trim()
      const ignoreChatId = /@g\.us|@lid/i.test(chatId)
      const phone = ignoreChatId
        ? ""
        : normalizePhone(chatId || senderId)
      const sanitizedChatId = ignoreChatId ? (phone ? `${phone}@s.whatsapp.net` : "") : chatId

      // Fix for @lid in senderId (use phone if available)
      if (/@lid/i.test(senderId) && phone) {
        senderId = `${phone}@s.whatsapp.net`
      }
      const instanceName = String(body?.instanceName || body?.instance || "").trim()
      const owner = String(body?.owner || "").trim()
      const stateRaw = String(body?.state || evt?.Type || "").toLowerCase()
      const state = stateRaw === "read" ? "Read" : stateRaw === "delivered" ? "Delivered" : (body?.state || evt?.Type || "Delivered")
      const tsNum = Number(evt?.Timestamp || 0)
      const eventTimestamp = tsNum ? new Date(tsNum * 1000).toISOString() : null
      const messageLookup = new Map<string, { contactId: string | null; campaignId: string | null; phone: string }>()
      let allowPersistPhone = false
      try {
        if (phone) {
          const { data: contact } = await supabase
            .from("contacts")
            .select("id")
            .eq("phone", phone)
            .maybeSingle()
          allowPersistPhone = !!contact?.id
          if (!allowPersistPhone) {
            const { data: lead } = await supabase
              .from("leads")
              .select("id")
              .eq("phone", phone)
              .order("created_at", { ascending: false })
              .limit(1)
              .maybeSingle()
            allowPersistPhone = !!lead?.id
          }
        }
      } catch {}
      try {
        const { data: prevMessages } = await supabase
          .from("webhook_teste2_messages")
          .select("message_id, campaign_id, contact_id, phone")
          .in("message_id", messageIds)
          .limit(1000)
        
        if (Array.isArray(prevMessages)) {
          for (const m of prevMessages as any[]) {
            const id = String(m.message_id || "").trim()
            if (!id) continue
            messageLookup.set(id, {
              contactId: m.contact_id || null,
              campaignId: m.campaign_id || null,
              phone: normalizePhone(m.phone || "")
            })
          }
        }
      } catch {}

      // 2. Identify unique message IDs
      const uniqueMessageIds = Array.from(new Set(messageIds.map((m: any) => String(m || "").trim()).filter(Boolean)))

      // 3. Check for existing Reads globally for these contacts/campaigns to avoid duplicates
      // (User requirement: only 1 read per campaign/contact)
      const existingCampaignReads = new Set<string>()
      
      if (state === "Read") {
        // Collect pairs to check
        const pairsToCheck = new Set<string>()
        for (const mid of uniqueMessageIds) {
             const info = messageLookup.get(mid)
             // ONLY check if we have a resolved campaignId from the message lookup
             // We do NOT want to use the fallback contactId/campaignId here yet because that causes the bug
             if (info && info.campaignId && info.contactId) {
                 pairsToCheck.add(`${info.contactId}:${info.campaignId}`)
             }
        }

        if (pairsToCheck.size > 0) {
            // Check in DB
            // Since we can't easily do "WHERE (contact_id, campaign_id) IN (...)" in Supabase client without RPC,
            // we will query by contact_id IN (...) and campaign_id IN (...) and filter in memory, or just iterate.
            // Given the batch size is usually small (1-5 messages), we can just fetch all reads for these contacts/campaigns.
            // Or better: fetch all reads for the message_ids we know about? No, we need to know if ANY message was read for this campaign.
            
            // Let's simplify: We iterate and check. Or we fetch existing reads for these contacts in these campaigns.
            const contacts = Array.from(pairsToCheck).map(p => p.split(":")[0])
            const campaigns = Array.from(pairsToCheck).map(p => p.split(":")[1])
            
            if (contacts.length > 0) {
                const { data: previousReads } = await supabase
                  .from("messages_update")
                  .select("contact_id, campaign_id")
                  .eq("state", "Read")
                  .in("contact_id", contacts)
                  .in("campaign_id", campaigns)
                
                if (previousReads) {
                    for (const pr of previousReads) {
                        existingCampaignReads.add(`${pr.contact_id}:${pr.campaign_id}`)
                    }
                }
            }
        }
      }

      const rows = uniqueMessageIds.map((messageId: string) => {
        const prev = messageLookup.get(messageId)
        
        // CRITICAL FIX: Do NOT fallback to global 'campaignId' (which is last lead campaign) 
        // if we don't know the message campaign. This causes "wrong campaign" attribution.
        const finalCampaignId = prev?.campaignId || null 
        const finalContactId = prev?.contactId || null
        const rowPhone = prev?.phone || (allowPersistPhone ? phone : "") || ""
        
        // Update lookup for the loop below
        if (!prev) {
            messageLookup.set(messageId, {
                contactId: finalContactId,
                campaignId: finalCampaignId,
                phone: rowPhone
            })
        }
        
        // Filter out duplicate reads for same campaign
        if (state === "Read" && finalContactId && finalCampaignId) {
            if (existingCampaignReads.has(`${finalContactId}:${finalCampaignId}`)) {
                // Already read this campaign! Skip adding to rows to insert?
                // If we skip, we don't record the event. The user wants "show 1 visualization".
                // If we record, the dashboard count increases (if it counts rows).
                // We should SKIP insertion for stats purposes.
                return null
            }
        }

        return {
          contact_id: finalContactId,
          campaign_id: finalCampaignId,
          phone: rowPhone || null,
          chat_id: sanitizedChatId || null,
          sender_id: senderId || null,
          message_id: messageId,
          state: String(state || "").trim() || null,
          instance_name: instanceName || null,
          owner: owner || null,
          event_type: normalizedEvent,
          event_timestamp: eventTimestamp,
        }
      }).filter(Boolean) // Remove nulls (skipped reads)

      if (rows.length === 0) {
           return NextResponse.json({ ok: true, skipped: true, reason: "all_filtered_or_duplicate" })
      }

      let existingReadIds = new Set<string>()
      // ... rest of logic uses 'rows' which are now filtered ...

      if (state === "Read" && uniqueMessageIds.length) {
        try {
          const { data: existingReads } = await supabase
            .from("messages_update")
            .select("message_id")
            .in("message_id", uniqueMessageIds)
            .eq("state", "Read")
          if (Array.isArray(existingReads)) {
            existingReadIds = new Set(existingReads.map((r: any) => String(r.message_id || "").trim()).filter(Boolean))
          }
        } catch {}
      }

      if (state === "Read" && uniqueMessageIds.length && existingReadIds.size === uniqueMessageIds.length) {
        return NextResponse.json({
          ok: true,
          skipped: true,
          reason: "all_read_known",
          contactId: null,
          campaignId: null,
          messageIds,
          path: "/webhook/teste2",
          method: "POST",
          eventType: normalizedEvent,
          baseUrl: webhookBase || url.origin,
          callback: (webhookBase || url.origin) + "/webhook/teste2",
          timestamp: new Date().toISOString(),
        })
      }

      const { data, error } = await supabase
        .from("messages_update")
        .upsert(rows, { onConflict: "message_id,state" })
        .select("id")
      
      if (state === "Read") {
        const triggers = new Map<string, { phone: string; campaignId: string | null }>()
        for (const row of rows) {
          if (!row) continue
          const info = messageLookup.get(row.message_id)
          const finalPhone = info?.phone || row.phone
          const finalCampaignId = info?.campaignId || row.campaign_id || null
          const messageIdKey = String(row.message_id || "").trim()
          if (!finalPhone || existingReadIds.has(messageIdKey)) continue
          const key = `${finalPhone}:${finalCampaignId || "none"}`
          if (!triggers.has(key)) {
            triggers.set(key, { phone: finalPhone, campaignId: finalCampaignId })
          }
        }
        for (const t of triggers.values()) {
          void runMessageViewed(t.phone, t.campaignId)
        }
      }

      if (error) {
        return NextResponse.json({ ok: false, error: error.message }, { status: 200 })
      }
      return NextResponse.json({
        ok: true,
        ids: Array.isArray(data) ? data.map((d: any) => d.id) : [],
        contactId: null,
        campaignId: null,
        messageIds,
        path: "/webhook/teste2",
        method: "POST",
        eventType: normalizedEvent,
        baseUrl: webhookBase || url.origin,
        callback: (webhookBase || url.origin) + "/webhook/teste2",
        timestamp: new Date().toISOString(),
      })
    }
    if (isMessages) {
      const chatId =
        String(body?.message?.chatid || body?.chat?.wa_chatid || body?.chat?.chatid || "").trim()
      const isGroupChat = /@g\.us/i.test(chatId)
      if (isGroupChat) {
        return NextResponse.json(
          { ok: true, skipped: true, reason: "group_chat", chatId },
          { status: 200 }
        )
      }
      const ignoreChatId = /@lid/i.test(chatId)
      const phone = ignoreChatId ? "" : normalizePhone(chatId)
      const msg = body?.message || {}
      const messageIdPrimary = String(msg?.messageid || msg?.id || "").trim()
      const messageIdAlt = String(
        msg?.quoted ||
          msg?.stanzaID ||
          msg?.stanzaId ||
          msg?.contextInfo?.stanzaID ||
          msg?.content?.contextInfo?.stanzaID ||
          msg?.content?.contextInfo?.stanzaId ||
          ""
      ).trim()
      const parentMessageId = messageIdAlt
      const messageId = messageIdPrimary || messageIdAlt
      const convertOptions = String(msg?.convertOptions || msg?.convertoptions || "").trim()
      const responseValue = String(
        msg?.vote ||
          msg?.buttonOrListid ||
          msg?.content?.selectedID ||
          msg?.content?.selectedId ||
          msg?.content?.selectedDisplayText ||
          msg?.content?.Response?.SelectedDisplayText ||
          msg?.content?.Response?.selectedDisplayText ||
          ""
      ).trim()
      const vote = responseValue || String(msg?.vote || "").trim()
      const textBody = String(
        msg?.text?.body ||
          msg?.text ||
          msg?.message ||
          msg?.body ||
          msg?.content?.text ||
          msg?.content?.conversation ||
          msg?.content?.extendedTextMessage?.text ||
          msg?.content?.message?.conversation ||
          msg?.content?.message?.text ||
          msg?.content?.message?.extendedTextMessage?.text ||
          ""
      ).trim()
      const messageBody = String(responseValue || vote || textBody || "").trim()
      const isFromMe = Boolean(
        msg?.isFromMe ||
          msg?.isfromme ||
          msg?.key?.fromMe ||
          msg?.fromMe ||
          body?.event?.IsFromMe ||
          body?.event?.isFromMe
      )
      const owner = String(body?.owner || msg?.owner || "").trim()
      const source = String(msg?.source || "ios").trim()
      const instanceName = String(body?.instanceName || body?.instance || body?.chat?.instanceName || "").trim()
      let contactId: string | null = null
      let campaignId: string | null = null
      let allowPersistPhone = false
      if (phone) {
        try {
          const { data: contact } = await supabase
            .from("contacts")
            .select("id")
            .eq("phone", phone)
            .maybeSingle()
          contactId = contact?.id || null
          if (contactId) {
            const { data: leadByContact } = await supabase
              .from("leads")
              .select("campaign_id")
              .eq("contact_id", contactId)
              .order("created_at", { ascending: false })
              .limit(1)
              .maybeSingle()
            campaignId = leadByContact?.campaign_id || null
          }
          if (!campaignId) {
            const { data: leadByPhone } = await supabase
              .from("leads")
              .select("campaign_id")
              .eq("phone", phone)
              .order("created_at", { ascending: false })
              .limit(1)
              .maybeSingle()
            campaignId = leadByPhone?.campaign_id || null
          }
          allowPersistPhone = !!(contactId || campaignId)
        } catch {}
      }
      // Fallback: associar campanha via mensagem anterior (quoted/stanzaID)
      if (!campaignId && parentMessageId) {
        try {
          const { data: prev } = await supabase
            .from("webhook_teste2_messages")
            .select("campaign_id, contact_id, phone")
            .eq("message_id", parentMessageId)
            .maybeSingle()
          campaignId = prev?.campaign_id || campaignId || null
          contactId = contactId || prev?.contact_id || null
          if (!campaignId) {
            const prevPhone = String(prev?.phone || "").replace(/\D+/g, "")
            const refPhone = prevPhone || phone
            if (refPhone) {
              const { data: leadByPhone } = await supabase
                .from("leads")
                .select("campaign_id")
                .eq("phone", refPhone)
                .order("created_at", { ascending: false })
                .limit(1)
                .maybeSingle()
              campaignId = leadByPhone?.campaign_id || null
            }
          }
          if (!allowPersistPhone) {
            allowPersistPhone = !!(prev?.campaign_id || prev?.contact_id)
          }
        } catch {}
      }
      if (!messageId) {
        return NextResponse.json(
          { ok: false, step: "payload", error: "missing_messageid" },
          { status: 200 }
        )
      }
      const { data, error } = await supabase
        .from("webhook_teste2_messages")
        .upsert(
          [
            {
              contact_id: contactId,
              phone: (allowPersistPhone ? phone : "") || null,
              chat_id: chatId || null,
              message_id: messageId,
              parent_message_id: parentMessageId || null,
              convert_options: convertOptions || null,
              vote: vote || null,
              owner: owner || null,
              source: source || null,
              instance_name: instanceName || null,
              event_type: normalizedEvent || "messages",
              campaign_id: campaignId,
            },
          ],
          { onConflict: "message_id" }
        )
        .select("id")
        .single()
      
      if (phone && !isFromMe) {
        // Trigger Automation (fire and forget)
        void runMessageReplied(phone, messageBody, campaignId || null)
      }

      if (error) {
        return NextResponse.json({ ok: false, error: error.message }, { status: 200 })
      }
      return NextResponse.json({
        ok: true,
        id: data?.id || null,
        contactId,
        campaignId,
        messageId,
        path: "/webhook/teste2",
        method: "POST",
        eventType: normalizedEvent || "messages",
        timestamp: new Date().toISOString(),
      })
    }
    if (!nome) {
      return NextResponse.json(
        { ok: false, step: "payload", error: "missing_name" },
        { status: 200 }
      )
    }
    const { data, error } = await supabase
      .from("webhook_teste2")
      .insert([{ nome }])
      .select("id")
      .single()
    if (error) {
      return NextResponse.json({ ok: false, error: error.message }, { status: 200 })
    }
    return NextResponse.json({
      ok: true,
      id: data?.id || null,
      nome,
      path: "/webhook/teste2",
      method: "POST",
      baseUrl: webhookBase || url.origin,
      callback: (webhookBase || url.origin) + "/webhook/teste2",
      timestamp: new Date().toISOString(),
    })
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || String(e) }, { status: 200 })
  }
}
