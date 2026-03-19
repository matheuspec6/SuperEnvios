import { createClient } from "@supabase/supabase-js"
import { getQueue } from "@/server/queue"
import { uazapi } from "@/lib/uazapi"
import { getContactConversations } from "@/server/chatwoot/contacts"
import { getChatwootConfig } from "@/server/chatwoot/client"

let supabaseInstance: any = null

function getSupabase(): any {
  if (supabaseInstance) return supabaseInstance
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ""
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""
  supabaseInstance = createClient(supabaseUrl, supabaseKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false
    }
  })
  return supabaseInstance
}

const normalizePhone = (value: any) => {
  let cleaned = String(value || "").replace(/\D+/g, "")
  if (cleaned && !cleaned.startsWith("55") && (cleaned.length === 10 || cleaned.length === 11)) {
    cleaned = `55${cleaned}`
  }
  return cleaned
}

// Helper para logs estruturados (salva no banco e console)
async function logAutomation(level: "info" | "error" | "warn", message: string, meta: any = {}) {
  const timestamp = new Date().toISOString()
  console.log(`[Automation] [${timestamp}] [${level.toUpperCase()}] ${message}`, meta ? JSON.stringify(meta) : "")

  try {
    const payload: any = {
        level,
        message,
        metadata: meta,
        created_at: timestamp
    }
    if (meta?.contactId) payload.contact_id = meta.contactId
    if (meta?.ruleId) payload.rule_id = meta.ruleId
    if (meta?.automationId) payload.automation_id = meta.automationId

    // Fire and forget insert
    getSupabase().from("automation_logs").insert(payload).then(() => {}).catch(() => {})
  } catch {}
}

async function getOrCreateContactId(phone: string) {
  const cleanPhone = normalizePhone(phone)
  if (!cleanPhone) return null

  const { data: contact } = (await getSupabase()
    .from("contacts")
    .select("id")
    .eq("phone", cleanPhone)
    .maybeSingle()) as any

  if (contact?.id) return contact.id

  const { data: lead } = (await getSupabase()
    .from("leads")
    .select("id, name, contact_id")
    .eq("phone", cleanPhone)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle()) as any

  if (lead?.contact_id) return lead.contact_id

  if (lead?.id) {
    const { data: newContact } = (await getSupabase()
      .from("contacts")
      .insert([{ name: lead.name || cleanPhone, phone: cleanPhone } as any])
      .select("id")
      .single()) as any
    if (newContact?.id) {
      await getSupabase()
        .from("leads")
        .update({ contact_id: newContact.id })
        .eq("id", lead.id)
      return newContact.id
    }
  }

  return null
}

async function resolveCampaignId(phone: string, contactId: string | null, campaignId: string | null) {
  if (campaignId) return campaignId
  const cleanPhone = normalizePhone(phone)
  let resolved: string | null = null
  if (contactId) {
    const { data: leadByContact } = await getSupabase()
      .from("leads")
      .select("campaign_id")
      .eq("contact_id", contactId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle()
    resolved = leadByContact?.campaign_id || null
  }
  if (!resolved && cleanPhone) {
    const { data: leadByPhone } = await getSupabase()
      .from("leads")
      .select("campaign_id")
      .eq("phone", cleanPhone)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle()
    resolved = leadByPhone?.campaign_id || null
  }
  return resolved
}

const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

async function resolveTagId(raw: any) {
  const value = String(raw || "").trim()
  if (!value) return null
  if (uuidRegex.test(value)) return value
  const { data } = await getSupabase()
    .from("tags")
    .select("id")
    .eq("chatwoot_label_id", value)
    .maybeSingle()
  return data?.id || null
}

async function getTemplateContent(templateId: string) {
  if (!templateId) return null
  try {
    const { data } = await getSupabase()
      .from("message_templates")
      .select("*")
      .eq("id", templateId)
      .maybeSingle()
    return data
  } catch {
    return null
  }
}

// Match logic extracted and improved
function matchButtonResponse(message: string, choices: string[]): { matched: boolean, label: string | null, index: number } {
  const normalizedMessage = message.toLowerCase().trim()
  if (!normalizedMessage) return { matched: false, label: null, index: -1 }
  
  for (let i = 0; i < choices.length; i++) {
    const rawChoice = String(choices[i] || "")
    const [choiceLabel, ...rest] = rawChoice.split("|")
    const choiceValue = rest.join("|")
    
    const normalizedLabel = String(choiceLabel || "").trim().toLowerCase()
    const normalizedValue = String(choiceValue || "").trim().toLowerCase()
    const normalizedRaw = rawChoice.trim().toLowerCase()

    if (
      normalizedMessage === normalizedLabel ||
      (normalizedValue && normalizedMessage === normalizedValue) ||
      normalizedMessage === normalizedRaw
    ) {
      return { matched: true, label: choiceLabel, index: i }
    }
  }
  return { matched: false, label: null, index: -1 }
}

// --- Public Entry Points (Async Enqueue) ---

export async function runMessageViewed(phone: string, campaignId: string | null) {
  try {
    const queue = getQueue(undefined, "automation")
    await queue.add("message_viewed", { phone, campaignId }, {
      removeOnComplete: true,
      attempts: 3
    })
    logAutomation("info", `Enqueued message_viewed for ${phone}`)
  } catch (e: any) {
    logAutomation("error", `Failed to enqueue message_viewed: ${e.message}`)
  }
}

export async function runMessageReplied(phone: string, messageBody: string, campaignId: string | null) {
  try {
    const queue = getQueue(undefined, "automation")
    await queue.add("message_replied", { phone, messageBody, campaignId }, {
      removeOnComplete: true,
      attempts: 3
    })
    logAutomation("info", `Enqueued message_replied for ${phone}`)
  } catch (e: any) {
    logAutomation("error", `Failed to enqueue message_replied: ${e.message}`)
  }
}

// --- Worker Processor ---

export async function processAutomationJob(job: any) {
  const { name, data } = job
  logAutomation("info", `Processing job ${name}`, data)
  
  if (name === "message_viewed") {
    await handleMessageViewed(data.phone, data.campaignId)
  } else if (name === "message_replied") {
    await handleMessageReplied(data.phone, data.messageBody, data.campaignId)
  } else {
    logAutomation("warn", `Unknown job name: ${name}`)
  }
}

// --- Internal Logic Handlers ---

async function handleMessageViewed(phone: string, campaignId: string | null) {
  const cleanPhone = normalizePhone(phone)

  // 1. Get active rules for 'message_viewed'
  const { data: rules, error } = await getSupabase()
    .from('automation_rules')
    .select('*, automation:automations!inner(is_active)')
    .eq('automation.is_active', true)
    .eq('trigger_type', 'message_viewed')
    .order('position', { ascending: true })

  if (error) logAutomation("error", `Failed to fetch message_viewed rules: ${error.message}`)
  const ruleCount = Array.isArray(rules) ? rules.length : 0
  if (ruleCount === 0) return

  // 2. Find contact
  const contactId = await getOrCreateContactId(cleanPhone)
  if (!contactId) return
  const resolvedCampaignId = await resolveCampaignId(cleanPhone, contactId, campaignId)

  // 3. Process rules
  for (const rule of rules) {
    const config = rule.trigger_config || {}
    const actionConfig = rule.action_config || {}

    // Flow Logic Check
    if (actionConfig._parent_node_id && config._node_id) {
      if (String(actionConfig._parent_node_id) !== String(config._node_id)) {
        continue
      }
    }

    // Strict Campaign Check
    if (config.campaign_id) {
      if (!resolvedCampaignId) {
         logAutomation("info", "Skipping rule: no campaign context", { ruleId: rule.id, contactId })
         continue
      }
      if (String(config.campaign_id) !== String(resolvedCampaignId)) {
         continue
      }

      // Global Deduplication for this Campaign + Contact (24h)
      const { data: recentCampaignExec } = await getSupabase()
          .from("messages_update")
          .select("id")
          .eq("contact_id", contactId)
          .eq("campaign_id", config.campaign_id)
          .eq("event_type", "automation_exec")
          .gt("created_at", new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())
          .limit(1)
          .maybeSingle()
          
      if (recentCampaignExec) {
          logAutomation("info", "Skipping rule: campaign limit 24h", { ruleId: rule.id, contactId, campaignId: config.campaign_id })
          continue
      }
    } else {
        const ruleId = rule.id
        if (ruleId) {
            const { data: recentRuleExec } = await getSupabase()
              .from("messages_update")
              .select("id")
              .eq("contact_id", contactId)
              .eq("event_type", "automation_exec")
              .eq("message_id", `rule:${ruleId}`)
              .gt("created_at", new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())
              .limit(1)
              .maybeSingle()

            if (recentRuleExec) {
                logAutomation("info", "Skipping rule: rule limit 24h", { ruleId, contactId })
                continue
            }
        }
    }

    await executeAction(rule, contactId, cleanPhone)
  }
}

async function handleMessageReplied(phone: string, messageBody: string, campaignId: string | null) {
  const cleanPhone = normalizePhone(phone)

  // 1. Find contact
  const contactId = await getOrCreateContactId(cleanPhone)
  if (!contactId) return

  // 2. Check if we are waiting for a response (Flow Tracking)
  const { data: lastExec } = await getSupabase()
    .from("messages_update")
    .select("id, message_id, custom_fields, campaign_id, instance_name")
    .eq("contact_id", contactId)
    .eq("event_type", "automation_exec")
    .eq("state", "executed")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle()

  let triggeredByFlow = false

  if (lastExec && lastExec.custom_fields && (lastExec.custom_fields as any).waiting_response) {
      const ruleId = (lastExec.message_id || "").replace("rule:", "")
      
      if (ruleId) {
          logAutomation("info", "Found pending flow. Processing reply.", { ruleId, contactId, messageBody })
          
          const { data: parentRule } = await getSupabase()
            .from("automation_rules")
            .select("*")
            .eq("id", ruleId)
            .single()
            
          if (parentRule) {
              const parentNodeId = parentRule.action_config?._node_id
              
              if (parentNodeId) {
                  const { data: nextRules } = await getSupabase()
                    .from("automation_rules")
                    .select("*")
                    .eq("automation_id", parentRule.automation_id)
                    .eq("action_config->>_parent_node_id", parentNodeId)
                  
                  if (nextRules && nextRules.length > 0) {
                      let matchedRule = null
                      let defaultRule = null
                      let matchedLabel = null
                      
                      // Match Logic
                      const tmplId = (lastExec.custom_fields as any).template_id
                      let choices: string[] = []
                      if (tmplId) {
                          const tmpl = await getTemplateContent(tmplId)
                          if (tmpl && tmpl.type === 'menu') {
                              try {
                                  const parsed = JSON.parse(tmpl.content || "{}")
                                  choices = parsed.choices || []
                              } catch {}
                          }
                      }

                      const matchResult = matchButtonResponse(messageBody, choices)
                      if (matchResult.matched) {
                          matchedLabel = matchResult.label
                      }

                      for (const nextRule of nextRules) {
                          const condition = nextRule.action_config?._trigger_condition
                          
                          if (condition === "default") {
                              defaultRule = nextRule
                          } else if (condition && matchResult.matched) {
                             if (condition === `choice-${matchResult.index}`) {
                                 matchedRule = nextRule
                                 break
                             }
                          }
                      }
                      
                      const ruleToExec = matchedRule || defaultRule
                      
                      if (ruleToExec) {
                          // Prevent race condition: verify waiting_response is STILL true
                          const { data: check } = await getSupabase()
                             .from("messages_update")
                             .select("custom_fields")
                             .eq("id", lastExec.id)
                             .single()
                          
                          if (!check || !(check.custom_fields as any)?.waiting_response) {
                              logAutomation("warn", `Race condition: Flow step ${lastExec.id} already processed.`)
                              return
                          }

                          // Atomic Update attempt (simulated via check above + update)
                          await getSupabase()
                            .from("messages_update")
                            .update({ custom_fields: { ...(lastExec.custom_fields as any), waiting_response: false, next_step: ruleToExec.id } })
                            .eq("id", lastExec.id)

                          logAutomation("info", `Continuing flow with rule ${ruleToExec.id}`)
                          await executeAction(ruleToExec, contactId, cleanPhone, { button_label: matchedLabel })
                          triggeredByFlow = true
                      } else {
                          logAutomation("info", `No matching next step found for reply "${messageBody}"`)
                      }
                  }
              }
          }
      }
  }

  if (triggeredByFlow) return

  // 3. Global Triggers
  const { data: rules, error } = await getSupabase()
    .from('automation_rules')
    .select('*, automation:automations!inner(is_active)')
    .eq('automation.is_active', true)
    .in('trigger_type', ['message_replied', 'message_template_reply'])
    .order('position', { ascending: true })

  if (error) logAutomation("error", `Failed to fetch message_replied rules: ${error.message}`)
  const ruleCount = Array.isArray(rules) ? rules.length : 0
  if (ruleCount === 0) return

  for (const rule of rules) {
    const config = rule.trigger_config || {}
    const actionConfig = rule.action_config || {}
    let matchedLabel: string | null = null

    if (actionConfig._parent_node_id && config._node_id) {
        if (String(actionConfig._parent_node_id) !== String(config._node_id)) continue
    }

    if (config.campaign_id) {
        if (!campaignId || String(config.campaign_id) !== String(campaignId)) continue
    }
    
    // Template Reply Check
    if (rule.trigger_type === 'message_template_reply') {
        const tmplId = config.template_id
        if (!tmplId) continue
        
        const tmpl = await getTemplateContent(tmplId)
        if (!tmpl) continue
        
        let choices: string[] = []
        if (tmpl.type === 'menu') {
            try {
                const parsed = JSON.parse(tmpl.content || "{}")
                choices = parsed.choices || []
            } catch {}
        }
        
        const matchResult = matchButtonResponse(messageBody, choices)
        
        const condition = actionConfig._trigger_condition
        
        if (matchResult.matched) {
             matchedLabel = matchResult.label
             const expectedCondition = `choice-${matchResult.index}`
             
             if (condition && condition !== expectedCondition) continue
             if (condition === 'default') continue // Button matched, so default rule shouldn't run
        } else {
             if (condition !== 'default') continue
        }
    }
    
    await executeAction(rule, contactId, cleanPhone, { button_label: matchedLabel })
  }
}

async function executeAction(rule: any, contactId: string, phone: string, context: any = {}) {
  logAutomation("info", "Executing action", { actionType: rule.action_type, ruleId: rule.id, contactId })
  
  if (rule.action_type === 'move_card') {
    const targetColumnId = rule.action_config?.target_column_id
    if (!targetColumnId) return

    let contactName = phone
    const { data: contact } = await getSupabase()
        .from('contacts')
        .select('name, phone')
        .eq('id', contactId)
        .single()
    
    if (contact && contact.name) contactName = contact.name

    let campaignName = ""
    let campaignId = rule.trigger_config?.campaign_id || null
    if (!campaignId) {
        campaignId = await resolveCampaignId(phone, contactId, null)
    }
    if (campaignId) {
        const { data: campaign } = await getSupabase()
            .from('campaigns')
            .select('name')
            .eq('id', campaignId)
            .maybeSingle()
        if (campaign?.name) campaignName = String(campaign.name).trim()
    }

    const cardTitle = campaignName ? `${campaignName} - ${contactName}` : contactName

    const { data: targetColumn } = await getSupabase()
        .from('kanban_columns')
        .select('id, board_id')
        .eq('id', targetColumnId)
        .maybeSingle()

    if (!targetColumn?.board_id) return

    const { data: boardColumns } = await getSupabase()
        .from('kanban_columns')
        .select('id')
        .eq('board_id', targetColumn.board_id)

    const boardColumnIds = Array.isArray(boardColumns) ? boardColumns.map((c: any) => c.id) : []

    let { data: existingCardInColumn } = await getSupabase()
        .from('kanban_cards')
        .select('id, position')
        .eq('column_id', targetColumnId)
        .eq('contact_id', contactId)
        .eq('content', cardTitle)
        .maybeSingle()

    if (!existingCardInColumn) {
        const { data: fallback } = await getSupabase()
            .from('kanban_cards')
            .select('id, position')
            .eq('column_id', targetColumnId)
            .eq('contact_id', contactId)
            .limit(1)
            .maybeSingle()
        if (fallback) existingCardInColumn = fallback
    }

    let existingCardInBoard: { id: string; column_id: string } | null = null
    if (!existingCardInColumn && boardColumnIds.length > 0) {
        let { data: cardInBoard } = await getSupabase()
            .from('kanban_cards')
            .select('id, column_id')
            .eq('contact_id', contactId)
            .eq('content', cardTitle)
            .in('column_id', boardColumnIds)
            .maybeSingle()

        if (!cardInBoard) {
             const { data: fallbackBoard } = await getSupabase()
                .from('kanban_cards')
                .select('id, column_id')
                .eq('contact_id', contactId)
                .in('column_id', boardColumnIds)
                .limit(1)
                .maybeSingle()
             if (fallbackBoard) cardInBoard = fallbackBoard
        }

        if (cardInBoard) existingCardInBoard = cardInBoard
    }

    const { data: existingCards } = await getSupabase()
        .from('kanban_cards')
        .select('position')
        .eq('column_id', targetColumnId)
        .order('position', { ascending: false })
        .limit(1)
    
    const nextPosition = (existingCards && existingCards.length > 0) ? existingCards[0].position + 1 : 0

    if (existingCardInColumn) {
        await getSupabase().from('kanban_cards').update({ position: nextPosition }).eq('id', existingCardInColumn.id)
    } else if (existingCardInBoard) {
        await getSupabase().from('kanban_cards').update({ column_id: targetColumnId, position: nextPosition }).eq('id', existingCardInBoard.id)
    } else {
        await getSupabase().from('kanban_cards').insert({
                column_id: targetColumnId,
                contact_id: contactId,
                content: cardTitle,
                position: nextPosition,
                author: 'Automação',
                emoji: '🤖'
            })
    }
  } else if (rule.action_type === 'send_message') {
    const instanceName = rule.action_config?.instance_id
    let message = rule.action_config?.message
    const templateId = rule.action_config?.template_id
    
    let choices: string[] = []
    let imageButton = ""
    let footerText = ""
    let template = null

    if (templateId) {
        template = await getTemplateContent(templateId)
        if (template) {
            if (template.type === "menu") {
                try {
                    const parsed = JSON.parse(template.content || "{}")
                    message = parsed.text
                    choices = parsed.choices || []
                    imageButton = parsed.imageButton || ""
                    footerText = parsed.footerText || ""
                } catch {
                    message = template.content
                }
            } else {
                message = template.content
            }
        }
    }
    
    if (!instanceName || !message) return

    // Deduplication check based on Rule ID
    const ruleId = rule.id
    if (ruleId) {
        let query = getSupabase()
            .from("messages_update")
            .select("id")
            .eq("contact_id", contactId)
            .eq("event_type", "automation_exec")
            .gt("created_at", new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())
            .limit(1)

        if (rule.trigger_config?.campaign_id) {
             query = query.eq("campaign_id", rule.trigger_config.campaign_id)
             query = query.eq("message_id", `rule:${ruleId}`)
        } else {
             query = query.eq("message_id", `rule:${ruleId}`)
        }

        const { data: recentExec } = await query.maybeSingle()
        if (recentExec) {
            logAutomation("info", `Skipping send_message: duplicate execution for rule ${ruleId}`)
            return
        }
    }

    try {
      await uazapi.sendMessage(String(instanceName), phone, String(message), { choices, imageButton, footerText })
      
      if (ruleId) {
           const waitForResponse = rule.action_config?.wait_for_response ?? (template?.track_response || false)
           await getSupabase().from("messages_update").insert({
               contact_id: contactId,
               campaign_id: rule.trigger_config?.campaign_id || null,
               phone: phone,
               instance_name: instanceName,
               message_id: `rule:${ruleId}`, 
               state: "executed",
               event_type: "automation_exec",
               sender_id: instanceName,
               custom_fields: waitForResponse ? { waiting_response: true, template_id: template?.id } : {}
           })
      }
    } catch (e: any) {
      logAutomation("error", "Failed to send message", { error: e.message, ruleId: rule.id, contactId })
    }
  } else if (rule.action_type === 'add_tag') {
    const tagId = await resolveTagId(rule.action_config?.tag_id)
    if (!tagId) return

    try {
      const { data: existing } = await getSupabase()
        .from('contact_tags')
        .select('id')
        .eq('contact_id', contactId)
        .eq('tag_id', tagId)
        .maybeSingle()
      
      if (!existing) {
        await getSupabase().from('contact_tags').insert({ contact_id: contactId, tag_id: tagId })
      }
    } catch {}
  } else if (rule.action_type === 'send_notification') {
    const ruleId = rule.id
    if (ruleId) {
        let query = getSupabase()
            .from("messages_update")
            .select("id")
            .eq("contact_id", contactId)
            .eq("event_type", "automation_exec")
            .gt("created_at", new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())
            .limit(1)

        if (rule.trigger_config?.campaign_id) {
             query = query.eq("campaign_id", rule.trigger_config.campaign_id)
             query = query.eq("message_id", `rule:${ruleId}`)
        } else {
             query = query.eq("message_id", `rule:${ruleId}`)
        }

        const { data: recentExec } = await query.maybeSingle()
        if (recentExec) {
            logAutomation("info", `Skipping send_notification: duplicate execution for rule ${ruleId}`)
            return
        }
    }

    const type = rule.action_config?.notification_type || 'whatsapp'
    let message = rule.action_config?.message || ""
    
    const { data: contact } = await getSupabase().from('contacts').select('name, phone, chatwoot_id').eq('id', contactId).single()
    const contactName = contact?.name || phone
    const contactPhone = contact?.phone || phone
    const chatwootId = contact?.chatwoot_id || null
    const buttonLabel = context.button_label || ""
    
    message = message.replace(/\{\{name\}\}/g, contactName)
                     .replace(/\{\{phone\}\}/g, contactPhone)
                     .replace(/\{\{button_label\}\}/g, buttonLabel)
    
    let executed = false

    if (type === 'whatsapp') {
        let targetPhone = rule.action_config?.phone || "{{phone}}"
        targetPhone = targetPhone.replace(/\{\{phone\}\}/g, contactPhone)
        targetPhone = normalizePhone(targetPhone)
        const instanceName = rule.action_config?.instance_id
        
        if (instanceName && targetPhone && message) {
            try {
                await uazapi.sendMessage(String(instanceName), targetPhone, String(message))
                executed = true
            } catch {}
        }
    } else if (type === 'web') {
        try {
            let clickUrl = undefined
            const cfg = getChatwootConfig()
            const cwUrl = cfg.apiUrl
            const cwAcc = cfg.accountId
            if (cwUrl && cwAcc && chatwootId) {
                try {
                    const { data, ok } = await getContactConversations(chatwootId)
                    let conversations: any[] = []
                    if (Array.isArray(data)) {
                        conversations = data
                    } else if (data?.payload && Array.isArray(data.payload)) {
                        conversations = data.payload
                    } else if (data?.data && Array.isArray(data.data)) {
                        conversations = data.data
                    }
                    if (ok && conversations.length) {
                        const latest = conversations.sort((a: any, b: any) => (b.last_activity_at || 0) - (a.last_activity_at || 0))[0]
                        if (latest?.id) {
                            clickUrl = `${cwUrl}/app/accounts/${cwAcc}/conversations/${latest.id}`
                        }
                    }
                } catch {}
                if (!clickUrl) {
                    clickUrl = `${cwUrl}/app/accounts/${cwAcc}/contacts/${chatwootId}`
                }
            }

            await getSupabase().from("notifications").insert({
                type: 'automation',
                title: 'Nova Notificação de Automação',
                message: message,
                metadata: { 
                    contact_id: contactId, 
                    rule_id: rule.id, 
                    automation_id: rule.automation_id,
                    chatwoot_id: chatwootId,
                    phone: contactPhone,
                    click_url: clickUrl
                }
            })
            executed = true
        } catch {}
    }

    if (executed && ruleId) {
        try {
           await getSupabase().from("messages_update").insert({
               contact_id: contactId,
               campaign_id: rule.trigger_config?.campaign_id || null,
               phone: phone,
               message_id: `rule:${ruleId}`, 
               state: "executed",
               event_type: "automation_exec",
               sender_id: "system",
               custom_fields: {}
           })
        } catch {}
    }
  } else if (rule.action_type === 'change_tag') {
    const fromTagId = await resolveTagId(rule.action_config?.from_tag_id)
    const toTagId = await resolveTagId(rule.action_config?.to_tag_id || rule.action_config?.tag_id)

    if (toTagId) {
        if (fromTagId) {
            await getSupabase().from('contact_tags').delete().eq('contact_id', contactId).eq('tag_id', fromTagId)
        }
        const { data: existing } = await getSupabase()
            .from('contact_tags')
            .select('id')
            .eq('contact_id', contactId)
            .eq('tag_id', toTagId)
            .maybeSingle()
        if (!existing) {
            await getSupabase().from('contact_tags').insert({ contact_id: contactId, tag_id: toTagId })
        }
    }
  }

  // Continue Flow
  await continueFlow(rule, contactId, phone, context)
}

async function continueFlow(parentRule: any, contactId: string, phone: string, context: any) {
  const parentNodeId = parentRule.action_config?._node_id
  if (!parentNodeId) return

  const { data: nextRules } = await getSupabase()
    .from("automation_rules")
    .select("*")
    .eq("automation_id", parentRule.automation_id)
    .eq("action_config->>_parent_node_id", parentNodeId)
    
  if (!nextRules || nextRules.length === 0) return

  // Check if we should stop (waiting for response)
  if (parentRule.action_type === 'send_message' || parentRule.action_type === 'send_template') {
       const tmplId = parentRule.action_config?.template_id
       let trackResponse = false
       if (tmplId) {
           const tmpl = await getTemplateContent(tmplId)
           if (tmpl?.track_response) trackResponse = true
       }
       const waitForResponse = parentRule.action_config?.wait_for_response ?? (trackResponse || false)
       if (waitForResponse) return // Stop flow here, wait for reply
  }
  
  // If not waiting, continue immediately with next steps (if they don't have conditions)
  // Logic for immediate continuation:
  // We can only continue immediately if the next rule has NO trigger condition (or is "default" but we just executed?)
  // Usually, immediate continuation is for unconditional steps.
  // If next step requires "choice-X", we can't continue because we don't have a choice yet.
  
  for (const nextRule of nextRules) {
      const condition = nextRule.action_config?._trigger_condition
      if (!condition || condition === "default") { // Assuming empty condition means "always run" or "success"
          await executeAction(nextRule, contactId, phone, context)
      }
  }
}
