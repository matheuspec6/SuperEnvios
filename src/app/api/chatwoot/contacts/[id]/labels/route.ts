import { NextResponse } from "next/server"
import { supabase } from "@/lib/supabase"
import { addLabelsToContact, deleteLabelsFromContact, getLabelsForContact } from "@/server/chatwoot/contacts"
import { normalizeLabelTitle } from "@/server/chatwoot/labels"

export async function POST(req: Request, { params }: { params: { id: string } }) {
  try {
    const id = String(params?.id || "").trim()
    if (!id) return NextResponse.json({ ok: false, error: "missing_id" }, { status: 200 })
    const raw = await req.text()
    let body: any = null
    try { body = JSON.parse(raw) } catch {}
    let labels: string[] = Array.isArray(body?.labels) ? body.labels : []
    if (!labels.length) {
      const { data: contact } = await supabase
        .from("contacts")
        .select("id")
        .eq("chatwoot_id", id)
        .maybeSingle()
      if (contact?.id) {
        const { data: tagLinks } = await supabase
          .from("contact_tags")
          .select("tag_id")
          .eq("contact_id", contact.id)
        const tagIds = (tagLinks || []).map((t: any) => t.tag_id)
        if (tagIds.length) {
          const { data: tags } = await supabase
            .from("tags")
            .select("name")
            .in("id", tagIds)
          labels = (tags || []).map((t: any) => normalizeLabelTitle(String(t?.name || ""))).filter(Boolean)
        }
      }
    } else {
      labels = labels.map((t: any) => normalizeLabelTitle(String(t || ""))).filter(Boolean)
    }
    if (!labels.length) return NextResponse.json({ ok: false, error: "no_labels" }, { status: 200 })
    const res = await addLabelsToContact(id, labels)
    return NextResponse.json({ ok: res.ok, status: res.status, labels, body: res.data })
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || String(e) }, { status: 200 })
  }
}

export async function GET(_: Request, { params }: { params: { id: string } }) {
  try {
    const id = String(params?.id || "").trim()
    if (!id) return NextResponse.json({ ok: false, error: "missing_id" }, { status: 200 })
    const res = await getLabelsForContact(id)
    return NextResponse.json({ ok: res.ok, status: res.status, body: res.data })
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || String(e) }, { status: 200 })
  }
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  try {
    const id = String(params?.id || "").trim()
    if (!id) return NextResponse.json({ ok: false, error: "missing_id" }, { status: 200 })
    const raw = await req.text()
    let body: any = null
    try { body = JSON.parse(raw) } catch {}
    let labels: string[] = Array.isArray(body?.labels) ? body.labels : []
    labels = labels.map((t: any) => normalizeLabelTitle(String(t || ""))).filter(Boolean)
    if (!labels.length) return NextResponse.json({ ok: false, error: "no_labels" }, { status: 200 })
    const res = await deleteLabelsFromContact(id, labels)
    return NextResponse.json({ ok: res.ok, status: res.status, labels, body: res.data })
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || String(e) }, { status: 200 })
  }
}
