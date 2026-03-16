import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

const UAZAPI_ADMIN_URL = process.env.UAZAPI_ADMIN_URL || process.env.UAZAPI_URL
const UAZAPI_ADMIN_TOKEN = process.env.UAZAPI_ADMIN_TOKEN

const CACHE_TTL_MS = 5000
let uazapiCache: { ts: number; items: any[] } | null = null

function normalize(s: any) {
  return (s ?? '').toString().toLowerCase().trim()
}

export async function GET(request: Request) {
  let provider: string = "uazapi"
  let title: string | undefined = undefined
  try {
    const url = new URL(request.url)
    const t = url.searchParams.get("title")
    const p = url.searchParams.get("provider")
    if (p) {
      const np = p.toLowerCase().trim()
      provider = np === "uzapi" ? "uazapi" : np
    }
    if (t) title = t
  } catch {}
  const cmpTitle = title ? normalize(title) : ""

  if (provider !== "uazapi") {
    return NextResponse.json({ instances: [] }, { status: 200 })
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
  if (!adminUrl || !adminToken) {
    return NextResponse.json({ instances: [] }, { status: 200 })
  }
  try {
    let items: any[] = []
    const fresh = uazapiCache && (Date.now() - uazapiCache.ts) < CACHE_TTL_MS
    if (fresh) {
      items = uazapiCache!.items
    } else {
      const url = adminUrl.replace(/\/$/, '') + '/instance/all'
      const controller = new AbortController()
      const timeout = setTimeout(() => controller.abort(), 5000)
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          AdminToken: adminToken,
        },
        cache: 'no-store',
        signal: controller.signal,
      })
      clearTimeout(timeout)

      if (!response.ok) {
        if (uazapiCache?.items?.length) {
          items = uazapiCache.items
        }
      } else {
        const data = await response.json()
        items = Array.isArray(data) ? data : []
        uazapiCache = { ts: Date.now(), items }
      }
    }

    if (items.length) {
      const mapped = items.map((inst: any) => {
        const rawStatus = normalize(inst.status)
        const status =
          rawStatus === 'connected' ? 'connected' :
          rawStatus === 'connecting' ? 'connecting' :
          rawStatus === 'disconnected' ? 'disconnected' :
          (inst.status ?? 'unknown')
        return {
          id: inst.id,
          key: inst.id || inst.name,
          name: inst.name,
          profileName: inst.profileName || inst.name,
          status,
          profilePicUrl: inst.profilePicUrl || '',
          ownerJid: inst.owner ? `${String(inst.owner).replace(/\D/g, '')}@s.whatsapp.net` : undefined,
          token: inst.token,
          isBusiness: !!inst.isBusiness,
          platform: inst.plataform || inst.platform || '',
          systemName: inst.systemName || '',
          adminField01: inst.adminField01 || '',
        }
      })
      const instances = cmpTitle ? mapped.filter((it: any) => normalize(it.adminField01) === cmpTitle) : mapped
      return NextResponse.json({ instances })
    }
    return NextResponse.json({ instances: [] })
  } catch (error) {
    return NextResponse.json({ instances: [] }, { status: 200 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}))
    const name: string = String(body?.name ?? "").trim()
    const adminField01: string | undefined = body?.adminField01 ? String(body.adminField01) : undefined
    if (!name) {
      return NextResponse.json({ ok: false, message: "Nome da instância é obrigatório" }, { status: 400 })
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
    if (!adminUrl || !adminToken) {
      return NextResponse.json({ ok: false, message: "Credenciais da Uazapi ausentes" }, { status: 200 })
    }
    const url = adminUrl.replace(/\/$/, '') + '/instance/init'
    const payload = {
      name,
      systemName: 'apilocal',
      adminField01: adminField01 ?? 'custom-metadata-1',
      fingerprintProfile: 'chrome',
      browser: 'chrome',
    }
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          AdminToken: adminToken,
        },
        body: JSON.stringify(payload),
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) {
        return NextResponse.json({ ok: false, status: response.status, message: data?.message ?? 'Erro ao criar instância' }, { status: 200 })
      }
      try {
        const token =
          String((data as any)?.token || "") ||
          String((data as any)?.data?.token || "") ||
          String((data as any)?.instance?.token || "") ||
          String((data as any)?.result?.token || "")
        const tk = token.trim()
        if (tk) {
          await supabase
            .from("app_settings")
            .upsert({ key: `uazapi_token_${name}`, value: tk, updated_at: new Date().toISOString() }, { onConflict: "key" })
        }
      } catch {}
      return NextResponse.json({ ok: true, data }, { status: 200 })
    } catch (error) {
      return NextResponse.json({ ok: false, message: 'Falha na requisição ao Uazapi' }, { status: 200 })
    }
  } catch (error) {
    return NextResponse.json({ ok: false, message: 'Erro inesperado' }, { status: 200 })
  }
}
