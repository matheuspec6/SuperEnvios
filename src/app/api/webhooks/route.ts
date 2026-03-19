import { NextResponse } from "next/server"
import { supabase } from "@/lib/supabase"

export async function GET(req: Request) {
  try {
    const url = new URL(req.url)
    const provider = url.searchParams.get("provider") || "uazapi"
    return NextResponse.json({ ok: true, provider, timestamp: new Date().toISOString() })
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || String(e) }, { status: 200 })
  }
}

export async function POST(req: Request) {
  try {
    const url = new URL(req.url)
    const provider = url.searchParams.get("provider") || req.headers.get("x-provider") || "uazapi"
    const allowParam = url.searchParams.get("allow") || ""
    const allowed = allowParam
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
    const raw = await req.text()
    let payload: any = null
    try {
      payload = JSON.parse(raw)
    } catch {}
    const headers = Object.fromEntries(req.headers.entries())
    const eventType =
      (payload && (payload.event || payload.type || payload.action)) ||
      url.searchParams.get("event") ||
      "unknown"
    const deliveryId =
      (payload && (payload.id || payload.event_id || payload.delivery_id)) ||
      headers["x-event-id"] ||
      headers["x-delivery-id"] ||
      null
    if (allowed.length > 0 && !allowed.includes(eventType)) {
      return NextResponse.json({ ok: true, skipped: true, event: eventType })
    }
    const { data, error } = await supabase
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
    if (error) {
      return NextResponse.json({ ok: false, error: error.message }, { status: 200 })
    }
    return NextResponse.json({ ok: true, id: data?.id || null })
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || String(e) }, { status: 200 })
  }
}
