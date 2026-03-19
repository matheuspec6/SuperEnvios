import { chatwootRequest, getChatwootConfig } from "./client"
import { normalizeLabelTitle, findLabelByTitle, createLabel } from "./labels"

export function normalizePhoneDigits(value: any) {
  let digits = String(value || "").replace(/\D+/g, "")
  if (digits && !digits.startsWith("55") && (digits.length === 10 || digits.length === 11)) {
    digits = `55${digits}`
  }
  return digits
}

export function toE164(digits: string) {
  const cleaned = String(digits || "").replace(/\D+/g, "")
  return cleaned ? `+${cleaned}` : ""
}

export type CreateContactResult = { ok: boolean; status: number; data: any; digits: string }

export async function createContact(input: { name?: string; phone?: string }): Promise<CreateContactResult> {
  const cfg = getChatwootConfig()
  const name = String(input?.name || "").trim()
  const digits = normalizePhoneDigits(input?.phone)
  if (!cfg.enabled) return { ok: false, status: 200, data: { error: "chatwoot_disabled" }, digits }
  if (!cfg.apiUrl || !cfg.accountId || !cfg.apiToken) {
    return { ok: false, status: 200, data: { error: "missing_chatwoot_config" }, digits }
  }
  const phoneE164 = toE164(digits)
  if (!phoneE164) return { ok: false, status: 200, data: { error: "missing_phone" }, digits }
  const res = await chatwootRequest(`/api/v1/accounts/${cfg.accountId}/contacts`, {
    method: "POST",
    json: { name, phone_number: phoneE164 },
  })
  return { ok: res.ok, status: res.status, data: res.data, digits }
}

export function extractContactId(data: any): string | null {
  const d = data || {}
  if (typeof d.id === "number" || typeof d.id === "string") return String(d.id)
  if (d.contact && (typeof d.contact.id === "number" || typeof d.contact.id === "string")) return String(d.contact.id)
  if (Array.isArray(d) && d[0]?.payload?.contact?.id !== undefined) return String(d[0].payload.contact.id)
  if (d.payload?.contact?.id !== undefined) return String(d.payload.contact.id)
  return null
}

export async function deleteContactById(id: string | number) {
  const cfg = getChatwootConfig()
  if (!cfg.enabled) return { ok: false, status: 200, data: { error: "chatwoot_disabled" } }
  if (!cfg.apiUrl || !cfg.accountId || !cfg.apiToken) {
    return { ok: false, status: 200, data: { error: "missing_chatwoot_config" } }
  }
  const res = await chatwootRequest(`/api/v1/accounts/${cfg.accountId}/contacts/${id}`, {
    method: "DELETE",
  })
  return res
}

export async function ensureLabelsExist(labels: string[]) {
  const created: string[] = []
  for (const raw of labels || []) {
    const title = normalizeLabelTitle(String(raw || ""))
    if (!title) continue
    const exists = await findLabelByTitle(title)
    if (!exists) {
      const res = await createLabel({ title })
      if (res.ok) created.push(title)
    }
  }
  return created
}

export async function addLabelsToContact(id: string | number, labels: string[]) {
  const cfg = getChatwootConfig()
  if (!cfg.enabled) return { ok: false, status: 200, data: { error: "chatwoot_disabled" } }
  if (!cfg.apiUrl || !cfg.accountId || !cfg.apiToken) {
    return { ok: false, status: 200, data: { error: "missing_chatwoot_config" } }
  }
  const normalized = (labels || []).map((l) => normalizeLabelTitle(String(l || ""))).filter(Boolean)
  await ensureLabelsExist(normalized)
  const res = await chatwootRequest(`/api/v1/accounts/${cfg.accountId}/contacts/${id}/labels`, {
    method: "POST",
    json: { labels: normalized },
  })
  return res
}

export async function getLabelsForContact(id: string | number) {
  const cfg = getChatwootConfig()
  if (!cfg.enabled) return { ok: false, status: 200, data: [] }
  if (!cfg.apiUrl || !cfg.accountId || !cfg.apiToken) {
    return { ok: false, status: 200, data: [] }
  }
  const res = await chatwootRequest(`/api/v1/accounts/${cfg.accountId}/contacts/${id}/labels`, {
    method: "GET",
  })
  return res
}

export async function deleteLabelsFromContact(id: string | number, labels: string[]) {
  const cfg = getChatwootConfig()
  if (!cfg.enabled) return { ok: false, status: 200, data: { error: "chatwoot_disabled" } }
  if (!cfg.apiUrl || !cfg.accountId || !cfg.apiToken) {
    return { ok: false, status: 200, data: { error: "missing_chatwoot_config" } }
  }
  const normalized = (labels || []).map((l) => normalizeLabelTitle(String(l || ""))).filter(Boolean)
  const res = await chatwootRequest(`/api/v1/accounts/${cfg.accountId}/contacts/${id}/labels`, {
    method: "DELETE",
    json: { labels: normalized },
  })
  return res
}

export async function getContactConversations(contactId: string | number) {
  const cfg = getChatwootConfig()
  if (!cfg.enabled || !cfg.accountId) return { ok: false, status: 200, data: [] }
  
  const res = await chatwootRequest(`/api/v1/accounts/${cfg.accountId}/contacts/${contactId}/conversations`, {
    method: "GET"
  })
  
  return res
}
