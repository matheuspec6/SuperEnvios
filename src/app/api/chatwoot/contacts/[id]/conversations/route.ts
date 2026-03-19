import { NextResponse } from "next/server"
import { getContactConversations } from "@/server/chatwoot/contacts"
import { getChatwootConfig, chatwootRequest } from "@/server/chatwoot/client"
import { createContact, extractContactId } from "@/server/chatwoot"
import { supabase } from "@/lib/supabase"

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const contactId = params.id
    if (!contactId) {
      return NextResponse.json({ error: "ID do contato é obrigatório" }, { status: 400 })
    }

    // 1. Get chatwoot_id from supabase contact
    const { data: contact, error: dbError } = await supabase
      .from("contacts")
      .select("chatwoot_id, name, phone")
      .eq("id", contactId)
      .single()

    if (dbError || !contact) {
      console.error("Erro ao buscar contato:", dbError)
      return NextResponse.json({ error: "Contato não encontrado" }, { status: 404 })
    }

    // Auto-sync: create Chatwoot contact if missing mapping
    if (!contact.chatwoot_id) {
      const name = String(contact?.name || "").trim()
      const phone = String(contact?.phone || "").trim()
      if (phone) {
        try {
          const cw = await createContact({ name, phone })
          const chatwootId = extractContactId(cw.data)
          if (chatwootId) {
            try {
              await supabase
                .from("contacts")
                .update({ chatwoot_id: String(chatwootId) })
                .eq("id", contactId)
            } catch {}
            try {
              await supabase
                .from("app_settings")
                .upsert([
                  { key: `chatwoot_id_contact_${contactId}`, value: String(chatwootId) },
                  { key: `chatwoot_id_phone_${String(phone).replace(/\D+/g, "")}`, value: String(chatwootId) },
                ], { onConflict: "key" })
            } catch {}
            contact.chatwoot_id = String(chatwootId)
          }
        } catch {}
      }
    }
    
    if (!contact.chatwoot_id) {
      return NextResponse.json({ error: "Contato não sincronizado com o Chatwoot" }, { status: 400 })
    }

    // 2. Fetch conversations using chatwoot_id
    const { data, ok } = await getContactConversations(contact.chatwoot_id)
    
    if (!ok || !data) {
      console.error("Falha ao buscar conversas:", data)
      const cfg = getChatwootConfig()
      const url = `${cfg.apiUrl}/app/accounts/${cfg.accountId}/contacts/${contact.chatwoot_id}`
      return NextResponse.json({ url, fallback: true })
    }

    // Tenta diferentes estruturas de resposta
    let conversations: any[] = []
    
    // Caso 1: Array direto de conversas (ex: n8n node output as vezes retorna assim)
    if (Array.isArray(data)) {
        conversations = data
    } 
    // Caso 2: Objeto com payload (padrão Chatwoot API v1)
    else if (data.payload && Array.isArray(data.payload)) {
        conversations = data.payload
    }
    // Caso 3: Objeto com data (algumas versões ou wrappers)
    else if (data.data && Array.isArray(data.data)) {
        conversations = data.data
    }

    // Log para debug se necessário
    if (!conversations || conversations.length === 0) {
      console.log("Nenhuma conversa encontrada. Dados recebidos:", JSON.stringify(data))
      const cfg = getChatwootConfig()
      const url = `${cfg.apiUrl}/app/accounts/${cfg.accountId}/contacts/${contact.chatwoot_id}`
      return NextResponse.json({ url, fallback: true })
    }

    // Ordena pela data de última atividade (mais recente primeiro)
    const latest = conversations.sort((a: any, b: any) => {
        return (b.last_activity_at || 0) - (a.last_activity_at || 0)
    })[0]

    if (!latest || !latest.id) {
        const cfg = getChatwootConfig()
        const url = `${cfg.apiUrl}/app/accounts/${cfg.accountId}/contacts/${contact.chatwoot_id}`
        return NextResponse.json({ url, fallback: true })
    }

    const cfg = getChatwootConfig()
    
    let messageIdParam = ""
    try {
      const res = await chatwootRequest(`/api/v1/accounts/${cfg.accountId}/conversations/${latest.id}/messages`, {
        method: "GET"
      })
      let msgs: any[] = []
      if (Array.isArray(res.data)) {
        msgs = res.data
      } else if (res.data?.payload && Array.isArray(res.data.payload)) {
        msgs = res.data.payload
      } else if (res.data?.data && Array.isArray(res.data.data)) {
        msgs = res.data.data
      }
      if (msgs.length) {
        const last = msgs.sort((a: any, b: any) => (new Date(b.created_at).getTime()) - (new Date(a.created_at).getTime()))[0]
        if (last?.id) {
          messageIdParam = `?messageId=${last.id}`
        }
      }
    } catch {}

    const url = `${cfg.apiUrl}/app/accounts/${cfg.accountId}/conversations/${latest.id}${messageIdParam}`

    return NextResponse.json({ url })

  } catch (error: any) {
    console.error("Erro ao processar conversa do chatwoot:", error)
    return NextResponse.json({ error: error.message || "Erro interno do servidor" }, { status: 500 })
  }
}
