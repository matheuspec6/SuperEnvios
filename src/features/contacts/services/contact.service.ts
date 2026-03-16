import { supabase } from "@/lib/supabase"

export type Contact = {
  id: string
  name: string
  phone: string
  email?: string
  tags?: string[] // IDs of tags
  created_at?: string
  chatwoot_id?: string
}

export type Tag = {
  id: string
  name: string
  color?: string
  description?: string
  created_at?: string
  chatwoot_label_id?: string
}

const normalizePhone = (value: any) => {
  let cleaned = String(value || "").replace(/\D+/g, "")
  if (cleaned && !cleaned.startsWith("55") && (cleaned.length === 10 || cleaned.length === 11)) {
    cleaned = `55${cleaned}`
  }
  return cleaned
}

export const contactService = {
  // --- Tags ---
  async getTags(): Promise<Tag[]> {
    const { data, error } = await supabase
      .from("tags")
      .select("*")
      .order("name")
    
    if (error) throw error
    return data || []
  },

  async createTag(tag: Omit<Tag, "id" | "created_at">): Promise<Tag> {
    const name = String(tag.name || "")
      .replace(/\s+/g, "_")
      .replace(/[^A-Za-z0-9\-_]/g, "")
      .replace(/_{2,}/g, "_")
      .replace(/-{2,}/g, "-")
    if (!name) throw new Error("invalid_tag_name")
    const { data, error } = await supabase
      .from("tags")
      .insert({
        name,
        color: tag.color,
      })
      .select()
      .single()
    
    if (error) throw error
    try {
      await fetch("/api/chatwoot/labels", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: name,
          description: tag.description ?? undefined,
          color: tag.color ?? undefined,
          show_on_sidebar: true,
        })
      })
    } catch {}
    return data
  },

  async updateTag(id: string, updates: Partial<Tag>): Promise<Tag> {
    const updatedName = typeof updates.name !== "undefined" ? String(updates.name || "")
      .replace(/\s+/g, "_")
      .replace(/[^A-Za-z0-9\-_]/g, "")
      .replace(/_{2,}/g, "_")
      .replace(/-{2,}/g, "-")
      : undefined
    if (typeof updates.name !== "undefined" && !updatedName) throw new Error("invalid_tag_name")
    const { data, error } = await supabase
      .from("tags")
      .update({
        name: updatedName,
        color: updates.color,
      })
      .eq("id", id)
      .select()
      .single()
    
    if (error) throw error
    return data
  },

  async deleteTag(id: string): Promise<void> {
    try {
      const { data: tag } = await supabase
        .from("tags")
        .select("chatwoot_label_id")
        .eq("id", id)
        .maybeSingle()
      const labelId = tag?.chatwoot_label_id ? String(tag.chatwoot_label_id) : ""
      if (labelId) {
        try {
          await fetch(`/api/chatwoot/labels/${labelId}`, { method: "DELETE" })
        } catch {}
      }
    } catch {}
    const { error } = await supabase
      .from("tags")
      .delete()
      .eq("id", id)
    
    if (error) throw error
  },

  async bulkDeleteTags(ids: string[]): Promise<void> {
    try {
      const { data: tags } = await supabase
        .from("tags")
        .select("id, chatwoot_label_id")
        .in("id", ids)
      if (Array.isArray(tags)) {
        for (const t of tags) {
          const labelId = t?.chatwoot_label_id ? String(t.chatwoot_label_id) : ""
          if (labelId) {
            try {
              await fetch(`/api/chatwoot/labels/${labelId}`, { method: "DELETE" })
            } catch {}
          }
        }
      }
    } catch {}
    const { error } = await supabase
      .from("tags")
      .delete()
      .in("id", ids)

    if (error) throw error
  },

  // --- Contacts ---
  async getContacts(): Promise<Contact[]> {
    // Buscar contatos e suas tags
    const { data, error } = await supabase
      .from("contacts")
      .select(`
        *,
        contact_tags (
          tag_id
        )
      `)
      .order("created_at", { ascending: false })
    
    if (error) throw error
    
    return (data || []).map((c: any) => ({
      ...c,
      tags: c.contact_tags?.map((ct: any) => ct.tag_id) || []
    }))
  },

  async createContact(contact: Omit<Contact, "id" | "created_at">): Promise<Contact> {
    // 1. Criar contato
    const phone = normalizePhone(contact.phone)
    const { data: newContact, error } = await supabase
      .from("contacts")
      .insert({
        name: contact.name,
        phone,
        email: contact.email
      })
      .select()
      .single()
    
    if (error) throw error

    // 2. Associar tags se houver
    if (contact.tags && contact.tags.length > 0) {
      const tagLinks = contact.tags.map(tagId => ({
        contact_id: newContact.id,
        tag_id: tagId
      }))
      
      const { error: tagError } = await supabase
        .from("contact_tags")
        .insert(tagLinks)
      
      if (tagError) console.error("Error associating tags:", tagError)
    }

    // 3. Enviar para Chatwoot (server endpoint decide se está ativo)
    try {
      await fetch("/api/chatwoot/contacts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newContact.name, phone: newContact.phone })
      })
      if (contact.tags && contact.tags.length > 0) {
        try {
          const { data: c } = await supabase
            .from("contacts")
            .select("chatwoot_id")
            .eq("id", newContact.id)
            .maybeSingle()
          const chatwootId = c?.chatwoot_id ? String(c.chatwoot_id) : ""
          if (chatwootId) {
            await fetch(`/api/chatwoot/contacts/${chatwootId}/labels`, { method: "POST" })
          }
        } catch {}
      }
    } catch {}

    return { ...newContact, tags: contact.tags || [] }
  },

  async updateContact(id: string, updates: Partial<Contact>): Promise<Contact> {
    // 1. Atualizar dados básicos somente se houver campos
    let updatedContact: any = null
    const hasBasic =
      typeof updates.name !== "undefined" ||
      typeof updates.phone !== "undefined" ||
      typeof updates.email !== "undefined"
    if (hasBasic) {
      const phone = typeof updates.phone !== "undefined" ? normalizePhone(updates.phone) : updates.phone
      const { data, error } = await supabase
        .from("contacts")
        .update({
          name: updates.name,
          phone,
          email: updates.email
        })
        .eq("id", id)
        .select()
        .maybeSingle()
      if (error) throw error
      updatedContact = data
    } else {
      const { data } = await supabase
        .from("contacts")
        .select("*")
        .eq("id", id)
        .maybeSingle()
      updatedContact = data
    }

    // 2. Atualizar tags (se fornecido)
    if (updates.tags) {
      // Remover todas as tags existentes
      await supabase.from("contact_tags").delete().eq("contact_id", id)
      
      // Adicionar novas
      if (updates.tags.length > 0) {
        const tagLinks = updates.tags.map(tagId => ({
          contact_id: id,
          tag_id: tagId
        }))
        await supabase.from("contact_tags").insert(tagLinks)
        try {
          const { data: c } = await supabase
            .from("contacts")
            .select("chatwoot_id")
            .eq("id", id)
            .maybeSingle()
          const chatwootId = c?.chatwoot_id ? String(c.chatwoot_id) : ""
          if (chatwootId) {
            await fetch(`/api/chatwoot/contacts/${chatwootId}/labels`, { method: "POST" })
          }
        } catch {}
      }
    }

    return { ...(updatedContact || { id }), tags: updates.tags || [] }
  },

  async deleteContact(id: string): Promise<void> {
    try {
      // Tentar pegar da coluna chatwoot_id primeiro
      let chatwootId = ""
      try {
        const { data: contact } = await supabase
          .from("contacts")
          .select("chatwoot_id")
          .eq("id", id)
          .maybeSingle()
        if (contact?.chatwoot_id) {
          chatwootId = String(contact.chatwoot_id)
        }
      } catch {}

      // Fallback para app_settings
      if (!chatwootId) {
        const { data: mapping } = await supabase
          .from("app_settings")
          .select("value")
          .eq("key", `chatwoot_id_contact_${id}`)
          .maybeSingle()
        if (mapping?.value) chatwootId = String(mapping.value)
      }

      if (chatwootId) {
        try {
          await fetch(`/api/chatwoot/contacts/${chatwootId}`, { method: "DELETE" })
        } catch {}
      }
    } catch {}
    const { error } = await supabase
      .from("contacts")
      .delete()
      .eq("id", id)
    
    if (error) throw error
  },

  async bulkDeleteContacts(ids: string[]): Promise<void> {
    try {
      // Buscar contatos com chatwoot_id em lote
      const { data: contacts } = await supabase
        .from("contacts")
        .select("id, chatwoot_id")
        .in("id", ids)
      
      for (const id of ids) {
        let chatwootId = ""
        // Tenta achar no resultado da query
        const found = contacts?.find((c: any) => c.id === id)
        if (found?.chatwoot_id) {
          chatwootId = String(found.chatwoot_id)
        }

        // Fallback app_settings
        if (!chatwootId) {
          try {
            const { data: mapping } = await supabase
              .from("app_settings")
              .select("value")
              .eq("key", `chatwoot_id_contact_${id}`)
              .maybeSingle()
            if (mapping?.value) chatwootId = String(mapping.value)
          } catch {}
        }

        if (chatwootId) {
          try {
            await fetch(`/api/chatwoot/contacts/${chatwootId}`, { method: "DELETE" })
          } catch {}
        }
      }
    } catch {}
    const { error } = await supabase
      .from("contacts")
      .delete()
      .in("id", ids)

    if (error) throw error
  },

  async bulkCreateContacts(contacts: Omit<Contact, "id" | "created_at">[]): Promise<void> {
    // 1. Deduplicate input by phone and merge tags
    const contactsMap = new Map<string, Omit<Contact, "id" | "created_at">>()

    contacts.forEach(c => {
        const phone = normalizePhone(c.phone)
        if (!phone) return

        if (contactsMap.has(phone)) {
            const existing = contactsMap.get(phone)!
            // Merge tags
            const existingTags = existing.tags || []
            const newTags = c.tags || []
            const mergedTags = Array.from(new Set([...existingTags, ...newTags]))
            
            contactsMap.set(phone, {
                ...existing,
                ...c,
                phone,
                tags: mergedTags
            })
        } else {
            contactsMap.set(phone, { ...c, phone })
        }
    })

    const uniqueContacts = Array.from(contactsMap.values())
    
    // Preparar dados para upsert (contatos)
    const contactsData = uniqueContacts.map(c => ({
      name: c.name,
      phone: c.phone,
      email: c.email
    }))

    const { data: createdContacts, error } = await supabase
      .from("contacts")
      .upsert(contactsData, { onConflict: 'phone' }) // Upsert pelo telefone
      .select()
    
    if (error) throw error

    // Associar tags
    if (createdContacts) {
        const tagInserts: any[] = []
        createdContacts.forEach(c => {
            const source = uniqueContacts.find(uc => uc.phone === c.phone)
            if (source && source.tags && source.tags.length) {
                source.tags.forEach(tId => {
                    tagInserts.push({ contact_id: c.id, tag_id: tId })
                })
            }
        })
        if (tagInserts.length) {
            // Upsert para garantir que não duplique se já existir a relação
            // Assumindo unique constraint (contact_id, tag_id)
            await supabase.from("contact_tags").upsert(tagInserts, { onConflict: 'contact_id,tag_id', ignoreDuplicates: true })
        }

        // Enviar cada contato criado para Chatwoot (endpoint server faz o gating)
        try {
          for (const c of createdContacts) {
            await fetch("/api/chatwoot/contacts", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ name: c.name, phone: c.phone })
            })
            try {
              const { data: row } = await supabase
                .from("contacts")
                .select("chatwoot_id")
                .eq("id", c.id)
                .maybeSingle()
              const chatwootId = row?.chatwoot_id ? String(row.chatwoot_id) : ""
              if (chatwootId) {
                await fetch(`/api/chatwoot/contacts/${chatwootId}/labels`, { method: "POST" })
              }
            } catch {}
          }
        } catch {}
    }
  }
}
