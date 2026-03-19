import { supabase } from "@/lib/supabase"

export interface CampaignSettings {
  split_count: string
  message_interval: string
  message_interval_min?: string
  message_interval_max?: string
  message_interval_random?: boolean
  group_interval_min?: string
  group_interval_max?: string
  group_interval_random?: boolean
  ai_merge?: boolean
  instances?: string[]
  schedule_start?: string
  schedule_end?: string | null
  timezone?: string
  message_type?: "text" | "menu"
  menu_choices?: string[]
  menu_footer_text?: string | null
  menu_image_button?: string | null
  kanban_board_id?: string
}

export interface CreateCampaignParams {
  name: string
  start_date: Date
  end_date: Date | null
  message_template: string
  settings: CampaignSettings
}

export interface LeadInput {
  name: string
  phone: string
  original: any
}

const normalizePhone = (value: any) => {
  let cleaned = String(value || "").replace(/\D+/g, "")
  if (cleaned && !cleaned.startsWith("55") && (cleaned.length === 10 || cleaned.length === 11)) {
    cleaned = `55${cleaned}`
  }
  return cleaned
}

export const campaignService = {
  async createCampaignWithLeads(campaign: CreateCampaignParams, leads: LeadInput[]) {
    // 1. Criar a campanha
    const { data: createdCampaign, error: campaignError } = await supabase
      .from('campaigns')
      .insert({
        name: campaign.name,
        start_date: campaign.start_date.toISOString(),
        end_date: campaign.end_date ? campaign.end_date.toISOString() : null,
        message_template: campaign.message_template,
        settings: campaign.settings,
        status: 'agendado'
      })
      .select()
      .single()

    if (campaignError) throw campaignError

    // 2. Preparar leads
    const leadsToInsert = leads.map(lead => ({
      campaign_id: createdCampaign.id,
      name: lead.name,
      phone: normalizePhone(lead.phone),
      custom_fields: lead.original,
      status: 'pendente'
    }))

    // 3. Inserir leads (em lotes se necessário, mas Supabase aguenta bem inserções diretas até certo limite)
    // Para muitos leads, o ideal seria quebrar em chunks, mas por enquanto vamos direto.
    const { error: leadsError } = await supabase
      .from('leads')
      .insert(leadsToInsert)

    if (leadsError) {
      // Opcional: rollback da campanha se falhar os leads? 
      // Por enquanto, vamos apenas lançar o erro.
      throw leadsError
    }

    return createdCampaign
  },

  async duplicateCampaignWithCurrentSchedule(id: string) {
    const { data: original, error: originalError } = await supabase
      .from('campaigns')
      .select('*')
      .eq('id', id)
      .single()
    if (originalError) throw originalError
    const { data: leadsData, error: leadsError } = await supabase
      .from('leads')
      .select('name, phone, custom_fields')
      .eq('campaign_id', id)
    if (leadsError) throw leadsError
    const now = new Date()
    const nameSuffix = now.toLocaleString('pt-BR')
    const newName = `${String(original.name || 'Campanha')} - Cópia ${nameSuffix}`
    const settings: CampaignSettings = {
      split_count: String(original?.settings?.split_count ?? ''),
      message_interval: String(original?.settings?.message_interval ?? ''),
      message_interval_min: String(original?.settings?.message_interval_min ?? ''),
      message_interval_max: String(original?.settings?.message_interval_max ?? ''),
      message_interval_random: original?.settings?.message_interval_random !== undefined
        ? !!original.settings.message_interval_random
        : undefined,
      group_interval_min: String(original?.settings?.group_interval_min ?? ''),
      group_interval_max: String(original?.settings?.group_interval_max ?? ''),
      group_interval_random: original?.settings?.group_interval_random !== undefined
        ? !!original.settings.group_interval_random
        : undefined,
      ai_merge: !!original?.settings?.ai_merge,
      instances: Array.isArray(original?.settings?.instances) ? original.settings.instances : [],
      schedule_start: now.toISOString(),
      schedule_end: null,
      timezone: original?.settings?.timezone ?? original?.timezone ?? undefined,
      message_type: original?.settings?.message_type ?? undefined,
      menu_choices: Array.isArray(original?.settings?.menu_choices) ? original.settings.menu_choices : undefined,
      menu_footer_text: original?.settings?.menu_footer_text ?? null,
      menu_image_button: original?.settings?.menu_image_button ?? null,
    }
    const leads: LeadInput[] = (Array.isArray(leadsData) ? leadsData : []).map((l: any) => ({
      name: String(l.name || '').trim(),
      phone: String(l.phone || ''),
      original: l.custom_fields || {},
    }))
    const created = await campaignService.createCampaignWithLeads(
      {
        name: newName,
        start_date: now,
        end_date: null,
        message_template: String(original.message_template || ''),
        settings,
      },
      leads
    )
    return created
  },

  async getCampaigns() {
    const { data, error } = await supabase
      .from('campaigns')
      .select('*, leads(count)')
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return data
  },

  async deleteCampaign(id: string) {
    const { data: found, error: findError } = await supabase
      .from('campaigns')
      .select('status')
      .eq('id', id)
      .maybeSingle()
    if (findError) throw findError
    const current = String(found?.status || '').trim().toLowerCase()
    if (current === 'excluido' || current === 'deleted') {
      const { error: delError } = await supabase
        .from('campaigns')
        .delete()
        .eq('id', id)
      if (delError) throw delError
      return
    }
    const { error: updateError } = await supabase
      .from('campaigns')
      .update({ status: 'excluido', deleted_at: new Date().toISOString() })
      .eq('id', id)
    if (updateError) throw updateError
  },

  async deactivateCampaign(id: string) {
    const { error: campaignError } = await supabase
      .from('campaigns')
      .update({ status: 'cancelado' })
      .eq('id', id)
    if (campaignError) throw campaignError

    const { error: leadsError } = await supabase
      .from('leads')
      .update({ status: 'agendado' })
      .eq('campaign_id', id)
      .neq('status', 'enviado')
      .neq('status', 'falhou')
    if (leadsError) throw leadsError
  },

  async getHistoryByPhone(phone: string) {
    // Normaliza o telefone para busca (apenas números)
    const cleanPhone = phone.replace(/\D/g, "")
    
    const { data, error } = await supabase
      .from('leads')
      .select(`
        id,
        status,
        created_at,
        campaign:campaigns (
          name,
          message_template
        )
      `)
      .eq('phone', cleanPhone)
      .order('created_at', { ascending: false })

    if (error) throw error
    
    return data.map((item: any) => ({
      id: item.id,
      campaignName: item.campaign?.name || "Campanha Desconhecida",
      message: item.campaign?.message_template || "",
      date: item.created_at,
      status: item.status
    }))
  },

  async getRetryLeads(id: string) {
    // 1. Get original campaign
    const { data: original, error: originalError } = await supabase
      .from('campaigns')
      .select('name')
      .eq('id', id)
      .single()
    if (originalError) throw originalError

    // 2. Get pending/failed/scheduled leads
    const { data: retryLeads, error: leadsError } = await supabase
      .from('leads')
      .select('name, phone, custom_fields')
      .eq('campaign_id', id)
      .or('status.eq.falhou,status.eq.pendente,status.eq.agendado')
    
    if (leadsError) throw leadsError
    if (!retryLeads || retryLeads.length === 0) {
        throw new Error("Nenhum lead pendente, agendado ou com falha para reprocessar")
    }

    const leads: LeadInput[] = retryLeads.map((l: any) => ({
      name: String(l.name || '').trim(),
      phone: String(l.phone || ''),
      original: l.custom_fields || {},
    }))

    return { leads, originalName: original.name }
  },

  async retryCampaign(id: string) {
    // Deprecated: use getRetryLeads and handle in frontend
    return this.getRetryLeads(id)
  },

  async getCampaignLeads(campaignId: string) {
    const { data, error } = await supabase
      .from('leads')
      .select('name, phone, status, sent_at, custom_fields')
      .eq('campaign_id', campaignId)
      .order('name', { ascending: true })
    
    if (error) throw error
    return data
  }
}
