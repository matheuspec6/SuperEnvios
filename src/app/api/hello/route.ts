import { NextResponse } from "next/server"
import { supabase } from "@/lib/supabase"
import Redis from "ioredis"

export async function GET() {
  try {
    const supabaseUrlOk = !!process.env.NEXT_PUBLIC_SUPABASE_URL
    let supabaseOk = false
    let supabaseError: string | null = null
    let supabaseRows = 0
    try {
      const { data, error } = await supabase.from("app_settings").select("key").limit(1)
      if (error) {
        supabaseError = error.message || "error"
      } else {
        supabaseOk = true
        supabaseRows = Array.isArray(data) ? data.length : 0
      }
    } catch (e: any) {
      supabaseError = e?.message || String(e)
    }

    let redisOk = false
    let redisUrl = process.env.REDIS_URL || "redis://127.0.0.1:6379"
    let redisError: string | null = null
    try {
      const r = new Redis(redisUrl)
      const pong = await r.ping()
      r.disconnect()
      redisOk = pong === "PONG"
    } catch (e: any) {
      redisError = e?.message || String(e)
    }

    const adminUrl = (process.env.UAZAPI_ADMIN_URL || "").replace(/\/$/, "")
    const adminToken = (process.env.UAZAPI_ADMIN_TOKEN || "").trim()
    let uazapiAdminOk = false
    let uazapiAdminError: string | null = null
    let uazapiInstances = 0
    if (adminUrl && adminToken) {
      try {
        const resp = await fetch(`${adminUrl}/instance/all`, {
          headers: { AdminToken: adminToken },
        })
        if (!resp.ok) {
          uazapiAdminError = `status_${resp.status}`
        } else {
          const json = await resp.json().catch(() => null)
          const items = Array.isArray(json?.instances) ? json.instances : Array.isArray(json) ? json : []
          uazapiInstances = items.length || 0
          uazapiAdminOk = true
        }
      } catch (e: any) {
        uazapiAdminError = e?.message || String(e)
      }
    } else {
      uazapiAdminError = "missing_admin_config"
    }

    return NextResponse.json({
      ok: supabaseOk && redisOk && uazapiAdminOk,
      supabase: { urlConfigured: supabaseUrlOk, ok: supabaseOk, rows: supabaseRows, error: supabaseError },
      redis: { ok: redisOk, url: redisUrl, error: redisError },
      uazapiAdmin: { ok: uazapiAdminOk, instances: uazapiInstances, error: uazapiAdminError },
      timestamp: new Date().toISOString(),
    })
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || String(e) }, { status: 200 })
  }
}
