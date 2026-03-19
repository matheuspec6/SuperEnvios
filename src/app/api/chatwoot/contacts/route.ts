import { NextResponse } from "next/server"
import { supabase } from "@/lib/supabase"
import { createContact, extractContactId } from "@/server/chatwoot"

export async function POST(req: Request) {
  try {
    const raw = await req.text()
    let body: any = null
    try {
      body = JSON.parse(raw)
    } catch {}
    const name = String(body?.name || body?.nome || "").trim()
    const phone = String(body?.phone || body?.phone_number || body?.numero || body?.number || "").trim()
    const cw = await createContact({ name, phone })
    if (!cw.ok && cw.data?.error) {
      return NextResponse.json({ ok: false, error: cw.data.error }, { status: 200 })
    }
    let contactRow: any = null
    let leadRow: any = null
    let supErr: any = null
    const chatwootId = extractContactId(cw.data)
    try {
      const { data: contact, error: cErr } = await supabase
        .from("contacts")
        .upsert({ name, phone: cw.digits }, { onConflict: "phone" })
        .select()
        .maybeSingle()
      contactRow = contact
      if (!cErr && contact?.id) {
        const { data: lead, error: lErr } = await supabase
          .from("leads")
          .insert([{ contact_id: contact.id, name, phone: cw.digits, custom_fields: { source: "chatwoot" } }])
          .select("id")
          .single()
        leadRow = lead
        supErr = lErr || null
        if (chatwootId) {
          try {
            await supabase
              .from("contacts")
              .update({ chatwoot_id: String(chatwootId) })
              .eq("id", contact.id)
          } catch {}
          try {
            await supabase
              .from("app_settings")
              .upsert([
                { key: `chatwoot_id_contact_${contact.id}`, value: String(chatwootId) },
                { key: `chatwoot_id_phone_${cw.digits}`, value: String(chatwootId) },
              ], { onConflict: "key" })
          } catch {}
        }
      } else {
        supErr = cErr
      }
    } catch (e: any) {
      supErr = e?.message || String(e)
    }
    return NextResponse.json({
      ok: cw.ok,
      status: cw.status,
      chatwoot: cw.data,
      supabase: { contact: contactRow, lead: leadRow, error: supErr },
    })
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || String(e) }, { status: 200 })
  }
}
