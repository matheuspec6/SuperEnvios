import { NextResponse } from "next/server"
import Redis from "ioredis"
import { supabase } from "@/lib/supabase"

export async function GET(request: Request) {
  try {
    let url = process.env.REDIS_URL || "redis://127.0.0.1:6379"
    try {
      const q = new URL(request.url)
      const campaignId = q.searchParams.get("campaignId") || undefined
      if (campaignId) {
        const { data: campaign } = await supabase
          .from("campaigns")
          .select("settings")
          .eq("id", campaignId)
          .maybeSingle()
        const settings = (campaign && typeof campaign.settings === "object") ? campaign.settings : {}
        if (settings && typeof settings.queue_redis_url === "string" && settings.queue_redis_url) {
          url = String(settings.queue_redis_url)
        }
      }
    } catch {}
    const probe = new Redis(url)
    const pong = await probe.ping()
    probe.disconnect()
    return NextResponse.json({ ok: pong === "PONG", url })
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || String(e) }, { status: 200 })
  }
}
