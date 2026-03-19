import { NextResponse } from "next/server"
import { supabase } from "@/lib/supabase"
import { listLabels, findLabelByTitle, createLabel, normalizeLabelTitle } from "@/server/chatwoot/labels"

export async function GET(req: Request) {
  try {
    const url = new URL(req.url)
    const rawTitle = String(url.searchParams.get("title") || "").trim()
    const title = normalizeLabelTitle(rawTitle)
    if (rawTitle) {
      const item = await findLabelByTitle(title)
      return NextResponse.json({ exists: !!item, label: item || null })
    }
    const res = await listLabels()
    return NextResponse.json({ ok: res.ok, status: res.status, labels: res.data })
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || String(e) }, { status: 200 })
  }
}

export async function POST(req: Request) {
  try {
    const raw = await req.text()
    let body: any = null
    try {
      body = JSON.parse(raw)
    } catch {}
    const rawTitle = String(body?.title || "").trim()
    const title = normalizeLabelTitle(rawTitle)
    const description = body?.description ?? null
    const color = body?.color ?? null
    const show_on_sidebar = body?.show_on_sidebar === undefined ? true : !!body?.show_on_sidebar
    if (!title) return NextResponse.json({ ok: false, error: "invalid_title" }, { status: 200 })
    let label = await findLabelByTitle(title)
    if (!label) {
      const created = await createLabel({ title, description, color, show_on_sidebar })
      if (!created.ok) {
        return NextResponse.json({ ok: false, status: created.status, error: created.data }, { status: 200 })
      }
      label = created.data
    }
    let tag: any = null
    let error: any = null
    try {
      const { data: existing } = await supabase
        .from("tags")
        .select("id, name")
        .eq("name", title)
        .maybeSingle()
      if (existing?.id) {
        tag = existing
        if (color || description) {
          const { data: upd } = await supabase
            .from("tags")
            .update({ color: color ?? undefined, description: description ?? undefined })
            .eq("id", existing.id)
            .select("id")
            .maybeSingle()
          tag = upd || existing
        }
      } else {
        const { data: inserted } = await supabase
          .from("tags")
          .insert({ name: title, description: description ?? null, color: color ?? null })
          .select()
          .single()
        tag = inserted
      }
      const labelId = typeof label?.id === "number" || typeof label?.id === "string" ? String(label.id) : ""
      if (tag?.id && labelId) {
        await supabase
          .from("tags")
          .update({ chatwoot_label_id: labelId })
          .eq("id", tag.id)
        await supabase
          .from("app_settings")
          .upsert([
            { key: `chatwoot_label_id_tag_${tag.id}`, value: labelId },
            { key: `chatwoot_label_id_title_${title}`, value: labelId },
          ], { onConflict: "key" })
      }
    } catch (e: any) {
      error = e?.message || String(e)
    }
    return NextResponse.json({
      ok: true,
      label,
      tag,
      error,
    })
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || String(e) }, { status: 200 })
  }
}
