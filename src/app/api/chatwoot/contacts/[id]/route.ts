import { NextResponse } from "next/server"
import { deleteContactById } from "@/server/chatwoot"

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  try {
    const id = String(params?.id || "").trim()
    if (!id) return NextResponse.json({ ok: false, error: "missing_id" }, { status: 200 })
    const res = await deleteContactById(id)
    return NextResponse.json({ ok: res.ok, status: res.status, body: res.data })
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || String(e) }, { status: 200 })
  }
}
