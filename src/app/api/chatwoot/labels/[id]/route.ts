import { NextResponse } from "next/server"
import { supabase } from "@/lib/supabase"
import { deleteLabelById } from "@/server/chatwoot/labels"

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  try {
    const id = String(params?.id || "").trim()
    if (!id) return NextResponse.json({ ok: false, error: "missing_id" }, { status: 200 })
    const res = await deleteLabelById(id)
    let cleared = 0
    try {
      const { data: tags } = await supabase
        .from("tags")
        .select("id, name")
        .eq("chatwoot_label_id", id)
      if (Array.isArray(tags) && tags.length) {
        const { error: updErr } = await supabase
          .from("tags")
          .update({ chatwoot_label_id: null })
          .eq("chatwoot_label_id", id)
        if (!updErr) {
          cleared = tags.length
          for (const t of tags) {
            const tagId = String(t.id)
            const title = String(t.name || "")
            try {
              await supabase.from("app_settings").delete().eq("key", `chatwoot_label_id_tag_${tagId}`)
            } catch {}
            if (title) {
              try {
                await supabase.from("app_settings").delete().eq("key", `chatwoot_label_id_title_${title}`)
              } catch {}
            }
          }
        }
      }
    } catch {}
    return NextResponse.json({ ok: res.ok, status: res.status, cleared, body: res.data })
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || String(e) }, { status: 200 })
  }
}
