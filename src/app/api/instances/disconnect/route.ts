import { NextResponse } from "next/server"
import { supabase } from "@/lib/supabase"

const UAZAPI_ADMIN_URL = process.env.UAZAPI_ADMIN_URL || process.env.UAZAPI_URL
const UAZAPI_ADMIN_TOKEN = process.env.UAZAPI_ADMIN_TOKEN

function normalize(s: any) {
  return (s ?? "").toString().toLowerCase().trim()
}

export async function POST(request: Request) {
  let provider: string = "uazapi"

  let adminUrl = UAZAPI_ADMIN_URL
  let adminToken = UAZAPI_ADMIN_TOKEN
  if (!adminUrl || !adminToken) {
    try {
      const { data: urlSetting } = await supabase
        .from("app_settings")
        .select("value")
        .eq("key", "uazapi_admin_url")
        .maybeSingle()
      if (urlSetting?.value) adminUrl = String(urlSetting.value)
      const { data: tokenSetting } = await supabase
        .from("app_settings")
        .select("value")
        .eq("key", "uazapi_admin_token")
        .maybeSingle()
      if (tokenSetting?.value) adminToken = String(tokenSetting.value)
    } catch {}
  }

  if (!adminUrl) {
    return NextResponse.json({ ok: false, message: "unsupported_provider" }, { status: 200 })
  }

  try {
    const body = await request.json().catch(() => ({}))
    const name = String(body?.name || "").trim()
    let token = (request.headers.get("token") || "").trim()

    if (!token && name) {
      try {
        const { data } = await supabase
          .from("app_settings")
          .select("value")
          .eq("key", `uazapi_token_${name}`)
          .maybeSingle()
        if (data?.value) token = String(data.value).trim()
      } catch {}
    }

  if (!token && adminToken && name) {
      try {
      const listUrl = adminUrl.replace(/\/$/, "") + "/instance/all"
        const resp = await fetch(listUrl, {
        headers: { Accept: "application/json", AdminToken: adminToken },
          cache: "no-store",
        })
        if (resp.ok) {
          const list = await resp.json()
          if (Array.isArray(list)) {
            const found = list.find((i: any) => normalize(i?.name) === normalize(name))
            if (found?.token) token = String(found.token).trim()
          }
        }
      } catch {}
    }

    if (!token) {
      return NextResponse.json({ ok: false, message: "missing_instance_token" }, { status: 200 })
    }

  const endpoint = adminUrl.replace(/\/$/, "") + "/instance/disconnect"
    const resp = await fetch(endpoint, {
      method: "POST",
      headers: {
        Accept: "application/json",
        token,
      },
    })
    let data: any = null
    try {
      data = await resp.json()
    } catch {
      data = await resp.text()
    }
    return NextResponse.json({ ok: resp.ok, status: resp.status, body: data })
  } catch (error: any) {
    return NextResponse.json({ ok: false, message: error?.message || "unexpected_error" }, { status: 200 })
  }
}
