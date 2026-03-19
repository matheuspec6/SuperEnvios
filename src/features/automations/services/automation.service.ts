import { supabase } from "@/lib/supabase"

export type Automation = {
  id: string
  name: string
  description?: string
  is_active: boolean
  created_at: string
}

export type AutomationRule = {
  id: string
  automation_id: string
  trigger_type: 'message_viewed' | 'message_replied' | 'message_template_reply'
  trigger_config: Record<string, any>
  action_type: 'move_card' | 'send_message' | 'send_notification' | 'add_tag' | 'change_tag'
  action_config: Record<string, any>
  position: number
  created_at: string
}

export const automationService = {
  async getAutomations(): Promise<Automation[]> {
    const { data, error } = await supabase
      .from('automations')
      .select('*')
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return data || []
  },

  async createAutomation(name: string, description?: string): Promise<Automation> {
    const { data, error } = await supabase
      .from('automations')
      .insert({ name, description })
      .select()
      .single()
    
    if (error) throw error
    return data
  },

  async deleteAutomation(id: string) {
    const { error } = await supabase
      .from('automations')
      .delete()
      .eq('id', id)
    
    if (error) throw error
  },

  async toggleAutomation(id: string, is_active: boolean) {
    const { error } = await supabase
      .from('automations')
      .update({ is_active })
      .eq('id', id)
    
    if (error) throw error
  },

  async getAutomationRules(automationId: string): Promise<AutomationRule[]> {
    const { data, error } = await supabase
      .from('automation_rules')
      .select('*')
      .eq('automation_id', automationId)
      .order('position', { ascending: true })
    
    if (error) throw error
    return data || []
  },

  async addRule(rule: Omit<AutomationRule, 'id' | 'created_at'>) {
    const { data, error } = await supabase
      .from('automation_rules')
      .insert(rule)
      .select()
      .single()
    
    if (error) throw error
    return data
  },

  async updateRule(id: string, updates: Partial<AutomationRule>) {
    const { error } = await supabase
      .from('automation_rules')
      .update(updates)
      .eq('id', id)
    
    if (error) throw error
  },

  async deleteRule(id: string) {
    const { error } = await supabase
      .from('automation_rules')
      .delete()
      .eq('id', id)
    
    if (error) throw error
  }
}
