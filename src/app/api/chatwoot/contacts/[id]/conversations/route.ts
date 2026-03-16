import { NextResponse } from "next/server"
import { getContactConversations } from "@/server/chatwoot/contacts"
import { getChatwootConfig } from "@/server/chatwoot/client"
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
      .select("chatwoot_id")
      .eq("id", contactId)
      .single()

    if (dbError || !contact) {
      console.error("Erro ao buscar contato:", dbError)
      return NextResponse.json({ error: "Contato não encontrado" }, { status: 404 })
    }

    if (!contact.chatwoot_id) {
      return NextResponse.json({ error: "Contato não sincronizado com o Chatwoot" }, { status: 400 })
    }

    // 2. Fetch conversations using chatwoot_id
    const { data, ok } = await getContactConversations(contact.chatwoot_id)
    
    if (!ok || !data) {
      console.error("Falha ao buscar conversas:", data)
      return NextResponse.json({ error: "Falha ao buscar conversas no Chatwoot" }, { status: 500 })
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
      return NextResponse.json({ error: "Nenhuma conversa encontrada para este contato" }, { status: 404 })
    }

    // Ordena pela data de última atividade (mais recente primeiro)
    const latest = conversations.sort((a: any, b: any) => {
        return (b.last_activity_at || 0) - (a.last_activity_at || 0)
    })[0]

    if (!latest || !latest.id) {
        return NextResponse.json({ error: "Dados da conversa inválidos" }, { status: 500 })
    }

    const cfg = getChatwootConfig()
    const url = `${cfg.apiUrl}/app/accounts/${cfg.accountId}/conversations/${latest.id}`

    return NextResponse.json({ url })

  } catch (error: any) {
    console.error("Erro ao processar conversa do chatwoot:", error)
    return NextResponse.json({ error: error.message || "Erro interno do servidor" }, { status: 500 })
  }
}
