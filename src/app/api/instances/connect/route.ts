import { NextResponse } from "next/server"
import { supabase } from "@/lib/supabase"

const UAZAPI_ADMIN_URL = process.env.UAZAPI_ADMIN_URL || process.env.UAZAPI_URL
const UAZAPI_ADMIN_TOKEN = process.env.UAZAPI_ADMIN_TOKEN

function normalize(s: any) {
  return (s ?? "").toString().toLowerCase().trim()
}

export async function POST(request: Request) {
  let provider: string = "uazapi"

  try {
    const body = await request.json().catch(() => ({}))
    const name = String(body?.name || "").trim()
    const phone = body?.phone ? String(body.phone).replace(/\D/g, "") : ""

    if (!name) {
      return NextResponse.json({ ok: false, message: "missing_instance_name" }, { status: 200 })
    }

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

    let token = ""
    try {
      const { data } = await supabase
        .from("app_settings")
        .select("value")
        .eq("key", `uazapi_token_${name}`)
        .maybeSingle()
      if (data?.value) token = String(data.value).trim()
    } catch {}

    if (!token && adminToken) {
      try {
        const url = adminUrl.replace(/\/$/, "") + "/instance/all"
        const resp = await fetch(url, {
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

    try {
      const endpoint = adminUrl.replace(/\/$/, "") + "/instance/connect"
      const resp = await fetch(endpoint, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          token,
        },
        body: JSON.stringify({ phone: phone || "" }),
      })
      let data: any = null
      try {
        data = await resp.json()
      } catch {
        data = await resp.text()
      }
      const pickString = (v: any): string => (typeof v === "string" ? v : "")
      const ensurePngDataUri = (v: string): string => {
        const s = String(v || "").trim()
        if (!s) return ""
        if (s.startsWith("data:image/png;base64,")) return s
        const base64Like = /^[A-Za-z0-9+/=]+$/.test(s) && s.length > 100
        return base64Like ? `data:image/png;base64,${s}` : ""
      }
      const deep = (obj: any, keys: string[]): string => {
        if (!obj || typeof obj !== "object") return ""
        for (const k of keys) {
          if (typeof obj[k] === "string" && obj[k]) return obj[k]
        }
        for (const v of Object.values(obj)) {
          if (typeof v === "object" && v) {
            const found = deep(v, keys)
            if (found) return found
          }
        }
        return ""
      }
      let qrcode = ""
      let pairingCode = ""
      if (typeof data === "string") {
        qrcode = ensurePngDataUri(data)
        const s = String(data).trim()
        const isCode = /^[A-Z0-9-]{4,}$/.test(s)
        if (isCode) pairingCode = s
      } else if (data && typeof data === "object") {
        const qrRaw = deep(data, ["qrcode", "qrCode", "qr", "image", "base64"])
        qrcode = ensurePngDataUri(qrRaw)
        const codeRaw = deep(data, ["pairingCode", "paircode", "code", "pin"])
        pairingCode = pickString(codeRaw)
      }
      if (resp.ok && adminToken) {
        try {
          const upd = await fetch(adminUrl.replace(/\/$/, "") + "/instance/update", {
            method: "POST",
            headers: {
              Accept: "application/json",
              "Content-Type": "application/json",
              AdminToken: adminToken,
            },
            body: JSON.stringify({ token, status: "connecting" }),
          })
          await upd.text().catch(() => {})
        } catch {}
      }
      const isQrCode = !phone
      const isPairingCode = !!phone
      const timeout = isQrCode ? 120 : 300
      return NextResponse.json({
        ok: resp.ok,
        status: resp.status,
        body: data,
        payload: { qrcode, pairingCode },
        isQrCode,
        isPairingCode,
        timeout
      })
    } catch (e: any) {
      return NextResponse.json({ ok: false, message: e?.message || "connect_error" }, { status: 200 })
    }
  } catch (error: any) {
    return NextResponse.json({ ok: false, message: error?.message || "unexpected_error" }, { status: 200 })
  }
}
