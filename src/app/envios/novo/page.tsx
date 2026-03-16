"use client"

import * as React from "react"
import { ChevronDownIcon, Maximize2, Upload, FileSpreadsheet, Users, LayoutTemplate } from "lucide-react"
import { useRouter } from "next/navigation"
import { ptBR } from "date-fns/locale"
import { addSeconds, isAfter } from "date-fns"

import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertTitle, AlertDescription, AlertAction } from "@/components/ui/alert"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { kanbanService } from "@/features/kanban/services/kanban.service"
import { campaignService } from "@/features/campaigns/services/campaign.service"
import { contactService } from "@/features/contacts/services/contact.service"
import { templateService } from "@/features/templates/services/template.service"
import { cn } from "@/lib/utils"
import LoaderOne from "@/components/ui/loader-one"
import { toast } from "sonner"

export default function ConfigurarEnvioPage() {
  const router = useRouter()
  const [leads, setLeads] = React.useState<any[]>([])
  const [startDate, setStartDate] = React.useState<Date | undefined>(undefined)
  const [endDate, setEndDate] = React.useState<Date | undefined>(undefined)
  const [endEnabled, setEndEnabled] = React.useState<boolean>(false)
  const [campaignName, setCampaignName] = React.useState("")
  const [openStart, setOpenStart] = React.useState(false)
  const [openEnd, setOpenEnd] = React.useState(false)
  const [isLoading, setIsLoading] = React.useState(false)
  
  // Tag selection state
  const [tags, setTags] = React.useState<{id: string, name: string, color?: string}[]>([])
  const [selectedTagIds, setSelectedTagIds] = React.useState<string[]>([])
  const [kanbanBoards, setKanbanBoards] = React.useState<any[]>([])
  const [selectedKanbanBoardId, setSelectedKanbanBoardId] = React.useState<string>("")
  const [allContacts, setAllContacts] = React.useState<any[]>([])
  const [templates, setTemplates] = React.useState<any[]>([])
  const [selectedTemplate, setSelectedTemplate] = React.useState<any | null>(null)
  const [showTemplatePreview, setShowTemplatePreview] = React.useState(false)
  const [selectedTemplateContent, setSelectedTemplateContent] = React.useState<{ text: string; choices: string[]; footerText?: string; imageButton?: string } | null>(null)

  const BRAZIL_TZ = "America/Sao_Paulo"
  const formatBrazilDateTime = (d: Date | null) => {
    if (!d) return "-"
    return new Intl.DateTimeFormat("pt-BR", {
      timeZone: BRAZIL_TZ,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    }).format(d)
  }

  // Helper para hora atual formatada no Brasil
  const getCurrentTime = () => {
    const now = new Date()
    return now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false, timeZone: BRAZIL_TZ })
  }
  
  const getCurrentTimePlus2 = () => {
    const now = new Date()
    now.setMinutes(now.getMinutes() + 2)
    return now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false, timeZone: BRAZIL_TZ })
  }
  
  // Novos estados
  const [splitCount, setSplitCount] = React.useState("")
  const [messageIntervalMin, setMessageIntervalMin] = React.useState("")
  const [messageIntervalMax, setMessageIntervalMax] = React.useState("")
  const [messageIntervalRandom, setMessageIntervalRandom] = React.useState(true)
  const [groupIntervalMin, setGroupIntervalMin] = React.useState("")
  const [groupIntervalMax, setGroupIntervalMax] = React.useState("")
  const [groupIntervalRandom, setGroupIntervalRandom] = React.useState(false)
  const [message, setMessage] = React.useState("")
  const [isExpanded, setIsExpanded] = React.useState(false)
  const [connectedInstances, setConnectedInstances] = React.useState<{ id: string; name: string; key?: string; profileName?: string }[]>([])
  const [selectedInstanceNames, setSelectedInstanceNames] = React.useState<string[]>([])
  const [aiMerge, setAiMerge] = React.useState<boolean>(false)
  const [startTime, setStartTime] = React.useState(getCurrentTimePlus2())
  const [endTime, setEndTime] = React.useState(getCurrentTime())
  const [justReduced, setJustReduced] = React.useState(false)
  const isManualLoad = React.useRef(false)

  React.useEffect(() => {
    // Definir data inicial como hoje
    setStartDate(new Date())
  }, [])

  React.useEffect(() => {
    const loadInstances = async () => {
      try {
        const el = document.querySelector("span.text-base.font-semibold")
        const title = el ? String(el.textContent || "").trim() : ""
        const url = title ? `/api/instances?provider=uazapi&title=${encodeURIComponent(title)}` : `/api/instances?provider=uazapi`
        const res = await fetch(url, { cache: "no-store" })
        const json = await res.json()
        const list = Array.isArray(json.instances) ? json.instances : []
        const onlyConnected = list.filter((i: any) => String(i?.status || "").toLowerCase() === "connected")
        setConnectedInstances(onlyConnected)
        setSelectedInstanceNames(onlyConnected.map((i: any) => i.name).filter(Boolean))
      } catch {}
    }
    loadInstances()
  }, [])
  
  React.useEffect(() => {
    // Load Tags and Contacts
    const loadData = async () => {
        try {
            const [fetchedTags, fetchedContacts, fetchedTemplates, fetchedBoards] = await Promise.all([
                contactService.getTags(),
                contactService.getContacts(),
                templateService.getTemplates(),
                kanbanService.getBoards()
            ])
            
            setTags(fetchedTags)
            setAllContacts(fetchedContacts)
            setKanbanBoards(fetchedBoards)
            
            const activeTemplates = fetchedTemplates.filter((t: any) => t.status === 'active')
            setTemplates(activeTemplates)
        } catch (error) {
            console.error("Erro ao carregar dados:", error)
        }
    }
    loadData()

    try {
      const raw = localStorage.getItem("selectedLeads")
      if (raw) {
        const arr = JSON.parse(raw)
        if (Array.isArray(arr) && arr.length) {
          setLeads(arr)
          isManualLoad.current = true
        }
        const nm = localStorage.getItem("selectedCampaignName")
        if (nm) setCampaignName(nm)
        localStorage.removeItem("selectedLeads")
        localStorage.removeItem("selectedCampaignName")
      }
    } catch {}
  }, [])

  React.useEffect(() => {
    if (selectedTagIds.length > 0) {
        isManualLoad.current = false
        const filtered = allContacts.filter(c => {
          const contactTags = c.tags || []
          const hasNoTag = contactTags.length === 0
          
          if (selectedTagIds.includes("no-tag") && hasNoTag) return true
          
          if (contactTags.some((t: string) => selectedTagIds.includes(t))) return true
          
          return false
        })
        // Remove duplicates based on phone
        const uniqueMap = new Map()
        filtered.forEach(c => uniqueMap.set(c.phone, c))
        const unique = Array.from(uniqueMap.values())
        setLeads(unique.map(c => ({ name: c.name, phone: c.phone, original: c })))
    } else if (!isManualLoad.current) {
        setLeads([])
    }
  }, [selectedTagIds, allContacts])

  const handleImport = (importedLeads: any[]) => {
    isManualLoad.current = true
    setSelectedTagIds([])
    setLeads(importedLeads)
  }

  const handleSave = async () => {
    if (!campaignName || !startDate || leads.length === 0 || (endEnabled && !endDate)) {
      alert("Preencha todos os campos obrigatórios e selecione contatos.")
      return
    }

    setIsLoading(true)
    try {
        const toDateWithTime = (date: Date, time: string) => {
          const parts = String(time || "").split(":")
          const hh = Number(parts[0] || 0)
          const mm = Number(parts[1] || 0)
          const ss = Number(parts[2] || 0)
          const d = new Date(date)
          d.setHours(hh, mm, ss, 0)
          return d
        }
        const baseStart = toDateWithTime(startDate!, startTime)
        const endLimit = endEnabled && endDate ? toDateWithTime(endDate!, endTime) : null
        const now = new Date()
        if (baseStart.getTime() < now.getTime()) {
          alert(`Início do agendamento não pode ser anterior ao horário atual (Brasil): ${formatBrazilDateTime(now)}`)
          setIsLoading(false)
          return
        }
        if (endLimit && endLimit.getTime() < now.getTime()) {
          alert(`Fim do agendamento não pode ser anterior ao horário atual (Brasil): ${formatBrazilDateTime(now)}`)
          setIsLoading(false)
          return
        }
        const isMenuTemplate = !!selectedTemplate && selectedTemplate.type === "menu" && !!selectedTemplateContent && !!(selectedTemplateContent.choices && selectedTemplateContent.choices.length)
        const messageMinSec = Math.max(0, Number(messageIntervalMin) || 0)
        const messageMaxSec = Math.max(messageMinSec, Number(messageIntervalMax) || messageMinSec)
        const groupMinSec = Math.max(0, Number(groupIntervalMin) || 0)
        const groupMaxSec = Math.max(groupMinSec, Number(groupIntervalMax) || groupMinSec)
        const pickMessageInterval = () => messageIntervalRandom ? Math.floor(Math.random() * (messageMaxSec - messageMinSec + 1)) + messageMinSec : messageMinSec
        const pickGroupInterval = () => groupIntervalRandom ? Math.floor(Math.random() * (groupMaxSec - groupMinSec + 1)) + groupMinSec : groupMinSec
        const instancePool = selectedInstanceNames.length
          ? selectedInstanceNames
          : connectedInstances.map((i) => i.name).filter(Boolean)
        const effectiveSplitCount = instancePool.length ? instancePool.length : Math.max(1, Number(splitCount) || 1)
        const created = await campaignService.createCampaignWithLeads({
            name: campaignName,
            start_date: baseStart,
            end_date: endLimit ?? null,
            message_template: message,
            settings: {
                split_count: String(effectiveSplitCount),
                message_interval: String(messageMinSec),
                message_interval_min: String(messageMinSec),
                message_interval_max: String(messageMaxSec),
                message_interval_random: messageIntervalRandom,
                group_interval_min: String(groupMinSec),
                group_interval_max: String(groupMaxSec),
                group_interval_random: groupIntervalRandom,
                instances: instancePool,
                ai_merge: aiMerge,
                schedule_start: baseStart.toISOString(),
                schedule_end: endLimit ? endLimit.toISOString() : null,
                timezone: BRAZIL_TZ,
                message_type: isMenuTemplate ? "menu" : "text",
                menu_choices: isMenuTemplate ? (selectedTemplateContent?.choices || []) : [],
                menu_footer_text: isMenuTemplate ? (selectedTemplateContent?.footerText || null) : null,
                menu_image_button: isMenuTemplate ? (selectedTemplateContent?.imageButton || null) : null,
                kanban_board_id: selectedKanbanBoardId && selectedKanbanBoardId !== "none" ? selectedKanbanBoardId : undefined,
            }
        }, leads)

        const totalLeads = leads.length
        const leadsPerBlock = Math.max(1, Number(effectiveSplitCount) || 1)
        const blockCount = Math.ceil(totalLeads / leadsPerBlock)
        const blocks: any[] = []
        for (let i = 0; i < blockCount; i++) {
          const start = i * leadsPerBlock
          const end = start + leadsPerBlock
          blocks.push(leads.slice(start, end))
        }
        let variations: string[] = Array(blockCount).fill(message)
        if (aiMerge) {
          try {
            // Se tiver muitos blocos, pedimos até 50 variações para não estourar o limite da IA
            const requestCount = Math.min(blockCount, 50)
            console.log(`[AI Merge] Solicitando ${requestCount} variações para ${blockCount} blocos...`)
            
            const res = await fetch("/api/ai/variations", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ base: message, count: requestCount }),
            })
            const json = await res.json()
            console.log("[AI Merge] Resposta:", json)

            if (json.error) {
              toast.error(`Erro na IA: ${json.error}`)
            }

            if (Array.isArray(json.messages) && json.messages.length) {
              // Verifica se as mensagens são diferentes da original
              const diffCount = json.messages.filter((m: string) => m.trim() !== message.trim()).length
              console.log(`[AI Merge] Variações diferentes da original: ${diffCount}/${json.messages.length}`)
              
              if (diffCount === 0 && json.messages.length > 0) {
                 toast.warning("A IA retornou mensagens idênticas à original. Tente alterar o prompt ou a mensagem base.")
              } else if (diffCount < requestCount) {
                 // Apenas avisa, mas usa o que tem
                 console.warn("[AI Merge] Algumas variações são idênticas à original.")
              }
              
              variations = json.messages
              toast.success(`${json.messages.length} variações de mensagem geradas!`)
            } else {
              toast.error("A IA não retornou nenhuma variação válida.")
            }
          } catch (err: any) {
            console.error("Erro ao gerar variações IA:", err)
            toast.error(`Erro ao conectar com IA: ${err.message}`)
          }
        }
        let cursorSec = 0
        const groupStartOffsets: number[] = []
        const groupLeadOffsets: number[][] = []
        for (let i = 0; i < blocks.length; i++) {
          const group = blocks[i]
          const offsets: number[] = []
          let leadCursor = 0
          for (let k = 0; k < group.length; k++) {
            if (k === 0) {
              offsets.push(0)
            } else {
              leadCursor += pickMessageInterval()
              offsets.push(leadCursor)
            }
          }
          groupStartOffsets.push(cursorSec)
          groupLeadOffsets.push(offsets)
          const blockDuration = offsets.length ? offsets[offsets.length - 1] : 0
          cursorSec += blockDuration
          if (i < blocks.length - 1) {
            cursorSec += pickGroupInterval()
          }
        }
        const plan = {
          campaignId: created?.id,
          kanbanBoardId: selectedKanbanBoardId && selectedKanbanBoardId !== "none" ? selectedKanbanBoardId : undefined,
          startAt: baseStart,
          endAt: endLimit || undefined,
          intervalSec: messageMinSec,
          groupIntervalSec: groupMinSec,
          provider: "uazapi",
          blocks: blocks.map((group, i) => {
            const when = addSeconds(baseStart, groupStartOffsets[i] || 0)
            const leadOffsets = groupLeadOffsets[i] || []
            const lastLeadOffset = (groupStartOffsets[i] || 0) + (leadOffsets.length ? leadOffsets[leadOffsets.length - 1] : 0)
            const lastLeadAt = addSeconds(baseStart, lastLeadOffset)
            if (endLimit && (isAfter(when, endLimit) || isAfter(lastLeadAt, endLimit))) return null
            const instance = instancePool.length ? instancePool[i % instancePool.length] : null
            
            // Cicla entre as variações disponíveis
            const msgVariation = variations[i % variations.length] || message

            return {
              index: i + 1,
              scheduledAt: when.getTime(),
              leadDelaysSec: leadOffsets,
              leads: group.map((g: any, leadIndex: number) => {
                const digits = String(g.phone || "").replace(/\D/g, "")
                const leadInstance = instancePool.length ? instancePool[leadIndex % instancePool.length] : null
                return { name: g.name, phone: digits, original: g.original, instance: leadInstance }
              }),
              message: isMenuTemplate
                ? JSON.stringify({
                    type: "menu",
                    text: msgVariation,
                    choices: selectedTemplateContent?.choices || [],
                    footerText: selectedTemplateContent?.footerText || undefined,
                    imageButton: selectedTemplateContent?.imageButton || undefined
                  })
                : msgVariation,
              instance,
              endpoint: null,
            }
          }).filter(Boolean),
        }
        console.log("Plano de Envio", plan)
        try {
          const r = await fetch("/api/schedule/enqueue", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(plan),
          })
          const j = await r.json()
          console.log("Jobs enfileirados", j)
        } catch {}

        toast.success("Agendamento realizado com sucesso!")
        router.push('/envios')

    } catch (error: any) {
        console.error("Erro ao salvar:", error)
        toast.error(`Erro ao salvar: ${error.message || 'Erro desconhecido'}`)
    } finally {
        setIsLoading(false)
    }
  }



  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      {isLoading && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-background/60 backdrop-blur-sm">
          <div className="flex flex-col items-center gap-3">
            <LoaderOne />
            <span className="text-sm font-medium text-foreground">Agendando...</span>
          </div>
        </div>
      )}
      <h2 className="text-3xl font-bold tracking-tight">Configurações de Envio</h2>
      
      <div className="text-muted-foreground">
        Total de leads importados: <span className="font-medium text-foreground">{leads.length}</span>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div className="col-span-4 md:col-span-2 space-y-6">

          {/* Destinatários */}
          <div className="rounded-md border p-4">
            <h3 className="mb-4 text-lg font-medium">Destinatários</h3>
            <div className="flex flex-col gap-3">
                <Label>Selecionar Etiquetas</Label>
                
                <div className="flex flex-wrap gap-2 mb-2">
                    <Popover>
                        <PopoverTrigger asChild>
                            <Button variant="outline" className="justify-between w-full md:w-[300px]">
                                {selectedTagIds.length > 0 
                                    ? `${selectedTagIds.length} selecionada(s)` 
                                    : "Selecione etiquetas..."}
                                <ChevronDownIcon className="h-4 w-4 opacity-50 ml-2" />
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-[300px] p-0" align="start">
                            <div className="p-2 max-h-[300px] overflow-y-auto space-y-1">
                                <div className="flex items-center space-x-2 p-2 hover:bg-accent rounded cursor-pointer"
                                    onClick={() => {
                                        if (selectedTagIds.includes("no-tag")) {
                                            setSelectedTagIds(prev => prev.filter(id => id !== "no-tag"))
                                        } else {
                                            setSelectedTagIds(prev => [...prev, "no-tag"])
                                        }
                                    }}
                                >
                                    <Checkbox 
                                        checked={selectedTagIds.includes("no-tag")}
                                        onCheckedChange={(checked) => {
                                            if (checked) {
                                                setSelectedTagIds(prev => [...prev, "no-tag"])
                                            } else {
                                                setSelectedTagIds(prev => prev.filter(id => id !== "no-tag"))
                                            }
                                        }}
                                    />
                                    <div className="flex items-center gap-2">
                                        <div className="w-3 h-3 rounded-full border border-dashed border-foreground/50" />
                                        <span className="text-sm">Sem etiqueta</span>
                                    </div>
                                </div>
                                
                                {tags.map(tag => (
                                    <div key={tag.id} className="flex items-center space-x-2 p-2 hover:bg-accent rounded cursor-pointer"
                                        onClick={() => {
                                            if (selectedTagIds.includes(tag.id)) {
                                                setSelectedTagIds(prev => prev.filter(id => id !== tag.id))
                                            } else {
                                                setSelectedTagIds(prev => [...prev, tag.id])
                                            }
                                        }}
                                    >
                                        <Checkbox 
                                            checked={selectedTagIds.includes(tag.id)}
                                            onCheckedChange={(checked) => {
                                                if (checked) {
                                                    setSelectedTagIds(prev => [...prev, tag.id])
                                                } else {
                                                    setSelectedTagIds(prev => prev.filter(id => id !== tag.id))
                                                }
                                            }}
                                        />
                                        <div className="flex items-center gap-2">
                                            <div className="w-3 h-3 rounded-full" style={{backgroundColor: tag.color || '#999'}} />
                                            <span className="text-sm">{tag.name}</span>
                                        </div>
                                    </div>
                                ))}
                                {tags.length === 0 && <div className="text-sm text-muted-foreground p-2">Nenhuma etiqueta encontrada</div>}
                            </div>
                        </PopoverContent>
                    </Popover>
                    
                    <Button variant="secondary" onClick={() => setSelectedTagIds([])} disabled={selectedTagIds.length === 0}>
                        Limpar seleção
                    </Button>
                </div>

                <div className="space-y-2 mt-4">
                    <Label>Quadro Kanban (Opcional)</Label>
                    <p className="text-xs text-muted-foreground">
                        Se selecionado, será criado um card para cada contato enviado.
                    </p>
                    <Select value={selectedKanbanBoardId} onValueChange={setSelectedKanbanBoardId}>
                        <SelectTrigger>
                            <SelectValue placeholder="Selecione um quadro..." />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="none">Nenhum</SelectItem>
                            {kanbanBoards.map(board => (
                                <SelectItem key={board.id} value={board.id}>{board.name}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                <div className="text-sm text-muted-foreground mt-2">
                    {leads.length} contatos selecionados para envio.
                </div>
            </div>
          </div>

          {/* Nome da Campanha */}
          <div className="rounded-md border p-4">
            <h3 className="mb-4 text-lg font-medium">Nome da Campanha</h3>
            <div className="flex flex-col gap-3">
                <Label htmlFor="campaign-name">Nome de identificação</Label>
                <Input 
                    id="campaign-name" 
                    placeholder="Ex: Campanha de Ofertas - Janeiro" 
                    value={campaignName}
                    onChange={(e) => setCampaignName(e.target.value)}
                />
            </div>
          </div>
          
          {/* Início do Agendamento */}
          <div className="rounded-md border p-4">
             <h3 className="mb-4 text-lg font-medium">Início do Agendamento</h3>
             <div className="flex gap-4"> 
              <div className="flex flex-col gap-3"> 
                <Label htmlFor="start-date-picker" className="px-1"> 
                  Data 
                </Label> 
                <Popover open={openStart} onOpenChange={setOpenStart}> 
                  <PopoverTrigger asChild> 
                    <Button 
                      variant="outline" 
                      id="start-date-picker" 
                      className="w-[240px] justify-between font-normal" 
                    > 
                      {startDate ? startDate.toLocaleDateString("pt-BR") : "Selecione a data"} 
                      <ChevronDownIcon className="h-4 w-4 opacity-50" /> 
                    </Button> 
                  </PopoverTrigger> 
                  <PopoverContent className="w-auto overflow-hidden p-0" align="start"> 
                    <Calendar 
                      mode="single" 
                      selected={startDate} 
                      onSelect={(date) => { 
                        setStartDate(date) 
                        setOpenStart(false) 
                      }}
                      disabled={(date) => {
                        const today = new Date()
                        today.setHours(0, 0, 0, 0)
                        return date < today
                      }}
                      locale={ptBR}
                    /> 
                  </PopoverContent> 
                </Popover> 
              </div> 
              <div className="flex flex-col gap-3"> 
                <Label htmlFor="start-time-picker" className="px-1"> 
                  Hora 
                </Label> 
                <Input 
                  type="text" 
                  id="start-time-picker" 
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  placeholder="HH:MM:SS"
                  className="bg-background appearance-none w-[150px]" 
                /> 
              </div> 
            </div> 

            <div className="mt-4">
              <div className="flex items-center gap-2 mb-2">
                <Checkbox
                  id="end-enabled"
                  checked={endEnabled}
                  onCheckedChange={(checked) => {
                    const val = !!checked
                    setEndEnabled(val)
                    if (!val) {
                      setOpenEnd(false)
                    } else {
                      setEndDate(new Date())
                      setEndTime(getCurrentTime())
                    }
                  }}
                />
                <Label htmlFor="end-enabled" className="text-sm font-normal text-muted-foreground">Ativar fim do agendamento</Label>
              </div>
              
              {endEnabled && (
                  <div className="flex gap-4 animate-in fade-in slide-in-from-top-2 duration-300 mt-2"> 
                    <div className="flex flex-col gap-3"> 
                      <Label htmlFor="end-date-picker" className="px-1"> 
                        Data Final
                      </Label> 
                      <Popover open={openEnd} onOpenChange={setOpenEnd}> 
                        <PopoverTrigger asChild> 
                          <Button 
                            variant="outline" 
                            id="end-date-picker" 
                            className="w-[240px] justify-between font-normal" 
                          > 
                            {endDate ? endDate.toLocaleDateString("pt-BR") : "Selecione a data"} 
                            <ChevronDownIcon className="h-4 w-4 opacity-50" /> 
                          </Button> 
                        </PopoverTrigger> 
                        <PopoverContent className="w-auto overflow-hidden p-0" align="start"> 
                          <Calendar 
                            mode="single" 
                            selected={endDate} 
                            onSelect={(date) => { 
                              setEndDate(date) 
                              setOpenEnd(false) 
                            }}
                            disabled={(date) => {
                              const today = new Date()
                              today.setHours(0, 0, 0, 0)
                              return date < today
                            }}
                            locale={ptBR}
                          /> 
                        </PopoverContent> 
                      </Popover> 
                    </div> 
                    <div className="flex flex-col gap-3"> 
                      <Label htmlFor="end-time-picker" className="px-1"> 
                        Hora Final
                      </Label> 
                      <Input 
                        type="text" 
                        id="end-time-picker" 
                        value={endTime}
                        onChange={(e) => setEndTime(e.target.value)}
                        placeholder="HH:MM:SS"
                        className="bg-background appearance-none w-[150px]" 
                      /> 
                    </div> 
                  </div> 
              )}
            </div>
          </div>

          {(() => {
            const toDateWithTimeLocal = (date: Date, time: string) => {
              const parts = String(time || "").split(":")
              const hh = Number(parts[0] || 0)
              const mm = Number(parts[1] || 0)
              const ss = Number(parts[2] || 0)
              const d = new Date(date)
              d.setHours(hh, mm, ss, 0)
              return d
            }
            const leadsCount = leads.length
            const instanceCount = selectedInstanceNames.length || connectedInstances.length
            const leadsPerBlockN = Math.max(1, instanceCount || Number(splitCount) || 1)
            const intervalMinN = Math.max(0, Number(messageIntervalMin) || 0)
            const intervalMaxN = Math.max(intervalMinN, Number(messageIntervalMax) || intervalMinN)
            const groupMinN = Math.max(0, Number(groupIntervalMin) || 0)
            const groupMaxN = Math.max(groupMinN, Number(groupIntervalMax) || groupMinN)
            const intervalN = messageIntervalRandom ? intervalMaxN : intervalMinN
            const groupIntervalN = groupIntervalRandom ? groupMaxN : groupMinN
            const startAt = startDate ? toDateWithTimeLocal(startDate, startTime) : null
            const endAt = endEnabled && endDate ? toDateWithTimeLocal(endDate, endTime) : null
            const now = new Date()
            const startInvalid = !!startAt && startAt.getTime() < now.getTime()
            const endInvalid = !!endAt && endAt.getTime() < now.getTime()
            const windowSec = startAt && endAt ? Math.max(0, Math.floor((endAt.getTime() - startAt.getTime()) / 1000)) : null
            const countAllowedLeads = () => {
              if (windowSec == null) return null
              let remaining = leadsCount
              let allowed = 0
              let cursor = 0
              while (remaining > 0) {
                const blockSize = Math.min(leadsPerBlockN, remaining)
                for (let i = 0; i < blockSize; i++) {
                  const sendAt = cursor + i * intervalN
                  if (sendAt > windowSec) return allowed
                  allowed++
                }
                remaining -= blockSize
                const blockDuration = Math.max(0, blockSize - 1) * intervalN
                cursor += blockDuration
                if (remaining > 0) cursor += groupIntervalN
              }
              return allowed
            }
            const allowedLeads = countAllowedLeads()
            const needsReduction = endEnabled && !!startAt && !!endAt && allowedLeads != null && allowedLeads < leadsCount
            return (
              <>
                {startInvalid && (
                  <Alert variant="destructive" className="relative">
                    <AlertTitle>Início inválido</AlertTitle>
                    <AlertDescription>
                      Início do agendamento não pode ser anterior ao horário atual (Brasil): {formatBrazilDateTime(now)}
                    </AlertDescription>
                  </Alert>
                )}
                {endInvalid && (
                  <Alert variant="destructive" className="relative">
                    <AlertTitle>Fim inválido</AlertTitle>
                    <AlertDescription>
                      Fim do agendamento não pode ser anterior ao horário atual (Brasil): {formatBrazilDateTime(now)}
                    </AlertDescription>
                  </Alert>
                )}
                {needsReduction && (
                  <Alert variant="destructive" className="relative">
                    <AlertTitle>Leads maior que tempo</AlertTitle>
                    <AlertDescription>
                      A janela de agendamento não comporta todos os leads. Reduzir para {allowedLeads} leads?
                    </AlertDescription>
                    <AlertAction className="flex gap-2">
                      <Button size="sm" variant="destructive" onClick={() => { setLeads((prev) => prev.slice(0, allowedLeads || 0)); setJustReduced(true) }}>
                        Sim
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => setJustReduced(false)}>
                        Não
                      </Button>
                    </AlertAction>
                  </Alert>
                )}
              </>
            )
          })()}

          {/* Configurações de Envio */}
          <div className="rounded-md border p-4 space-y-6">
            <h3 className="text-lg font-medium">Parâmetros de Envio</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-3">
                <Label htmlFor="split-count">Divisão dos grupo de de contatos</Label>
                <Input 
                  id="split-count" 
                  type="number" 
                  placeholder="Ex: 50" 
                  value={splitCount}
                  onChange={(e) => setSplitCount(e.target.value)}
                />
              </div>
              <div className="space-y-3">
                <Label htmlFor="message-interval-min">Tempo entre mensagens (seg)</Label>
                <div className="grid grid-cols-2 gap-2">
                  <Input 
                    id="message-interval-min" 
                    type="number" 
                    placeholder="Min: 30" 
                    value={messageIntervalMin}
                    onChange={(e) => setMessageIntervalMin(e.target.value)}
                  />
                  <Input 
                    id="message-interval-max" 
                    type="number" 
                    placeholder="Max: 60" 
                    value={messageIntervalMax}
                    onChange={(e) => setMessageIntervalMax(e.target.value)}
                    disabled={!messageIntervalRandom}
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="message-interval-random"
                    checked={messageIntervalRandom}
                    onCheckedChange={(checked) => setMessageIntervalRandom(!!checked)}
                  />
                  <Label htmlFor="message-interval-random" className="text-sm font-normal text-muted-foreground">
                    Ativar tempo aleatório entre mensagens
                  </Label>
                </div>
              </div>
              <div className="space-y-3">
                <Label htmlFor="group-interval-min">Tempo entre grupos (seg)</Label>
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    id="group-interval-min"
                    type="number"
                    placeholder="Min: 180"
                    value={groupIntervalMin}
                    onChange={(e) => setGroupIntervalMin(e.target.value)}
                  />
                  <Input
                    id="group-interval-max"
                    type="number"
                    placeholder="Max: 600"
                    value={groupIntervalMax}
                    onChange={(e) => setGroupIntervalMax(e.target.value)}
                    disabled={!groupIntervalRandom}
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="group-interval-random"
                    checked={groupIntervalRandom}
                    onCheckedChange={(checked) => setGroupIntervalRandom(!!checked)}
                  />
                  <Label htmlFor="group-interval-random" className="text-sm font-normal text-muted-foreground">
                    Ativar tempo aleatório entre grupos
                  </Label>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>Canais conectados</Label>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm" className="h-8 px-2 text-xs">
                      Selecionar ({selectedInstanceNames.length})
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-64">
                    <DropdownMenuLabel>Conectados (open)</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    {connectedInstances.length === 0 ? (
                      <DropdownMenuLabel className="text-muted-foreground">Nenhum canal</DropdownMenuLabel>
                    ) : (
                      connectedInstances.map((inst) => (
                    <DropdownMenuCheckboxItem
                          key={inst.name}
                          checked={selectedInstanceNames.includes(inst.name)}
                          onCheckedChange={(checked) => {
                            setSelectedInstanceNames((prev) =>
                              checked ? [...prev, inst.name] : prev.filter((nm) => nm !== inst.name)
                            )
                          }}
                        >
                          {inst.profileName || inst.name}
                        </DropdownMenuCheckboxItem>
                      ))
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              <div className="flex flex-wrap gap-2">
                {selectedInstanceNames
                  .map((nm) => connectedInstances.find((i) => i.name === nm))
                  .filter(Boolean)
                  .map((inst) => (
                    <Badge key={inst!.name} variant="secondary">
                      {inst!.profileName || inst!.name}
                    </Badge>
                  ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="message">Mensagem</Label>
                <div className="flex items-center gap-2">
                  {selectedTemplate && (
                    <Badge variant="secondary" className="h-8 px-2 text-xs">
                      Modelo: {selectedTemplate.name}
                    </Badge>
                  )}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="sm" className="h-8 px-2 text-xs">
                        <LayoutTemplate className="mr-2 h-3 w-3" />
                        Usar modelo
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Selecione um modelo</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      {templates.length === 0 ? (
                        <div className="p-2 text-xs text-muted-foreground text-center">Nenhum modelo</div>
                      ) : (
                        templates.map(t => (
                          <DropdownMenuItem
                            key={t.id}
                            onClick={() => {
                              setSelectedTemplate(t)
                              try {
                                if (t.type === "menu") {
                                  const parsed = JSON.parse(t.content || "{}")
                                  const text = String(parsed.text || "")
                                  const choices = Array.isArray(parsed.choices) ? parsed.choices.map((c: any) => String(c)) : []
                                  const footerText = parsed.footerText ? String(parsed.footerText) : undefined
                                  const imageButton = parsed.imageButton ? String(parsed.imageButton) : undefined
                                  setSelectedTemplateContent({ text, choices, footerText, imageButton })
                                  setMessage(text)
                                  setShowTemplatePreview(true)
                                } else {
                                  setMessage(t.content || "")
                                  setSelectedTemplateContent(null)
                                  setShowTemplatePreview(false)
                                }
                              } catch {
                                setMessage(t.content || "")
                                setSelectedTemplateContent(null)
                                setShowTemplatePreview(false)
                              }
                              setIsExpanded(false)
                            }}
                          >
                            {t.name}
                          </DropdownMenuItem>
                        ))
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                  {selectedTemplate && (
                    <>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 px-2 text-xs"
                        onClick={() => setShowTemplatePreview((v) => !v)}
                      >
                        {showTemplatePreview ? "Ocultar prévia" : "Prévia"}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 px-2 text-xs"
                        onClick={() => {
                          setSelectedTemplate(null)
                          setShowTemplatePreview(false)
                          setSelectedTemplateContent(null)
                        }}
                      >
                        Remover modelo
                      </Button>
                    </>
                  )}
                  <Dialog open={isExpanded} onOpenChange={setIsExpanded}>
                    <DialogTrigger asChild>
                      <Button variant="ghost" size="sm" className="h-8 px-2 text-xs">
                        <Maximize2 className="mr-2 h-3 w-3" />
                        Expandir
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[600px] h-[80vh] flex flex-col">
                      <DialogHeader>
                        <DialogTitle>Editor de Mensagem</DialogTitle>
                      </DialogHeader>
                      <div className="flex-1 py-4">
                        <Textarea 
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          disabled={!!selectedTemplate}
                          className="h-full resize-none font-mono text-sm"
                          placeholder="Digite sua mensagem aqui..."
                        />
                      </div>
                      <div className="flex justify-end">
                        <Button onClick={() => setIsExpanded(false)}>Concluir</Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </div>
              {!selectedTemplate && (
                <Textarea 
                  id="message" 
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Olá {nome}, tudo bem?" 
                  className="h-[100px] font-mono text-sm"
                />
              )}
              {selectedTemplate && showTemplatePreview && (
                <div className="mt-2">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm">Prévia do modelo</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="p-2 text-sm whitespace-pre-wrap break-words bg-muted rounded max-h-[60px] overflow-hidden">
                        {message || ""}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}
              <p className="text-xs text-muted-foreground">
                Dica: Use {"{nome}"} para personalizar com o nome do contato.
              </p>
              <div className="flex items-center gap-2 pt-1">
                <Checkbox 
                  id="ai-merge"
                  checked={aiMerge}
                  onCheckedChange={(checked) => setAiMerge(!!checked)}
                />
                <Label htmlFor="ai-merge">Mesclar mensagem com IA</Label>
              </div>
            </div>
          </div>

          {(() => {
            const toDateWithTimeLocal = (date: Date, time: string) => {
              const parts = String(time || "").split(":")
              const hh = Number(parts[0] || 0)
              const mm = Number(parts[1] || 0)
              const ss = Number(parts[2] || 0)
              const d = new Date(date)
              d.setHours(hh, mm, ss, 0)
              return d
            }
            const leadsCount = leads.length
            const instanceCount = selectedInstanceNames.length || connectedInstances.length
            const leadsPerBlockN = Math.max(1, instanceCount || Number(splitCount) || 1)
            const intervalMinN = Math.max(0, Number(messageIntervalMin) || 0)
            const intervalMaxN = Math.max(intervalMinN, Number(messageIntervalMax) || intervalMinN)
            const groupMinN = Math.max(0, Number(groupIntervalMin) || 0)
            const groupMaxN = Math.max(groupMinN, Number(groupIntervalMax) || groupMinN)
            const intervalN = messageIntervalRandom ? Math.round((intervalMinN + intervalMaxN) / 2) : intervalMinN
            const groupIntervalN = groupIntervalRandom ? Math.round((groupMinN + groupMaxN) / 2) : groupMinN
            const intervalLabel = messageIntervalRandom ? `${intervalMinN}-${intervalMaxN}` : `${intervalMinN}`
            const groupLabel = groupIntervalRandom ? `${groupMinN}-${groupMaxN}` : `${groupMinN}`
            const durationSec = (() => {
              if (leadsCount <= 0) return 0
              let remaining = leadsCount
              let cursor = 0
              while (remaining > 0) {
                const blockSize = Math.min(leadsPerBlockN, remaining)
                cursor += Math.max(0, blockSize - 1) * intervalN
                remaining -= blockSize
                if (remaining > 0) cursor += groupIntervalN
              }
              return cursor
            })()
            
            const startAt = startDate ? toDateWithTimeLocal(startDate, startTime) : null
            const lastDeliveryAt = startAt ? new Date(startAt.getTime() + durationSec * 1000) : null
            const formatDuration = (secTotal: number) => {
              const s = Math.max(0, Math.floor(secTotal))
              const h = Math.floor(s / 3600)
              const m = Math.floor((s % 3600) / 60)
              const r = s % 60
              if (h > 0 && m > 0) return `${h} hora${h > 1 ? "s" : ""} e ${m} minuto${m > 1 ? "s" : ""}`
              if (h > 0) return `${h} hora${h > 1 ? "s" : ""}`
              if (m > 0) return `${m} minuto${m > 1 ? "s" : ""}`
              return `${r} segundo${r > 1 ? "s" : ""}`
            }
            return (
              <Card>
                <CardHeader>
                  <CardTitle>Estimativa de Envio</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="text-sm">Divisão: {leadsPerBlockN} • Intervalo mensagens: {intervalLabel} seg • Pausa grupos: {groupLabel} seg</div>
                  <div className="font-medium">Duração total: {formatDuration(durationSec)}</div>
                  <div className="text-sm text-muted-foreground">
                    O envio terminará em: <span className="font-semibold text-foreground">{formatBrazilDateTime(lastDeliveryAt)}</span>
                  </div>
                </CardContent>
              </Card>
            )
          })()}

          <div className="flex justify-end gap-4 pt-4">
              <Button variant="outline" onClick={() => router.back()}>Cancelar</Button>
              <Button onClick={handleSave} disabled={isLoading}>
                {isLoading ? "Salvando..." : "Confirmar Agendamento"}
              </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
