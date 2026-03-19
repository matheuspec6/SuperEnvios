
import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

const UAZAPI_ADMIN_URL = process.env.UAZAPI_ADMIN_URL || process.env.UAZAPI_URL
const UAZAPI_ADMIN_TOKEN = process.env.UAZAPI_ADMIN_TOKEN

async function getAdminCredentials() {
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
  
  return { adminUrl, adminToken }
}

async function getInstanceToken(name: string, request?: Request) {
  // First try to get token from header 'x-instance-token'
  if (request) {
    const headerToken = request.headers.get('x-instance-token')
    if (headerToken) return headerToken
  }

  try {
    const { data } = await supabase
      .from("app_settings")
      .select("value")
      .eq("key", `uazapi_token_${name}`)
      .maybeSingle()
    return data?.value ? String(data.value) : null
  } catch {
    return null
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const name = searchParams.get('name')
    
    if (!name) {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 })
    }

    const { adminUrl } = await getAdminCredentials()
    const instanceToken = await getInstanceToken(name, request)

    if (!adminUrl || !instanceToken) {
      return NextResponse.json({ 
        connected: false, 
        message: 'Credentials not found' 
      }, { status: 200 })
    }

    // Check Supabase config first
    const { data: dbConfig } = await supabase
      .from('instance_proxy_configs')
      .select('*')
      .eq('instance_name', name)
      .maybeSingle()

    const url = adminUrl.replace(/\/$/, '') + '/instance/proxy'
    
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'token': instanceToken
      },
      cache: 'no-store'
    })

    if (!response.ok) {
        // If 401 or error, it might mean not connected or invalid token
        return NextResponse.json({ 
            connected: false,
            dbConfig: dbConfig || null
        }, { status: 200 })
    }

    const data = await response.json()
    
    // Check if connected based on user logic
    // User said: if not connected, it returns specific JSON with "managed": true etc.
    // User said: "significa que não está conectado" for that JSON.
    // But if we have a custom proxy, how does it look?
    // User implies that if we get that specific JSON, it's NOT connected to custom proxy.
    // Let's return the raw data and let frontend decide, or decide here.
    
    // Logic: If proxy_url is "managed_pool://hidden", it is NOT a custom proxy.
    // Also user mentioned response: { "details": "Proxy configurado", "proxy": { "enabled": true, ... "proxy_url": "..." } }
    // If connected to custom proxy, the response structure is different or contains real proxy_url.
    
    // Let's check if we have a 'proxy' object inside data
    const proxyData = data.proxy || data
    const proxyUrl = proxyData.proxy_url || ''
    
    const isCustomProxy = proxyUrl && !proxyUrl.includes("managed_pool://hidden")

    return NextResponse.json({
      connected: isCustomProxy,
      data,
      dbConfig: dbConfig || null
    })

  } catch (error) {
    console.error("Proxy GET error:", error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { name, host, port, username, password } = body

    if (!name || !host || !port) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const { adminUrl } = await getAdminCredentials()
    const instanceToken = await getInstanceToken(name, request)

    if (!adminUrl || !instanceToken) {
      return NextResponse.json({ error: 'Credentials not found' }, { status: 400 })
    }

    // Construct proxy URL
    // Format: http://user:pass@ip:port or http://ip:port
    let proxyUrl = `http://${host}:${port}`
    if (username && password) {
      proxyUrl = `http://${username}:${password}@${host}:${port}`
    }

    const url = adminUrl.replace(/\/$/, '') + '/instance/proxy'

    // Call API
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'token': instanceToken
      },
      body: JSON.stringify({
        enable: true, // User requested enable: true in the example
        proxy_url: proxyUrl
      })
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      return NextResponse.json({ 
        ok: false, 
        message: errorData.message || 'Failed to set proxy' 
      }, { status: 200 })
    }

    // Save to Supabase
    const { error: dbError } = await supabase
      .from('instance_proxy_configs')
      .upsert({
        instance_name: name,
        proxy_host: host,
        proxy_port: port,
        proxy_username: username,
        proxy_password: password,
        is_enabled: true,
        updated_at: new Date().toISOString()
      }, { onConflict: 'instance_name' })

    if (dbError) {
      console.error("DB Save Error:", dbError)
      // We don't fail the request if DB save fails, but we should log it
    }

    return NextResponse.json({ ok: true })

  } catch (error) {
    console.error("Proxy POST error:", error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
