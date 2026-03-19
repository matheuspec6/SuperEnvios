import { chatwootRequest, getChatwootConfig } from "./client"

function normalizeList(data: any): any[] {
  const d = data || {}
  if (Array.isArray(d)) return d
  if (Array.isArray(d.payload)) return d.payload
  if (Array.isArray(d.data)) return d.data
  return []
}

export function normalizeLabelTitle(s: string) {
  const base = String(s || "")
  const noSpaces = base.replace(/\s+/g, "_")
  const allowed = noSpaces.replace(/[^A-Za-z0-9\-_]/g, "")
  const collapse = allowed.replace(/_{2,}/g, "_").replace(/-{2,}/g, "-")
  return collapse
}

export async function listLabels() {
  const cfg = getChatwootConfig()
  if (!cfg.enabled) return { ok: false, status: 200, data: [] }
  if (!cfg.apiUrl || !cfg.accountId || !cfg.apiToken) return { ok: false, status: 200, data: [] }
  const res = await chatwootRequest(`/api/v1/accounts/${cfg.accountId}/labels`)
  const items = normalizeList(res.data)
  return { ok: res.ok, status: res.status, data: items }
}

export async function findLabelByTitle(title: string) {
  const list = await listLabels()
  const t = String(title || "").trim().toLowerCase()
  const item = normalizeList(list.data).find((it: any) => String(it?.title || "").trim().toLowerCase() === t) || null
  return item
}

export async function createLabel(body: { title: string; description?: string | null; color?: string | null; show_on_sidebar?: boolean }) {
  const cfg = getChatwootConfig()
  if (!cfg.enabled) return { ok: false, status: 200, data: { error: "chatwoot_disabled" } }
  if (!cfg.apiUrl || !cfg.accountId || !cfg.apiToken) return { ok: false, status: 200, data: { error: "missing_chatwoot_config" } }
  const res = await chatwootRequest(`/api/v1/accounts/${cfg.accountId}/labels`, {
    method: "POST",
    json: {
      title: body.title,
      description: body.description ?? undefined,
      color: body.color ?? undefined,
      show_on_sidebar: body.show_on_sidebar ?? true,
    },
  })
  return res
}

export async function deleteLabelById(id: string | number) {
  const cfg = getChatwootConfig()
  if (!cfg.enabled) return { ok: false, status: 200, data: { error: "chatwoot_disabled" } }
  if (!cfg.apiUrl || !cfg.accountId || !cfg.apiToken) return { ok: false, status: 200, data: { error: "missing_chatwoot_config" } }
  const res = await chatwootRequest(`/api/v1/accounts/${cfg.accountId}/labels/${id}`, {
    method: "DELETE",
  })
  return res
}
