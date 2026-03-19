import { createClient } from "@supabase/supabase-js"

// Tipo para o payload de envio
export interface UazapiMessagePayload {
  number: string
  text?: string
  type?: "text" | "button" | "list"
  choices?: string[]
  footerText?: string
  imageButton?: string
  // Adicione outros campos conforme necessário
}

export class UazapiService {
  private supabaseUrl: string
  private supabaseKey: string
  private supabase: any

  constructor() {
    this.supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ""
    this.supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""
    this.supabase = createClient(this.supabaseUrl, this.supabaseKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false
      }
    })
  }

  private async getSupabase() {
    return this.supabase
  }

  /**
   * Obtém o token da instância, tentando primeiro o cache/banco local e depois a API Admin se necessário.
   */
  async getToken(instanceName: string): Promise<string> {
    if (!instanceName) return ""

    // 1. Tentar obter do banco local (cache)
    try {
      const { data } = await this.supabase
        .from("app_settings")
        .select("value")
        .eq("key", `uazapi_token_${instanceName}`)
        .maybeSingle()
      
      if (data?.value) return String(data.value).trim()
    } catch (e) {
      console.error(`[Uazapi] Error fetching token from DB: ${e}`)
    }

    // 2. Se não encontrou, tentar via API Admin (fallback)
    const uazapiUrl = (process.env.UAZAPI_ADMIN_URL || process.env.UAZAPI_URL || "https://free.uazapi.com").replace(/\/$/, "")
    const adminToken = process.env.UAZAPI_ADMIN_TOKEN || ""

    if (adminToken) {
      console.log(`[Uazapi] Token missing for '${instanceName}'. Trying Admin API...`)
      try {
        const resp = await fetch(`${uazapiUrl}/instance/all`, {
          headers: { "AdminToken": adminToken, "Accept": "application/json" }
        })
        
        if (resp.ok) {
          const instances = await resp.json()
          if (Array.isArray(instances)) {
            const match = instances.find((i: any) => i.name === instanceName || i.id === instanceName)
            if (match && match.token) {
              console.log(`[Uazapi] Found token for instance '${match.name}' via Admin API`)
              // Opcional: Salvar no banco para futuro? Por enquanto apenas retorna.
              return match.token
            }
          }
        }
      } catch (e: any) {
        console.error(`[Uazapi] Admin API error: ${e.message}`)
      }
    }

    return ""
  }

  /**
   * Envia uma mensagem de texto ou botão via Uazapi
   */
  async sendMessage(instanceName: string, phone: string, message: string, options: {
    choices?: string[],
    imageButton?: string,
    footerText?: string
  } = {}): Promise<any> {
    const uazapiUrl = (process.env.UAZAPI_ADMIN_URL || process.env.UAZAPI_URL || "https://free.uazapi.com").replace(/\/$/, "")
    const token = await this.getToken(instanceName)

    if (!uazapiUrl || !token) {
      console.error(`[Uazapi] Configuration incomplete. URL: ${uazapiUrl}, Token found: ${!!token}, Instance: ${instanceName}`)
      throw new Error("Uazapi configuration incomplete")
    }

    const { choices = [], imageButton = "", footerText = "" } = options
    const isMenu = choices.length > 0 || !!imageButton || !!footerText
    
    const endpoint = isMenu ? `${uazapiUrl}/send/menu` : `${uazapiUrl}/send/text`
    
    const payload: any = isMenu
      ? {
          number: phone,
          type: "button",
          text: message,
          choices,
          footerText: footerText || undefined,
          imageButton: imageButton || undefined,
        }
      : { number: phone, text: message }

    try {
      const resp = await fetch(endpoint, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Token: token
        },
        body: JSON.stringify(payload)
      })

      let body: any = null
      const txt = await resp.text()
      try { body = JSON.parse(txt) } catch { body = txt }

      if (!resp.ok) {
        console.error(`[Uazapi] Send failed: ${resp.status} - ${JSON.stringify(body)}`)
        throw new Error(`Uazapi send failed: ${resp.status}`)
      }

      return body
    } catch (e: any) {
      console.error(`[Uazapi] Send error: ${e.message}`)
      throw e
    }
  }
}

export const uazapi = new UazapiService()
