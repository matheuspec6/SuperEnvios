export type ChatwootConfig = {
  enabled: boolean
  apiUrl: string
  accountId: string
  apiToken: string
}

export function getChatwootConfig(): ChatwootConfig {
  const enabled = String(process.env.CHATWOOT_ENABLED || "").toLowerCase().trim() === "true"
  const apiUrl = (process.env.CHATWOOT_API_URL || "https://app.chatwoot.com").replace(/\/$/, "")
  const accountId = String(process.env.CHATWOOT_ACCOUNT_ID || "").trim()
  const apiToken = String(process.env.CHATWOOT_API_ACCESS_TOKEN || "").trim()
  return { enabled, apiUrl, accountId, apiToken }
}

export async function chatwootRequest(path: string, init?: RequestInit & { json?: any }) {
  const cfg = getChatwootConfig()
  const url = `${cfg.apiUrl}${path}`
  const headers: Record<string, string> = {
    "Accept": "application/json",
    "Content-Type": "application/json",
    "api_access_token": cfg.apiToken,
    ...(init && init.headers ? (init.headers as any) : {}),
  }
  const body = init?.json !== undefined ? JSON.stringify(init.json) : init?.body
  const resp = await fetch(url, { method: init?.method || "GET", headers, body })
  let data: any = null
  try {
    data = await resp.json()
  } catch {
    try {
      data = await resp.text()
    } catch {
      data = null
    }
  }
  return { ok: resp.ok, status: resp.status, data }
}
