import { supabase } from "@/lib/supabase"

export type KanbanBoard = {
  id: string
  name: string
  created_at: string
}

export type KanbanColumn = {
  id: string
  board_id: string
  name: string
  position: number
  created_at: string
}

export type KanbanCard = {
  id: string
  column_id: string
  contact_id: string | null
  content: string
  author: string | null
  emoji: string | null
  priority: string | null
  position: number
  created_at: string
}

export const kanbanService = {
  async getBoards(): Promise<KanbanBoard[]> {
    const { data, error } = await supabase
      .from("kanban_boards")
      .select("*")
      .order("created_at", { ascending: false })
    if (error) throw error
    return data || []
  },

  async createBoard(name: string): Promise<KanbanBoard> {
    const { data, error } = await supabase
      .from("kanban_boards")
      .insert({ name })
      .select()
      .single()
    if (error) throw error
    return data
  },

  async deleteBoard(id: string): Promise<void> {
    const { error } = await supabase
      .from("kanban_boards")
      .delete()
      .eq("id", id)
    if (error) throw error
  },

  async getColumns(boardId: string): Promise<KanbanColumn[]> {
    const { data, error } = await supabase
      .from("kanban_columns")
      .select("*")
      .eq("board_id", boardId)
      .order("position", { ascending: true })
    if (error) throw error
    return data || []
  },

  async createColumn(boardId: string, name: string, position: number): Promise<KanbanColumn> {
    const normalizedBoardId = String(boardId || "").trim()
    if (!normalizedBoardId) {
      throw new Error("Board inválido")
    }
    const normalizedName = String(name || "").trim()
    if (!normalizedName) {
      throw new Error("Nome do container é obrigatório")
    }
    const { data, error } = await supabase
      .from("kanban_columns")
      .insert({ board_id: normalizedBoardId, name: normalizedName, position })
      .select()
      .single()
    if (error) throw error
    return data
  },

  async updateColumnName(id: string, name: string): Promise<void> {
    const { error } = await supabase
      .from("kanban_columns")
      .update({ name })
      .eq("id", id)
    if (error) throw error
  },

  async updateColumnPositions(rows: { id: string; board_id: string; name: string; position: number }[]) {
    if (!rows.length) return
    const { error } = await supabase.from("kanban_columns").upsert(rows, { onConflict: "id" })
    if (error) throw error
  },

  async deleteColumn(id: string) {
    const { error } = await supabase
      .from("kanban_columns")
      .delete()
      .eq("id", id)
    if (error) throw error
  },

  async getCardsByColumnIds(columnIds: string[]): Promise<KanbanCard[]> {
    if (!columnIds.length) return []
    const { data, error } = await supabase
      .from("kanban_cards")
      .select("*")
      .in("column_id", columnIds)
      .order("position", { ascending: true })
    if (error) throw error
    return data || []
  },

  async createCard(params: {
    columnId: string
    content: string
    contactId?: string | null
    author?: string | null
    emoji?: string | null
    priority?: string | null
    position: number
  }): Promise<KanbanCard> {
    const content = params.content?.trim()
    if (!content) {
      throw new Error("Conteúdo do card é obrigatório")
    }
    const { data, error } = await supabase
      .from("kanban_cards")
      .insert({
        column_id: params.columnId,
        contact_id: params.contactId || null,
        content,
        author: params.author || null,
        emoji: params.emoji || null,
        priority: params.priority || null,
        position: params.position,
      })
      .select()
      .single()
    if (error) throw error
    return data
  },

  async updateCardPositions(
    rows: {
      id: string
      column_id: string
      contact_id: string | null
      position: number
      content: string
      author?: string | null
      emoji?: string | null
      priority?: string | null
    }[]
  ) {
    if (!rows.length) return
    const { error } = await supabase
      .from("kanban_cards")
      .upsert(rows, { onConflict: "id" })
    if (error) throw error
  },

  async deleteCard(id: string) {
    const { error } = await supabase
      .from("kanban_cards")
      .delete()
      .eq("id", id)
    if (error) throw error
  },

  async updateCard(
    id: string,
    fields: Partial<
      Pick<KanbanCard, "content" | "author" | "emoji" | "column_id" | "position" | "contact_id" | "priority">
    >
  ) {
    const payload: Record<string, any> = {}
    if (fields.content !== undefined) payload.content = fields.content
    if (fields.author !== undefined) payload.author = fields.author
    if (fields.emoji !== undefined) payload.emoji = fields.emoji
    if (fields.priority !== undefined) payload.priority = fields.priority
    if (fields.column_id !== undefined) payload.column_id = fields.column_id
    if (fields.position !== undefined) payload.position = fields.position
    if (fields.contact_id !== undefined) payload.contact_id = fields.contact_id
    if (Object.keys(payload).length === 0) return
    const { error } = await supabase.from("kanban_cards").update(payload).eq("id", id)
    if (error) throw error
  },

  // ===========================================
  // ACTIVITIES (History, Chatwoot Logs, etc.)
  // ===========================================

  async getActivities(cardId: string) {
    const { data, error } = await supabase
      .from("kanban_activities")
      .select("*")
      .eq("card_id", cardId)
      .order("created_at", { ascending: true })
    if (error) {
      // Ignore 404/PGRST errors if table doesn't exist yet (graceful degradation)
      return []
    }
    return data || []
  },

  async createActivity(params: {
    cardId: string
    type: string // 'note', 'file', 'chatwoot_message', 'chatwoot_schedule', 'log'
    content?: string
    metadata?: any
  }) {
    const { data, error } = await supabase
      .from("kanban_activities")
      .insert({
        card_id: params.cardId,
        type: params.type,
        content: params.content || "",
        metadata: params.metadata || {},
      })
      .select()
      .single()
    if (error) throw error
    return data
  },

  async getScheduledActivities(boardId: string) {
    // Join cards -> columns -> board
    // Supabase can do nested select
    const { data, error } = await supabase
      .from("kanban_activities")
      .select(`
        *,
        card:kanban_cards (
          id,
          content,
          column:kanban_columns (
            id,
            board_id
          )
        )
      `)
      .eq("type", "chatwoot_schedule")
      .not("metadata->schedule_at", "is", null) // Ensure has schedule time
    
    if (error) return []

    // Filter by boardId in JS since nested filtering in Supabase JS client can be tricky without precise syntax
    const filtered = (data || []).filter((a: any) => {
      return a.card?.column?.board_id === boardId
    })
    
    return filtered
  },
}
