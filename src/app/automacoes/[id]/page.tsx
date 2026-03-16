"use client"

import * as React from "react"
import { useParams, useRouter } from "next/navigation"
import { ArrowLeft, Plus, Save, X as XIcon } from "lucide-react"
import { toast } from "sonner"
import {
  ReactFlow,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  Controls,
  Connection,
  MarkerType,
  BaseEdge,
  EdgeLabelRenderer,
  EdgeProps,
  getSmoothStepPath,
  SelectionMode,
} from "@xyflow/react"
import "@xyflow/react/dist/style.css"

import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"

import { automationService, type Automation } from "@/features/automations/services/automation.service"
import { kanbanService, type KanbanBoard, type KanbanColumn } from "@/features/kanban/services/kanban.service"
import { campaignService } from "@/features/campaigns/services/campaign.service"
import { contactService } from "@/features/contacts/services/contact.service"
import { templateService } from "@/features/templates/services/template.service"
import AutomationNode from "@/features/automations/components/automation-node"

const nodeTypes: any = {
  automation: AutomationNode,
}

const RemovableEdge = ({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  markerEnd,
  data,
}: EdgeProps) => {
  const [edgePath, labelX, labelY] = getSmoothStepPath({
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
  })

  return (
    <>
      <BaseEdge path={edgePath} markerEnd={markerEnd} />
      <EdgeLabelRenderer>
        <div
          style={{
            position: "absolute",
            transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
            pointerEvents: "all",
          }}
          className="nodrag nopan"
        >
          <button
            type="button"
            onClick={() => {
              const fn = (data as { onDelete?: (id: string) => void } | undefined)?.onDelete
              if (typeof fn === "function") fn(id)
            }}
            className="flex h-5 w-5 items-center justify-center rounded-full border border-border bg-background text-[10px] leading-none text-foreground hover:bg-destructive/10 hover:text-destructive"
          >
            <XIcon className="h-3 w-3" />
          </button>
        </div>
      </EdgeLabelRenderer>
    </>
  )
}

const edgeTypes = {
  removable: RemovableEdge,
}

export default function AutomationBuilderPage() {
  const params = useParams()
  const router = useRouter()
  const id = params.id as string

  const [automation, setAutomation] = React.useState<Automation | null>(null)
  const [loading, setLoading] = React.useState(true)

  // Kanban Data
  const [boards, setBoards] = React.useState<KanbanBoard[]>([])
  const [columns, setColumns] = React.useState<KanbanColumn[]>([])
  const [selectedBoardId, setSelectedBoardId] = React.useState<string | null>(null)

  // Campaign Data
  const [campaigns, setCampaigns] = React.useState<any[]>([])

  // Templates Data
  const [templates, setTemplates] = React.useState<any[]>([])

  // Instances Data
  const [instances, setInstances] = React.useState<any[]>([])
  const [tags, setTags] = React.useState<any[]>([])
  const [isSaving, setIsSaving] = React.useState(false)

  // New Node State
  const [isAddingNode, setIsAddingNode] = React.useState(false)
  const [editingNodeId, setEditingNodeId] = React.useState<string | null>(null)
  const [newNodeType, setNewNodeType] = React.useState<'trigger' | 'action'>('trigger')
  const [newNodeConfig, setNewNodeConfig] = React.useState<any>({
    trigger_type: 'message_viewed',
    action_type: 'move_card',
    trigger_config: {},
    action_config: {}
  })

  const [nodes, setNodes, onNodesChange] = useNodesState([] as any[])
  const [edges, setEdges, onEdgesChange] = useEdgesState([] as any[])
  const nodesRef = React.useRef<any[]>([])
  const edgesRef = React.useRef<any[]>([])
  const clipboardRef = React.useRef<{ nodes: any[]; edges: any[] }>({ nodes: [], edges: [] })
  const pasteCountRef = React.useRef(0)

  React.useEffect(() => {
    nodesRef.current = nodes
  }, [nodes])

  React.useEffect(() => {
    edgesRef.current = edges
  }, [edges])

  const handleDeleteEdge = React.useCallback((edgeId: string) => {
    setEdges((eds) => (eds as any[]).filter((e: any) => e.id !== edgeId))
  }, [setEdges])

  const handleEditNode = React.useCallback((node: any) => {
    setEditingNodeId(node.id)
    setNewNodeType(node.data.type)
    const isTrigger = node.data.type === 'trigger'
    
    // Determine the UI action type
    let uiActionType = !isTrigger ? node.data.actionType : 'move_card'
    if (uiActionType === 'send_message') {
        if (node.data.config?.template_id) {
            uiActionType = 'send_template'
        }
    }
    
    setNewNodeConfig({
      trigger_type: isTrigger ? node.data.triggerType : 'message_viewed',
      action_type: uiActionType,
      trigger_config: isTrigger ? (node.data.config || {}) : {},
      action_config: !isTrigger ? (node.data.config || {}) : {}
    })
    setIsAddingNode(true)
  }, [])

  const handleDeleteNode = React.useCallback((nodeId: string) => {
    setNodes((nds) => nds.filter((n) => n.id !== nodeId))
    setEdges((eds) => (eds as any[]).filter((e: any) => e.source !== nodeId && e.target !== nodeId))
  }, [setNodes, setEdges])

  const loadData = React.useCallback(async () => {
    setLoading(true)
    try {
      const [autoData, rulesData, boardsData, campaignsData, templatesData] = await Promise.all([
        automationService.getAutomations().then(list => list.find(a => a.id === id)),
        automationService.getAutomationRules(id),
        kanbanService.getBoards(),
        campaignService.getCampaigns(),
        templateService.getTemplates()
      ])

      // Fetch tags
      const fetchTags = async () => {
         let tagsLoaded: any[] = []
         try {
           tagsLoaded = await contactService.getTags()
         } catch {}

         try {
           const res = await fetch('/api/chatwoot/labels')
           if (res.ok) {
              const json = await res.json()
              if (json.ok && Array.isArray(json.labels)) {
                const byLabelId = new Map(json.labels.map((l: any) => [String(l.id), String(l.title || "").trim()]))
                tagsLoaded = tagsLoaded.map((t: any) => ({
                  ...t,
                  name: byLabelId.get(String(t.chatwoot_label_id || "")) || t.name
                }))
              }
           }
         } catch {}

         setTags(tagsLoaded)
         return tagsLoaded
      }
      
      const loadedTags = await fetchTags()

      // Fetch instances
      let loadedInstances: any[] = []
      try {
        const el = document.querySelector("span.text-base.font-semibold")
        const title = el ? String(el.textContent || "").trim() : ""
        const url = title ? `/api/instances?provider=uazapi&title=${encodeURIComponent(title)}` : `/api/instances?provider=uazapi`
        const res = await fetch(url)
        const json = await res.json()
        if (json.instances) {
          const list = Array.isArray(json.instances) ? json.instances : []
          const onlyConnected = list.filter((i: any) => {
             const s = String(i?.status || i?.connectionStatus || "").toLowerCase()
             return s === 'connected' || s === 'open'
          })
          loadedInstances = onlyConnected
          setInstances(onlyConnected)
        }
      } catch (e) {
        console.error("Failed to load instances", e)
      }

      if (!autoData) {
        toast.error("Automação não encontrada")
        router.push("/automacoes")
        return
      }

      setAutomation(autoData)
      setBoards(boardsData)
      setCampaigns(campaignsData)
      setTemplates(templatesData)

      if (boardsData.length > 0) {
        setSelectedBoardId(boardsData[0].id)
      }

      // Fetch columns for all boards to map names later
      // Or we can fetch them on demand or assume we have them if we load boards.
      // Ideally we should load all columns from all boards if we want to display names correctly across different boards.
      // For now, let's just fetch columns for the first board if selected, but that's not enough for display.
      // Let's try to fetch all columns or create a lookup map.
      // Since kanbanService.getBoards() returns boards, maybe we can get columns for each.
      let allColumns: KanbanColumn[] = []
      if (boardsData.length > 0) {
        // Fetch columns for all boards in parallel
        const columnsPromises = boardsData.map(b => kanbanService.getColumns(b.id).catch(() => []))
        const columnsResults = await Promise.all(columnsPromises)
        allColumns = columnsResults.flat()
      }
      // Update state with all columns so we can find names
      // But we have `setColumns` which seems to be used for the current selection.
      // Let's create a separate map or just use allColumns for lookup in this scope.
      const columnMap = new Map(allColumns.map(c => [c.id, c]))

      // Transform rules to nodes/edges
      const initialNodes: any[] = []
      const initialEdges: any[] = []
      
      // We need to reconstruct the graph from flat rules.
      // Rules have _node_id in configs if they were saved with the new system.
      // If not, we fallback to the old linear behavior but try to merge triggers.

      const createdNodes = new Set<string>()
      const createdEdges = new Set<string>()

      // Helper to generate ports from template (hoisted for reuse)
      const getPortsFromTemplate = (tmpl: any, waitForResponse: boolean) => {
        if (!tmpl || !tmpl.track_response) {
            // Even if not tracking response, if it's a trigger based on template, we MIGHT want to show ports?
            // Actually, if it's a trigger 'message_template_reply', we ALWAYS want ports if it's a menu.
        }
        
        // If waitForResponse is false AND it's an action, return empty. 
        // But for trigger (waitForResponse=true implied), we assume we always want ports if available.
        if (!waitForResponse && !tmpl.track_response) return []
        
        const ports: any[] = []
        try {
            if (tmpl.type === 'menu') {
                const parsed = JSON.parse(tmpl.content || '{}')
                const choices = Array.isArray(parsed.choices) ? parsed.choices : []
                choices.forEach((c: string, idx: number) => {
                    const [label] = c.split('|')
                    ports.push({ id: `choice-${idx}`, label: label, type: 'source' })
                })
            }
        } catch {}
        
        // Add default port for unidentified response
        ports.push({ id: 'default', label: 'Resposta não identificada', type: 'source' })
        
        return ports
      }

      rulesData.forEach((rule, index) => {
        // Extract metadata if available
        const triggerNodeId = rule.trigger_config?._node_id || `trigger-${rule.id}`
        const actionNodeId = rule.action_config?._node_id || `action-${rule.id}`
        const parentNodeId = rule.action_config?._parent_node_id || triggerNodeId
        
        // Calculate horizontal layout
        const triggerPos = rule.trigger_config?._position || { x: 50, y: 150 }
        const actionPos = rule.action_config?._position || { x: 400 + (initialNodes.length * 300), y: 150 }
        
        // 1. Create Trigger Node (if not exists)
        if (!createdNodes.has(triggerNodeId)) {
          let triggerDetails = rule.trigger_type === 'message_viewed' ? 'Mensagem Visualizada' : 'Mensagem Respondida'
          let triggerSubDetails = ''
          let triggerPorts: any[] = []

          if (rule.trigger_type === 'message_template_reply') {
              triggerDetails = 'Botão Clicado (Template)'
              const tmplId = rule.trigger_config?.template_id
              const tmpl = tmplId ? templatesData.find(t => t.id === tmplId) : null
              if (tmpl) {
                  triggerSubDetails = `Modelo: ${tmpl.name}`
                  triggerPorts = getPortsFromTemplate(tmpl, true)
              }
          } else {
             triggerSubDetails = rule.trigger_config?.campaign_id 
                ? `Campanha: ${campaignsData.find(c => c.id === rule.trigger_config.campaign_id)?.name}` 
                : ''
          }

          const triggerNode = {
            id: triggerNodeId,
            type: 'automation',
            position: triggerPos,
            data: {
              label: 'Gatilho',
              type: 'trigger',
              triggerType: rule.trigger_type,
              config: rule.trigger_config,
              details: triggerDetails,
              subDetails: triggerSubDetails,
              ports: triggerPorts,
              onEdit: () => {}, 
              onDelete: () => handleDeleteNode(triggerNodeId)
            }
          }
          triggerNode.data.onEdit = () => handleEditNode(triggerNode)
          initialNodes.push(triggerNode)
          createdNodes.add(triggerNodeId)
        }

        // 2. Create Action Node
        if (!createdNodes.has(actionNodeId)) {
          let details = ''
          let subDetails = ''
          let ports: any[] = []
          
          // Helper to generate ports from template
          const getPortsFromTemplate = (tmpl: any, waitForResponse: boolean) => {
            if (!tmpl || !tmpl.track_response || !waitForResponse) return []
            const ports: any[] = []
            try {
                if (tmpl.type === 'menu') {
                    const parsed = JSON.parse(tmpl.content || '{}')
                    const choices = Array.isArray(parsed.choices) ? parsed.choices : []
                    choices.forEach((c: string, idx: number) => {
                        const [label] = c.split('|')
                        ports.push({ id: `choice-${idx}`, label: label, type: 'source' })
                    })
                }
            } catch {}
            ports.push({ id: 'default', label: 'Resposta não identificada', type: 'source' })
            return ports
          }

          if (rule.action_type === 'move_card') {
            details = 'Mover Card'
            const colId = rule.action_config?.target_column_id
            const colName = colId ? columnMap.get(colId)?.name : ''
            subDetails = colName ? `Mover para: ${colName}` : (colId ? 'Mover para coluna' : '')
          } else if (rule.action_type === 'send_message') {
            details = 'Enviar Mensagem'
            const instId = rule.action_config?.instance_id
            const inst = instId ? loadedInstances.find((i: any) => (i.id || i.instanceName) === instId) : null
            const instName = inst ? (inst.profileName || inst.instanceName || inst.name) : ''
            const templateId = rule.action_config?.template_id
            const tmpl = templateId ? templatesData.find(t => t.id === templateId) : null
            subDetails = instName ? `Via: ${instName}` : ''
            if (tmpl) {
                subDetails += (subDetails ? ` | Modelo: ${tmpl.name}` : `Modelo: ${tmpl.name}`)
                const waitForResponse = rule.action_config?.wait_for_response ?? (tmpl.track_response || false)
                ports = getPortsFromTemplate(tmpl, waitForResponse)
            }
            else if (rule.action_config?.message) subDetails += (subDetails ? ' | (Texto Manual)' : '(Texto Manual)')
            else subDetails += (subDetails ? ' | (Não configurado)' : '(Não configurado)')
          } else if (rule.action_type === 'change_tag') {
            details = 'Mudar Etiqueta'
            const fromTagId = rule.action_config?.from_tag_id
            const toTagId = rule.action_config?.to_tag_id
            const fromName = fromTagId ? loadedTags.find((t: any) => t.id === fromTagId)?.name : ''
            const toName = toTagId ? loadedTags.find((t: any) => t.id === toTagId)?.name : ''
            subDetails = toName ? `Trocar ${fromName || '?'} por ${toName}` : (toTagId ? 'Trocar etiqueta' : '')
          } else if (rule.action_type === 'add_tag') {
             details = 'Adicionar Etiqueta'
             const tagId = rule.action_config?.tag_id
             const tagName = tagId ? loadedTags.find((t: any) => t.id === tagId)?.name : ''
             subDetails = tagName ? `Adicionar: ${tagName}` : (tagId ? 'Adicionar etiqueta' : '')
          }

          const actionNode = {
            id: actionNodeId,
            type: 'automation',
            position: actionPos, 
            data: {
              label: 'Ação',
              type: 'action',
              actionType: rule.action_type,
              config: rule.action_config,
              details,
              subDetails,
              onEdit: () => {}, 
              onDelete: () => handleDeleteNode(actionNodeId),
              ports,
              index: initialNodes.filter(n => n.data.type === 'action').length + 1
            }
          }
          actionNode.data.onEdit = () => handleEditNode(actionNode)
          initialNodes.push(actionNode)
          createdNodes.add(actionNodeId)
        }

        // 3. Create Edge
        const edgeId = `edge-${parentNodeId}-${actionNodeId}`
        if (!createdEdges.has(edgeId)) {
          const edge: any = {
            id: edgeId,
            source: parentNodeId,
            target: actionNodeId,
            type: 'removable',
            markerEnd: { type: MarkerType.ArrowClosed },
            data: { onDelete: handleDeleteEdge },
          }
          if (rule.action_config?._trigger_condition) {
            edge.sourceHandle = rule.action_config._trigger_condition
          }
          initialEdges.push(edge)
          createdEdges.add(edgeId)
        }
      })
      
      // Simple Auto-Layout to avoid overlap if coordinates are missing
      // (Optional refinement step could go here)

      setNodes(initialNodes)
      setEdges(initialEdges)

    } catch (e: any) {
      toast.error(e.message || "Erro ao carregar dados")
    } finally {
      setLoading(false)
    }
  }, [id, router, handleEditNode, handleDeleteNode])

  React.useEffect(() => {
    loadData()
  }, [loadData])

  React.useEffect(() => {
    if (selectedBoardId) {
      kanbanService.getColumns(selectedBoardId).then(setColumns).catch(() => {})
    }
  }, [selectedBoardId])

  React.useEffect(() => {
    // Helper to generate ports from template
      const getPortsFromTemplate = (tmpl: any, waitForResponse: boolean) => {
        if (!tmpl || !tmpl.track_response) {
            // Even if not tracking response, if it's a trigger based on template, we MIGHT want to show ports?
            // Actually, if it's a trigger 'message_template_reply', we ALWAYS want ports if it's a menu.
            // But waitForResponse param logic was for ACTION nodes.
            // Let's make it flexible.
        }
        
        // If waitForResponse is false AND it's an action, return empty. 
        // But for trigger, we assume we always want ports if available.
        if (!waitForResponse && !tmpl.track_response) return []
        
        const ports: any[] = []
        try {
            if (tmpl.type === 'menu') {
                const parsed = JSON.parse(tmpl.content || '{}')
                const choices = Array.isArray(parsed.choices) ? parsed.choices : []
                choices.forEach((c: string, idx: number) => {
                    const [label] = c.split('|')
                    ports.push({ id: `choice-${idx}`, label: label, type: 'source' })
                })
            }
        } catch {}
        
        // Add default port for unidentified response
        ports.push({ id: 'default', label: 'Resposta não identificada', type: 'source' })
        
        return ports
      }

      // Update node details when tags or campaigns change
      setNodes((nds) => nds.map((node) => {
      if (node.data.type === 'trigger') {
          if (node.data.config?.campaign_id) {
            const campaignName = campaigns.find(c => c.id === node.data.config.campaign_id)?.name
            if (campaignName) {
               return {
                 ...node,
                 data: {
                   ...node.data,
                   subDetails: `Campanha: ${campaignName}`
                 }
               }
            }
          }
          if (node.data.config?.template_id) {
              const tmplId = node.data.config.template_id
              const tmpl = templates.find(t => t.id === tmplId)
              if (tmpl) {
                  const ports = getPortsFromTemplate(tmpl, true)
                  return {
                      ...node,
                      data: {
                          ...node.data,
                          subDetails: `Modelo: ${tmpl.name}`,
                          ports: ports
                      }
                  }
              }
          }
      }
      if (node.data.type === 'action' && node.data.actionType === 'add_tag' && node.data.config?.tag_id) {
        const tagName = tags.find(t => t.id === node.data.config.tag_id)?.name
        if (tagName) {
           return {
             ...node,
             data: {
               ...node.data,
               subDetails: `Adicionar: ${tagName}`
             }
           }
        }
      }
      if (node.data.type === 'action' && node.data.actionType === 'send_message') {
        const instId = node.data.config?.instance_id
        const inst = instances.find((i: any) => (i.id || i.instanceName) === instId)
        const tmplId = node.data.config?.template_id
        const tmpl = templates.find(t => t.id === tmplId)
         
         let sub = ''
         if (inst) sub += `Via: ${inst.profileName || inst.instanceName || inst.name}`
         if (tmpl) sub += (sub ? ` | Modelo: ${tmpl.name}` : `Modelo: ${tmpl.name}`)
         else if (node.data.config?.message) sub += (sub ? ' | (Texto Manual)' : '(Texto Manual)')
         
         const waitForResponse = node.data.config?.wait_for_response ?? (tmpl?.track_response || false)
         const ports = tmpl ? getPortsFromTemplate(tmpl, waitForResponse) : []

         return {
            ...node,
            data: {
              ...node.data,
              subDetails: sub || '(Não configurado)',
              ports: ports
            }
         }
      }
      if (node.data.type === 'action' && node.data.actionType === 'change_tag') {
         const fromId = node.data.config?.from_tag_id
         const toId = node.data.config?.to_tag_id
         const fromName = fromId ? tags.find(t => t.id === fromId)?.name : ''
         const toName = toId ? tags.find(t => t.id === toId)?.name : ''
         if (toName) {
            return {
              ...node,
              data: {
                ...node.data,
                subDetails: `Trocar ${fromName || '?'} por ${toName}`
              }
            }
         }
      }
      return node
    }))
  }, [tags, campaigns, instances, setNodes])

  const handleAddNode = async () => {
    const isTrigger = newNodeType === 'trigger'
    const label = isTrigger ? 'Gatilho' : 'Ação'
    
    // Determine real action type for DB
    let realActionType = newNodeConfig.action_type
    let realActionConfig = { ...newNodeConfig.action_config }

    if (!isTrigger) {
        if (realActionType === 'send_template') {
            realActionType = 'send_message'
            // Ensure no manual message
            realActionConfig.message = undefined
        } else if (realActionType === 'send_message') {
            // Ensure no template
            realActionConfig.template_id = undefined
        }
    }
    
    let details = ''
    let subDetails = ''

    if (isTrigger) {
      details = newNodeConfig.trigger_type === 'message_viewed' 
        ? 'Mensagem Visualizada' 
        : (newNodeConfig.trigger_type === 'message_template_reply' ? 'Botão Clicado (Template)' : 'Mensagem Respondida')
      
      if (newNodeConfig.trigger_type === 'message_template_reply' && newNodeConfig.trigger_config?.template_id) {
          const tmpl = templates.find(t => t.id === newNodeConfig.trigger_config.template_id)
          subDetails = tmpl ? `Modelo: ${tmpl.name}` : ''
      } else {
          subDetails = newNodeConfig.trigger_config?.campaign_id 
            ? `Campanha: ${campaigns.find(c => c.id === newNodeConfig.trigger_config.campaign_id)?.name}`
            : ''
      }
    } else {
      if (realActionType === 'move_card') {
        details = 'Mover Card'
        subDetails = realActionConfig?.target_column_id ? 'Mover para coluna' : ''
      } else if (realActionType === 'send_message') {
        // This handles both send_message and send_template from UI perspective because we unified them into realActionType
        details = newNodeConfig.action_type === 'send_template' ? 'Enviar Modelo' : 'Enviar Mensagem'
        const instId = realActionConfig?.instance_id
        const inst = instId ? instances.find((i: any) => (i.id || i.instanceName) === instId) : null
        const instName = inst ? (inst.profileName || inst.instanceName || inst.name) : ''
        const tmplId = realActionConfig?.template_id
        const tmpl = tmplId ? templates.find(t => t.id === tmplId) : null
        
        subDetails = instName ? `Via: ${instName}` : ''
        if (tmpl) subDetails += (subDetails ? ` | Modelo: ${tmpl.name}` : `Modelo: ${tmpl.name}`)
        else if (realActionConfig?.message) subDetails += (subDetails ? ' | (Texto Manual)' : '(Texto Manual)')
      } else if (realActionType === 'add_tag') {
        details = 'Adicionar Etiqueta'
        subDetails = realActionConfig?.tag_id 
          ? `Adicionar: ${tags.find(t => t.id === realActionConfig.tag_id)?.name}` 
          : 'Adicionar etiqueta'
      } else if (realActionType === 'change_tag') {
        details = 'Mudar Etiqueta'
        const fromName = realActionConfig?.from_tag_id ? tags.find(t => t.id === realActionConfig.from_tag_id)?.name : '?'
        const toName = realActionConfig?.to_tag_id ? tags.find(t => t.id === realActionConfig.to_tag_id)?.name : ''
        subDetails = toName ? `Trocar ${fromName} por ${toName}` : 'Trocar etiqueta'
      }
    }
    
      // Helper to generate ports from template
      const getPortsFromTemplate = (tmpl: any, waitForResponse: boolean) => {
        if (!tmpl || !tmpl.track_response || !waitForResponse) return []
        const ports: any[] = []
        try {
            if (tmpl.type === 'menu') {
                const parsed = JSON.parse(tmpl.content || '{}')
                const choices = Array.isArray(parsed.choices) ? parsed.choices : []
                choices.forEach((c: string, idx: number) => {
                    const [label] = c.split('|')
                    ports.push({ id: `choice-${idx}`, label: label, type: 'source' })
                })
            }
        } catch {}
        ports.push({ id: 'default', label: 'Resposta não identificada', type: 'source' })
        return ports
      }

    if (editingNodeId) {
      // Update existing node
      setNodes((nds) => nds.map((node) => {
        if (node.id === editingNodeId) {
          const tmplId = realActionConfig?.template_id
          // Check trigger template too
          const triggerTmplId = isTrigger ? newNodeConfig.trigger_config?.template_id : undefined
          const activeTmplId = isTrigger ? triggerTmplId : tmplId
          
          const tmpl = activeTmplId ? templates.find(t => t.id === activeTmplId) : null
          // If trigger, always show ports if template exists. If action, depends on waitForResponse.
          const waitForResponse = isTrigger ? true : (realActionConfig?.wait_for_response ?? (tmpl?.track_response || false))
          const ports = tmpl ? getPortsFromTemplate(tmpl, waitForResponse) : []

          const updatedNode = {
            ...node,
            data: {
              ...node.data,
              label: label,
              type: newNodeType,
              triggerType: isTrigger ? newNodeConfig.trigger_type : undefined,
              actionType: !isTrigger ? realActionType : undefined,
              config: isTrigger ? newNodeConfig.trigger_config : realActionConfig,
              details: details,
              subDetails: subDetails,
              // Keep existing handlers or rebind them if needed (they use closure, so better rebind if they used node properties, but they used node ID or node ref)
              // We used node object in handleEditNode, so we might need to update the binding.
              // Actually, handleEditNode uses the node passed to it. If we update the node, we should update the binding.
              onDelete: () => handleDeleteNode(node.id),
              ports: ports
            }
          }
          updatedNode.data.onEdit = () => handleEditNode(updatedNode)
          return updatedNode
        }
        return node
      }))
      toast.success("Seção atualizada")
    } else {
      // Create new node
      const newNodeId = `node-${Date.now()}`
      const tmplId = realActionConfig?.template_id
      const triggerTmplId = isTrigger ? newNodeConfig.trigger_config?.template_id : undefined
      const activeTmplId = isTrigger ? triggerTmplId : tmplId
      
      const tmpl = activeTmplId ? templates.find(t => t.id === activeTmplId) : null
      const waitForResponse = isTrigger ? true : (realActionConfig?.wait_for_response ?? (tmpl?.track_response || false))
      const ports = tmpl ? getPortsFromTemplate(tmpl, waitForResponse) : []

      const newNode = {
        id: newNodeId,
        type: 'automation',
        // Default horizontal layout position for new nodes
        position: { x: (nodes.length * 300) + 50, y: 150 }, 
        data: {
          label: isTrigger ? 'Novo Gatilho' : 'Nova Ação',
          type: newNodeType,
          triggerType: isTrigger ? newNodeConfig.trigger_type : undefined,
          actionType: !isTrigger ? realActionType : undefined,
          config: isTrigger ? newNodeConfig.trigger_config : realActionConfig,
          details: details,
          subDetails: subDetails,
          onEdit: () => {},
          onDelete: () => handleDeleteNode(newNodeId),
          ports: ports,
          index: !isTrigger ? nodes.filter(n => n.data.type === 'action').length + 1 : undefined
        }
      }
      newNode.data.onEdit = () => handleEditNode(newNode)

      setNodes((nds) => [...nds, newNode])
      toast.success("Seção adicionada ao fluxo")
    }

    setIsAddingNode(false)
    setEditingNodeId(null) // Reset editing state

    setNewNodeConfig({
      trigger_type: 'message_viewed',
      action_type: 'move_card',
      trigger_config: {},
      action_config: {}
    })
  }

  const handleSaveFlow = async () => {
    setIsSaving(true)
    try {
      const nodeMap = new Map(nodes.map((n) => [n.id, n]))
      const triggers = nodes.filter(n => n.data.type === 'trigger')
      
      const rulesToCreate: any[] = []
      let positionCounter = 0

      // Helper to traverse the graph
      const traverse = (startNode: any, currentTrigger: any) => {
        const queue = [startNode]
        const visited = new Set<string>()
        visited.add(startNode.id)

        while (queue.length > 0) {
          const current = queue.shift()
          
          // Find outgoing edges from current node
          const outgoingEdges = edges.filter(e => e.source === current.id)
          
          for (const edge of outgoingEdges) {
            const targetNode = nodeMap.get(edge.target)
            if (!targetNode || visited.has(targetNode.id)) continue
            
            visited.add(targetNode.id)
            
            // If target is an action, create a rule
            if (targetNode.data.type === 'action') {
              const ruleConfig: any = {
                  automation_id: id,
                  trigger_type: currentTrigger.data.triggerType,
                  trigger_config: {
                    ...(currentTrigger.data.config || {}),
                    _node_id: currentTrigger.id,
                    _position: currentTrigger.position // Save trigger position
                  },
                  action_type: targetNode.data.actionType,
                  action_config: {
                    ...(targetNode.data.config || {}),
                    _node_id: targetNode.id,
                    _parent_node_id: current.id, // Who pointed to me
                    _position: targetNode.position // Save action position
                  },
                  position: positionCounter++
              }

              // Save the sourceHandle (port) that triggered this action
              if (edge.sourceHandle) {
                  ruleConfig.action_config._trigger_condition = edge.sourceHandle
              }

              rulesToCreate.push(ruleConfig)
            }
            
            // Continue traversal
            queue.push(targetNode)
          }
        }
      }

      // Process each trigger
      triggers.forEach(trigger => {
        traverse(trigger, trigger)
      })

      if (rulesToCreate.length === 0) {
        toast.error("Conecte um gatilho a uma ação para salvar")
        return
      }

      const existing = await automationService.getAutomationRules(id)
      if (existing.length) {
        await Promise.all(existing.map((r) => automationService.deleteRule(r.id)))
      }

      for (const rule of rulesToCreate) {
        await automationService.addRule(rule)
      }

      toast.success("Automação salva")
      await loadData()
    } catch (e: any) {
      toast.error(e.message || "Erro ao salvar automação")
    } finally {
      setIsSaving(false)
    }
  }

  const onConnect = React.useCallback(
    (params: Connection) => setEdges((eds) => addEdge({ ...params, type: 'removable', markerEnd: { type: MarkerType.ArrowClosed }, data: { onDelete: handleDeleteEdge } }, eds)),
    [setEdges, handleDeleteEdge]
  )

  React.useEffect(() => {
    const isTypingElement = (target: EventTarget | null) => {
      const el = target as HTMLElement | null
      if (!el) return false
      const tag = el.tagName?.toLowerCase()
      return tag === "input" || tag === "textarea" || tag === "select" || el.isContentEditable
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (isTypingElement(event.target)) return
      const isCopy = (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "c"
      const isPaste = (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "v"
      const isDelete = event.key === "Delete" || event.key === "Backspace"
      if (!isCopy && !isPaste && !isDelete) return

      if (isDelete) {
        const selectedNodes = nodesRef.current.filter((n) => n.selected)
        const selectedNodeIds = new Set(selectedNodes.map((n) => n.id))
        const selectedEdges = edgesRef.current.filter((e) => e.selected)
        const selectedEdgeIds = new Set(selectedEdges.map((e) => e.id))
        if (selectedNodes.length === 0 && selectedEdges.length === 0) return

        setNodes((nds) => nds.filter((n) => !selectedNodeIds.has(n.id)))
        setEdges((eds) =>
          eds.filter(
            (e) =>
              !selectedEdgeIds.has(e.id) &&
              !selectedNodeIds.has(e.source) &&
              !selectedNodeIds.has(e.target)
          )
        )
        event.preventDefault()
        return
      }

      if (isCopy) {
        const selectedNodes = nodesRef.current.filter((n) => n.selected)
        if (selectedNodes.length === 0) return
        const selectedNodeIds = new Set(selectedNodes.map((n) => n.id))
        const selectedEdges = edgesRef.current.filter(
          (e) => e.selected || (selectedNodeIds.has(e.source) && selectedNodeIds.has(e.target))
        )
        clipboardRef.current = { nodes: selectedNodes, edges: selectedEdges }
        pasteCountRef.current = 0
        event.preventDefault()
        return
      }

      if (isPaste) {
        const { nodes: copiedNodes, edges: copiedEdges } = clipboardRef.current
        if (!copiedNodes.length) return
        pasteCountRef.current += 1
        const offset = 40 * pasteCountRef.current
        const idMap = new Map<string, string>()
        const newNodes = copiedNodes.map((node) => {
          const newId = `node-${Date.now()}-${Math.floor(Math.random() * 10000)}`
          idMap.set(node.id, newId)
          const newNode = {
            ...node,
            id: newId,
            position: { x: node.position.x + offset, y: node.position.y + offset },
            selected: false,
            data: {
              ...node.data,
              onDelete: () => handleDeleteNode(newId),
            },
          }
          newNode.data.onEdit = () => handleEditNode(newNode)
          return newNode
        })

        const newEdges = copiedEdges
          .map((edge) => {
            const newSource = idMap.get(edge.source)
            const newTarget = idMap.get(edge.target)
            if (!newSource || !newTarget) return null
            return {
              ...edge,
              id: `edge-${newSource}-${newTarget}-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
              source: newSource,
              target: newTarget,
              selected: false,
              type: "removable",
              markerEnd: { type: MarkerType.ArrowClosed },
              data: { onDelete: handleDeleteEdge },
            }
          })
          .filter(Boolean)

        setNodes((nds) => [...nds, ...newNodes])
        setEdges((eds) => [...eds, ...(newEdges as any[])])
        event.preventDefault()
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [handleDeleteEdge, handleDeleteNode, handleEditNode, setNodes, setEdges])

  if (loading) {
    return <div className="p-8 text-center">Carregando...</div>
  }

  if (!automation) return null

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)]">
      <div className="flex items-center justify-between p-4 border-b bg-background">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-xl font-bold">{automation.name}</h1>
            <p className="text-xs text-muted-foreground">{automation.description || "Sem descrição"}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={automation.is_active ? "default" : "secondary"}>
            {automation.is_active ? "Ativo" : "Inativo"}
          </Badge>
          <Button variant="outline" onClick={handleSaveFlow} disabled={isSaving}>
            <Save className="mr-2 h-4 w-4" />
            {isSaving ? "Salvando..." : "Salvar"}
          </Button>
          <Dialog open={isAddingNode} onOpenChange={(open) => {
            setIsAddingNode(open)
            if (!open) {
              setEditingNodeId(null)
              setNewNodeConfig({
                trigger_type: 'message_viewed',
                action_type: 'move_card',
                trigger_config: {},
                action_config: {}
              })
            }
          }}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Adicionar Seção
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>{editingNodeId ? "Editar Seção" : "Adicionar Nova Seção"}</DialogTitle>
                <DialogDescription>
                  Configure o bloco de automação.
                </DialogDescription>
              </DialogHeader>
              
              <div className="grid gap-4 py-4">
                <div className="space-y-2">
                  <Label>Tipo de Bloco</Label>
                  <Select
                    value={newNodeType}
                    onValueChange={(v: 'trigger' | 'action') => setNewNodeType(v)}
                    disabled={!!editingNodeId} // Disable type change when editing to keep things simple
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="trigger">Gatilho (Início)</SelectItem>
                      <SelectItem value="action">Ação (Tarefa)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {newNodeType === 'trigger' ? (
                  <>
                    <div className="space-y-2">
                      <Label>Evento de Gatilho</Label>
                      <Select
                        value={newNodeConfig.trigger_type}
                        onValueChange={(v) => setNewNodeConfig((prev: any) => ({ ...prev, trigger_type: v }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="message_viewed">Mensagem Visualizada</SelectItem>
                          <SelectItem value="message_replied">Mensagem Respondida</SelectItem>
                          <SelectItem value="message_template_reply">Botão Clicado (Template)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    {newNodeConfig.trigger_type === 'message_template_reply' ? (
                        <div className="space-y-2">
                          <Label>Selecione o Modelo com Botões</Label>
                          <Select
                            value={newNodeConfig.trigger_config?.template_id || "none"}
                            onValueChange={(v) => setNewNodeConfig((prev: any) => ({ 
                              ...prev, 
                              trigger_config: { ...prev.trigger_config, template_id: v === "none" ? undefined : v } 
                            }))}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Selecione um modelo" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="none">Selecione...</SelectItem>
                              {templates.map(t => (
                                <SelectItem key={t.id} value={t.id}>{t.name} {t.track_response ? '(Track)' : ''}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                    ) : (
                    <div className="space-y-2">
                      <Label>Campanha (Opcional)</Label>
                      <Select
                        value={newNodeConfig.trigger_config?.campaign_id || "all"}
                        onValueChange={(v) => setNewNodeConfig((prev: any) => ({ 
                          ...prev, 
                          trigger_config: { ...prev.trigger_config, campaign_id: v === "all" ? undefined : v } 
                        }))}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Todas as campanhas" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">Todas as campanhas</SelectItem>
                          {campaigns.map(c => (
                            <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    )}
                  </>
                ) : (
                  <>
                    <div className="space-y-2">
                      <Label>Tipo de Ação</Label>
                      <Select
                        value={newNodeConfig.action_type}
                        onValueChange={(v) => {
                          const config = { ...newNodeConfig.action_config }
                          if (v === 'send_message' && !config.instance_id && instances.length > 0) {
                             const first = instances[0]
                             config.instance_id = first.id || first.instanceName
                          }
                          setNewNodeConfig((prev: any) => ({ ...prev, action_type: v, action_config: config }))
                        }}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="move_card">Mover Card no Kanban</SelectItem>
                          <SelectItem value="send_message">Enviar Mensagem (Texto)</SelectItem>
                          <SelectItem value="send_notification">Enviar Notificação</SelectItem>
                          <SelectItem value="send_template">Enviar Modelo (Template)</SelectItem>
                          <SelectItem value="add_tag">Adicionar Etiqueta</SelectItem>
                          <SelectItem value="change_tag">Mudar (Trocar) Etiqueta</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {newNodeConfig.action_type === 'add_tag' && (
                      <div className="space-y-2">
                        <Label>Selecione a Etiqueta</Label>
                        <Select
                          value={newNodeConfig.action_config?.tag_id || ""}
                          onValueChange={(v) => setNewNodeConfig((prev: any) => ({ 
                            ...prev, 
                            action_config: { ...prev.action_config, tag_id: v } 
                          }))}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione a etiqueta" />
                          </SelectTrigger>
                          <SelectContent>
                            {tags.map(t => (
                              <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    )}

                    {newNodeConfig.action_type === 'change_tag' && (
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label>Remover Etiqueta (De)</Label>
                          <Select
                            value={newNodeConfig.action_config?.from_tag_id || ""}
                            onValueChange={(v) => setNewNodeConfig((prev: any) => ({ 
                              ...prev, 
                              action_config: { ...prev.action_config, from_tag_id: v } 
                            }))}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Selecione a etiqueta atual" />
                            </SelectTrigger>
                            <SelectContent>
                              {tags.map(t => (
                                <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label>Adicionar Etiqueta (Para)</Label>
                          <Select
                            value={newNodeConfig.action_config?.to_tag_id || ""}
                            onValueChange={(v) => setNewNodeConfig((prev: any) => ({ 
                              ...prev, 
                              action_config: { ...prev.action_config, to_tag_id: v } 
                            }))}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Selecione a nova etiqueta" />
                            </SelectTrigger>
                            <SelectContent>
                              {tags.map(t => (
                                <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    )}

                    {newNodeConfig.action_type === 'move_card' && (
                      <div className="space-y-2">
                        <Label>Mover para Coluna</Label>
                        <div className="flex gap-2">
                          <Select
                            value={selectedBoardId || ""}
                            onValueChange={setSelectedBoardId}
                          >
                            <SelectTrigger className="w-[120px]">
                              <SelectValue placeholder="Board" />
                            </SelectTrigger>
                            <SelectContent>
                              {boards.map(b => (
                                <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <Select
                            value={newNodeConfig.action_config?.target_column_id || ""}
                            onValueChange={(v) => setNewNodeConfig((prev: any) => ({ 
                              ...prev, 
                              action_config: { ...prev.action_config, target_column_id: v } 
                            }))}
                          >
                            <SelectTrigger className="flex-1">
                              <SelectValue placeholder="Selecione a coluna" />
                            </SelectTrigger>
                            <SelectContent>
                              {columns.map(c => (
                                <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    )}

                    {(newNodeConfig.action_type === 'send_message' || newNodeConfig.action_type === 'send_template') && (
                      <>
                        <div className="space-y-2">
                          <Label>Canal de Envio</Label>
                          <Select
                            value={newNodeConfig.action_config?.instance_id || ""}
                            onValueChange={(v) => setNewNodeConfig((prev: any) => ({ 
                              ...prev, 
                              action_config: { ...prev.action_config, instance_id: v } 
                            }))}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Selecione o canal" />
                            </SelectTrigger>
                            <SelectContent>
                              {instances.map(i => (
                                <SelectItem key={i.id || i.instanceName} value={i.id || i.instanceName}>
                                  {i.profileName || i.instanceName || i.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                        </Select>
                      </div>

                      {newNodeConfig.action_type === 'send_template' && (
                        <>
                          <div className="space-y-2">
                            <Label>Selecionar Modelo</Label>
                            <Select
                              value={newNodeConfig.action_config?.template_id || "none"}
                              onValueChange={(v) => setNewNodeConfig((prev: any) => ({ 
                                ...prev, 
                                action_config: { ...prev.action_config, template_id: v === "none" ? undefined : v, message: undefined } 
                              }))}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Selecione um modelo" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="none">Selecione...</SelectItem>
                                {templates.map(t => (
                                  <SelectItem key={t.id} value={t.id}>{t.name} {t.track_response ? '(Track)' : ''}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>

                          <div className="space-y-2">
                             <Label>Comportamento</Label>
                             <Select
                               value={newNodeConfig.action_config?.wait_for_response ? "wait" : "send_only"}
                               onValueChange={(v) => setNewNodeConfig((prev: any) => ({ 
                                 ...prev, 
                                 action_config: { ...prev.action_config, wait_for_response: v === "wait" } 
                               }))}
                             >
                               <SelectTrigger>
                                 <SelectValue />
                               </SelectTrigger>
                               <SelectContent>
                                 <SelectItem value="send_only">Apenas Enviar (Fim)</SelectItem>
                                 <SelectItem value="wait">Aguardar Resposta (Botões)</SelectItem>
                               </SelectContent>
                             </Select>
                          </div>
                        </>
                      )}

                      {newNodeConfig.action_type === 'send_message' && (
                        <div className="space-y-2">
                          <Label>Mensagem</Label>
                          <Textarea
                            placeholder="Digite a mensagem a ser enviada..."
                            value={newNodeConfig.action_config?.message || ""}
                            onChange={(e: any) => setNewNodeConfig((prev: any) => ({ 
                              ...prev, 
                              action_config: { ...prev.action_config, message: e.target.value, template_id: undefined } 
                            }))}
                            className="h-24"
                          />
                        </div>
                      )}
                    </>
                  )}

                  {newNodeConfig.action_type === 'send_notification' && (
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label>Tipo de Notificação</Label>
                        <Select
                          value={newNodeConfig.action_config?.notification_type || "whatsapp"}
                          onValueChange={(v) => setNewNodeConfig((prev: any) => ({ 
                            ...prev, 
                            action_config: { ...prev.action_config, notification_type: v } 
                          }))}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="whatsapp">WhatsApp / SMS</SelectItem>
                            <SelectItem value="web">Web / Navegador</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {newNodeConfig.action_config?.notification_type !== 'web' && (
                        <>
                           <div className="space-y-2">
                            <Label>Canal de Envio</Label>
                            <Select
                              value={newNodeConfig.action_config?.instance_id || ""}
                              onValueChange={(v) => setNewNodeConfig((prev: any) => ({ 
                                ...prev, 
                                action_config: { ...prev.action_config, instance_id: v } 
                              }))}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Selecione o canal" />
                              </SelectTrigger>
                              <SelectContent>
                                {instances.map((i: any) => (
                                  <SelectItem key={i.id || i.instanceName} value={i.id || i.instanceName}>
                                    {i.profileName || i.instanceName || i.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>

                          <div className="space-y-2">
                            <Label>Telefone de Destino</Label>
                            <Input
                              placeholder="Ex: {{phone}} ou 5511999999999"
                              value={newNodeConfig.action_config?.phone || ""}
                              onChange={(e) => setNewNodeConfig((prev: any) => ({ 
                                ...prev, 
                                action_config: { ...prev.action_config, phone: e.target.value } 
                              }))}
                            />
                            <p className="text-[10px] text-muted-foreground">Use {'{{phone}}'} para enviar para o contato atual.</p>
                          </div>
                        </>
                      )}

                      <div className="space-y-2">
                        <Label>Mensagem da Notificação</Label>
                        <Textarea
                          placeholder={newNodeConfig.action_config?.notification_type === 'web' ? "Ex: Cliente clicou no botão X" : "Ex: Olá {{name}}, sua ordem foi atualizada."}
                          value={newNodeConfig.action_config?.message || ""}
                          onChange={(e) => setNewNodeConfig((prev: any) => ({ 
                            ...prev, 
                            action_config: { ...prev.action_config, message: e.target.value } 
                          }))}
                          className="h-24"
                        />
                         <p className="text-[10px] text-muted-foreground">Variáveis disponíveis: {'{{name}}'}, {'{{phone}}'}.</p>
                      </div>
                    </div>
                  )}
                  </>
                )}
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setIsAddingNode(false)}>Cancelar</Button>
                <Button onClick={handleAddNode}>Adicionar ao Fluxo</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="flex-1 w-full bg-muted/10">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          selectionOnDrag
          selectionMode={SelectionMode.Partial}
          fitView
          attributionPosition="bottom-right"
        >
          <Background color="#999" gap={16} />
          <Controls />
        </ReactFlow>
      </div>
    </div>
  )
}
