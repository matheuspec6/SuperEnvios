 "use client"
 
 import * as React from "react"
 import styled from "@emotion/styled"
 import { DragDropContext, Droppable, Draggable, DropResult, DragStart } from "@hello-pangea/dnd"
 import { useSearchParams } from "next/navigation"
 import { MoreHorizontal, Plus, Trash2, User, Paperclip, Mic, ChevronLeft, ChevronRight, MessageCircle, Check } from "lucide-react"
 import { Button } from "@/components/ui/button"
 import { Label } from "@/components/ui/label"
 import { Input } from "@/components/ui/input"
 import { Textarea } from "@/components/ui/textarea"
 import { format, parseISO, startOfWeek, addDays, differenceInMinutes } from "date-fns"
import { ptBR } from "date-fns/locale"
 import {
   Select,
   SelectContent,
   SelectItem,
   SelectTrigger,
   SelectValue,
 } from "@/components/ui/select"
 import { Badge } from "@/components/ui/badge"
 import {
   Table,
   TableBody,
   TableCell,
   TableHead,
   TableHeader,
   TableRow,
 } from "@/components/ui/table"
 import {
   DropdownMenu,
   DropdownMenuContent,
   DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
 import {
   ContextMenu,
   ContextMenuContent,
   ContextMenuGroup,
   ContextMenuItem,
   ContextMenuRadioGroup,
   ContextMenuRadioItem,
   ContextMenuSeparator,
   ContextMenuSub,
   ContextMenuSubContent,
   ContextMenuSubTrigger,
   ContextMenuTrigger,
 } from "@/components/ui/context-menu"
 import {
   Sheet,
   SheetClose,
   SheetContent,
   SheetFooter,
   SheetHeader,
   SheetTitle,
 } from "@/components/ui/sheet"
 import {
   Dialog,
   DialogContent,
   DialogHeader,
   DialogTitle,
   DialogFooter,
   DialogClose,
 } from "@/components/ui/dialog"
 import { toast } from "sonner"
 import { contactService, type Contact, type Tag } from "@/features/contacts/services/contact.service"
 import {
   kanbanService,
   type KanbanBoard,
   type KanbanColumn,
   type KanbanCard,
 } from "@/features/kanban/services/kanban.service"
  import { supabase } from "@/lib/supabase"
 
 const grid = 8
 
 const Content = styled.div`
   display: flex;
   flex-direction: column;
   gap: ${grid / 2}px;
   flex: 1;
 `
 
 const CardTitle = styled.div`
   font-size: 14px;
   font-weight: 600;
   color: hsl(var(--foreground));
   line-height: 1.2;
 `
 
 const CardContactText = styled.span`
   overflow: hidden;
   text-overflow: ellipsis;
   white-space: nowrap;
   color: hsl(var(--muted-foreground));
   font-size: 12px;
 `
 
 const BoardContainer = styled.div`
   display: inline-flex;
   gap: ${grid * 2}px;
   overflow-x: auto;
   padding-bottom: ${grid}px;
   min-height: 100%;
 `
 
 const Column = styled.div`
   min-width: 280px;
   width: 280px;
   display: flex;
   flex-direction: column;
   background-color: hsl(var(--muted));
   border-radius: 12px;
  border: 1px solid hsl(var(--border));
   padding: ${grid}px;
   min-height: calc(100vh - 120px);
   height: calc(100vh - 120px);
   max-height: calc(100vh - 120px);
   box-shadow: none;
 `
 
const AccentBar = styled.div`
  height: 8px;
  border-radius: 9999px;
  margin: -${grid}px -${grid}px ${grid}px;
  box-shadow: inset 0 -1px 0 rgba(255,255,255,0.6);
`

 const ColumnHeader = styled.div`
   color: #172b4d;
   font-weight: 600;
   font-size: 14px;
   padding: ${grid}px ${grid / 2}px;
   margin-bottom: ${grid}px;
   display: flex;
   align-items: center;
   justify-content: space-between;
   gap: ${grid}px;
  user-select: none;
  -webkit-user-select: none;
  -moz-user-select: none;
  -ms-user-select: none;
 `
 
 const List = styled.div`
   flex-grow: 1;
   min-height: 0;
   overflow-y: auto;
   min-height: 100px;
   display: flex;
   flex-direction: column;
   gap: ${grid}px;
   padding: ${grid / 2}px;
 `
 
 const Item = styled.div<{ $selected?: boolean }>`
   display: flex;
   flex-direction: column;
   gap: ${grid}px;
   align-items: stretch;
   padding: 12px;
   background: hsl(var(--card));
   border-radius: 8px;
   border: 1px solid transparent;
   box-shadow: 0 1px 3px rgba(0,0,0,0.1);
   cursor: grab;
   transition: all 0.2s ease;
  user-select: none;
  -webkit-user-select: none;
  -moz-user-select: none;
  -ms-user-select: none;
   
   &:hover {
     box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
     transform: translateY(-2px);
   }
   
   ${({ $selected }) =>
     $selected &&
     `
       background: hsl(var(--primary) / 0.05);
       border-color: hsl(var(--primary));
       box-shadow: 0 0 0 1px hsl(var(--primary));
     `}
 `
 
function seededGradient(key: string) {
  let hash = 0
  for (let i = 0; i < key.length; i++) {
    hash = (hash << 5) - hash + key.charCodeAt(i)
    hash |= 0
  }
  const hue = Math.abs(hash) % 360
  const hue2 = (hue + 25) % 360
  const start = `hsl(${hue} 85% 60%)`
  const end = `hsl(${hue2} 85% 82%)`
  return `linear-gradient(90deg, ${start}, ${end})`
}
 
 export default function Page() {
   const [enabled, setEnabled] = React.useState(false)
   const [boards, setBoards] = React.useState<KanbanBoard[]>([])
   const [selectedBoardId, setSelectedBoardId] = React.useState<string | null>(null)
   const [columns, setColumns] = React.useState<KanbanColumn[]>([])
   const [cardsByColumn, setCardsByColumn] = React.useState<Record<string, KanbanCard[]>>({})
   const [boardName, setBoardName] = React.useState("")
   const [columnName, setColumnName] = React.useState("")
   const [cardInputs, setCardInputs] = React.useState<Record<string, string>>({})
   const [isLoading, setIsLoading] = React.useState(false)
   const [selectedCardIds, setSelectedCardIds] = React.useState<Set<string>>(new Set())
   const lastSelectedRef = React.useRef<{ cardId: string; columnId: string } | null>(null)
   const [contacts, setContacts] = React.useState<Contact[]>([])
   const [tags, setTags] = React.useState<Tag[]>([])
   const [columnTags, setColumnTags] = React.useState<Record<string, Tag | null>>({})
   const [editingCard, setEditingCard] = React.useState<{
     id: string
     columnId: string
   } | null>(null)
  const [detailsCard, setDetailsCard] = React.useState<{
    id: string
    columnId: string
  } | null>(null)
  const [moving, setMoving] = React.useState(false)
   const [editTitle, setEditTitle] = React.useState("")
   const [editContactId, setEditContactId] = React.useState("")
   const [tagDialogColumnId, setTagDialogColumnId] = React.useState<string | null>(null)
   const [selectedTagIdForDialog, setSelectedTagIdForDialog] = React.useState<string>("")
   
   const [newBoardDialogOpen, setNewBoardDialogOpen] = React.useState(false)
   const [newBoardName, setNewBoardName] = React.useState("")
   const [newBoardColumns, setNewBoardColumns] = React.useState<string[]>(["Novo", "Em andamento", "Concluído"])
   const [renameDialogOpen, setRenameDialogOpen] = React.useState(false)
   const [renameColumns, setRenameColumns] = React.useState<Array<{ id: string; name: string }>>([])
   const [renameSaving, setRenameSaving] = React.useState(false)
   const [editPriority, setEditPriority] = React.useState<string | null>(null)
  const [lostDialogOpen, setLostDialogOpen] = React.useState(false)
  const [lostStageId, setLostStageId] = React.useState<string | null>(null)
  const [lostReason, setLostReason] = React.useState("")
  const [lostSaving, setLostSaving] = React.useState(false)
  const [detailsAction, setDetailsAction] = React.useState<"activity" | "chatwoot">("activity")
  const [activityNote, setActivityNote] = React.useState("")
  const [activityFiles, setActivityFiles] = React.useState<File[]>([])
  const [chatwootInbox, setChatwootInbox] = React.useState("Geral")
  const [chatwootInboxes, setChatwootInboxes] = React.useState<string[]>([])
  const [chatwootMessage, setChatwootMessage] = React.useState("")
  const [chatwootSendMode, setChatwootSendMode] = React.useState<"now" | "schedule">("now")
  const [chatwootScheduleAt, setChatwootScheduleAt] = React.useState("")
  const [columnConfig, setColumnConfig] = React.useState<Record<string, "won" | "lost" | "free">>({})

  // Load column config
  React.useEffect(() => {
    if (!selectedBoardId) return
    ;(async () => {
      try {
        const { data } = await supabase
          .from("app_settings")
          .select("value")
          .eq("key", `kanban_column_config_${selectedBoardId}`)
          .maybeSingle()
        const raw = (data as any)?.value
        const parsed = raw ? JSON.parse(String(raw)) : {}
        setColumnConfig(parsed)
      } catch {}
    })()
  }, [selectedBoardId])

  async function updateColumnConfig(colId: string, type: "won" | "lost" | "free") {
    if (!selectedBoardId) return
    const next = { ...columnConfig }
    
    // Ensure unique "won" and "lost" columns if needed? 
    // Usually one won/lost column per board is standard but maybe multiple?
    // The user said "o configurado", singular. So likely unique.
    if (type === "won" || type === "lost") {
        // Remove this type from other columns
        Object.keys(next).forEach(k => {
            if (next[k] === type) delete next[k]
        })
    }
    
    if (type === "free") {
        delete next[colId]
    } else {
        next[colId] = type
    }

    setColumnConfig(next)
    
    try {
        await supabase.from("app_settings").upsert({
            key: `kanban_column_config_${selectedBoardId}`,
            value: JSON.stringify(next)
        })
        toast.success(`Coluna definida como ${type === "won" ? "Ganho" : type === "lost" ? "Perda" : "Livre"}`)
    } catch(e) {
        toast.error("Erro ao salvar configuração")
    }
  }
  const [detailsHistory, setDetailsHistory] = React.useState<
    Array<{ type: "activity" | "chatwoot"; status: string; message: string; at: string }>
  >([])
  const [calendarEvents, setCalendarEvents] = React.useState<
    Array<{ id: string; title: string; start: string; end: string; inbox: string; cardId: string; contact?: string }>
  >([])
  const [calendarDate, setCalendarDate] = React.useState(new Date())

  // --- Inbox Loading ---
  React.useEffect(() => {
    async function loadInboxes() {
      // Find current board name
      const currentBoard = boards.find(b => b.id === selectedBoardId)
      const boardName = (currentBoard?.name || "").trim().toLowerCase()
      
      try {
        const url = `/api/instances?provider=uazapi`
        const res = await fetch(url, { cache: "no-store" })
        const json = await res.json()
        const list = Array.isArray(json.instances) ? json.instances : []
        const connected = list.filter((i: any) => String(i?.status || "").toLowerCase() === "connected")
        
        // Filter by adminField01 if matches board name, else fallback to all
        const boardSpecific = connected.filter((i: any) => {
            const af = String(i.adminField01 || "").trim().toLowerCase()
            return af === boardName
        })
        const final = boardSpecific.length > 0 ? boardSpecific : connected
        const names = final.map((i: any) => i.name || i.instanceName).filter(Boolean)

        setChatwootInboxes(names)
        
        // Reset selection if current not in list, or select first if empty
        if (names.length > 0) {
            if (!chatwootInbox || !names.includes(chatwootInbox)) {
                setChatwootInbox(names[0])
            }
        } else {
            setChatwootInbox("") 
        }
      } catch {}
    }
    if (selectedBoardId && boards.length > 0) {
        loadInboxes()
    }
  }, [selectedBoardId, boards])

  // --- Calendar Loading ---
  const loadCalendarEvents = React.useCallback(async (boardId: string) => {
    if (!boardId) return
    try {
        const acts = await kanbanService.getScheduledActivities(boardId)
        const events = acts.map((a: any) => {
            const st = a.metadata?.schedule_at
            if (!st) return null
            const start = new Date(st)
            const end = addDays(start, 0) // default 1h duration handled in render
            end.setHours(start.getHours() + 1)
            
            return {
                id: a.id,
                title: a.card?.content || "Card",
                start: start.toISOString(),
                end: end.toISOString(),
                inbox: a.metadata?.inbox || "Geral",
                cardId: a.card_id,
                contact: "" // could fetch contact name if needed
            }
        }).filter(Boolean) as any[]
        setCalendarEvents(events)
    } catch {}
  }, [])

  React.useEffect(() => {
    if (selectedBoardId) {
        loadCalendarEvents(selectedBoardId)
    }
  }, [selectedBoardId, loadCalendarEvents])
 
   const isCombineEnabled = false
 
   const loadBoards = React.useCallback(async () => {
     setIsLoading(true)
     try {
       const data = await kanbanService.getBoards()
       setBoards(data)
       if (data.length && !selectedBoardId) {
         setSelectedBoardId(data[0].id)
       }
     } catch (e: any) {
       toast.error(e?.message || "Erro ao carregar boards")
     } finally {
       setIsLoading(false)
     }
   }, [selectedBoardId])
 
   const loadBoardData = React.useCallback(async (boardId: string) => {
     setIsLoading(true)
     try {
       const cols = await kanbanService.getColumns(boardId)
       setColumns(cols)
       const cards = await kanbanService.getCardsByColumnIds(cols.map((c) => c.id))
       const grouped: Record<string, KanbanCard[]> = {}
       cols.forEach((c) => {
         grouped[c.id] = []
       })
       cards.forEach((card) => {
         if (!grouped[card.column_id]) grouped[card.column_id] = []
         grouped[card.column_id].push(card)
       })
       setCardsByColumn(grouped)
     } catch (e: any) {
       toast.error(e?.message || "Erro ao carregar dados do board")
     } finally {
       setIsLoading(false)
     }
   }, [])
 
   React.useEffect(() => {
     loadBoards()
     const animation = requestAnimationFrame(() => setEnabled(true))
     return () => {
       cancelAnimationFrame(animation)
       setEnabled(false)
     }
   }, [loadBoards])
 
  React.useEffect(() => {
    if (!selectedBoardId) return
    const board = boards.find((b) => b.id === selectedBoardId)
    const title = board?.name || ""
    const url = title
      ? `/api/instances?provider=uazapi&title=${encodeURIComponent(title)}`
      : `/api/instances?provider=uazapi`
    ;(async () => {
      try {
        const res = await fetch(url, { cache: "no-store" })
        const json = await res.json()
        const list = Array.isArray(json.instances) ? json.instances : []
        const names = list.map((i: any) => i.profileName || i.name).filter(Boolean)
        setChatwootInboxes(names)
        setChatwootInbox((prev) => (prev && names.includes(prev) ? prev : names[0] || ""))
      } catch {}
    })()
  }, [selectedBoardId, boards])

  React.useEffect(() => {
    if (!selectedBoardId) return
    ;(async () => {
      try {
        const { data } = await supabase
          .from("app_settings")
          .select("value")
          .eq("key", `kanban_calendar_${selectedBoardId}`)
          .maybeSingle()
        const raw = (data as any)?.value
        const parsed = raw ? JSON.parse(String(raw)) : []
        setCalendarEvents(Array.isArray(parsed) ? parsed : [])
      } catch {}
    })()
  }, [selectedBoardId])
   React.useEffect(() => {
     const loadMeta = async () => {
       try {
         const [contactsData, tagsData] = await Promise.all([
           contactService.getContacts(),
           contactService.getTags(),
         ])
         setContacts(contactsData)
         setTags(tagsData)
       } catch (e: any) {
         toast.error(e?.message || "Erro ao carregar contatos/etiquetas")
       }
     }
     loadMeta()
   }, [])
 
   const searchParams = useSearchParams()
   React.useEffect(() => {
     try {
       const boardParam = searchParams.get("board")
       if (boardParam && boardParam !== selectedBoardId) {
         setSelectedBoardId(boardParam)
       }
     } catch {}
   }, [searchParams, selectedBoardId])
 
   const view = searchParams.get("view") || "board"
 
   React.useEffect(() => {
     if (selectedBoardId) {
       loadBoardData(selectedBoardId)
     } else {
       setColumns([])
       setCardsByColumn({})
     }
   }, [selectedBoardId, loadBoardData])
 
   React.useEffect(() => {
     function handleWindowClick(event: MouseEvent) {
       if (event.defaultPrevented) return
       setSelectedCardIds(new Set())
     }
 
     function handleWindowKeydown(event: KeyboardEvent) {
       if (event.defaultPrevented) return
       if (event.key === "Escape") {
         setSelectedCardIds(new Set())
       }
     }
 
     window.addEventListener("click", handleWindowClick)
     window.addEventListener("keydown", handleWindowKeydown)
     return () => {
       window.removeEventListener("click", handleWindowClick)
       window.removeEventListener("keydown", handleWindowKeydown)
     }
   }, [])
 
   React.useEffect(() => {
     function openNewProject() {
       setNewBoardDialogOpen(true)
     }
     window.addEventListener("kanban:open-new-project-dialog", openNewProject as EventListener)
     return () => {
       window.removeEventListener("kanban:open-new-project-dialog", openNewProject as EventListener)
     }
   }, [])
   React.useEffect(() => {
     function openRename() {
       setRenameColumns(columns.map((c) => ({ id: c.id, name: c.name })))
       setRenameDialogOpen(true)
     }
     window.addEventListener("kanban:open-rename-dialog", openRename as EventListener)
     return () => {
       window.removeEventListener("kanban:open-rename-dialog", openRename as EventListener)
     }
   }, [columns])
 
   const listRows = React.useMemo(() => {
     const columnNameById = new Map(columns.map((c) => [c.id, c.name]))
     const rows: Array<{
       id: string
       name: string
       tag: string
       contact: string
       stage: string
     }> = []
     Object.values(cardsByColumn).forEach((list) => {
       list.forEach((card) => {
         const tag = getContactTagForCard(card.contact_id || null)
         rows.push({
           id: card.id,
           name: card.content,
           tag: tag?.name || "-",
           contact: getContactName(card.contact_id || null),
           stage: columnNameById.get(card.column_id) || "-",
         })
       })
     })
     return rows
   }, [cardsByColumn, columns, contacts, tags])
 
  const columnIdsRef = React.useRef<Set<string>>(new Set())
  React.useEffect(() => {
    columnIdsRef.current = new Set(columns.map((c) => c.id))
  }, [columns])

  React.useEffect(() => {
    const ch = supabase
      .channel("rt-kanban-boards")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "kanban_boards" }, (payload: any) => {
        const row = payload?.new as KanbanBoard
        if (!row?.id) return
        setBoards((prev) => {
          const next = [row, ...prev.filter((b) => b.id !== row.id)]
          return next.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
        })
      })
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "kanban_boards" }, (payload: any) => {
        const row = payload?.new as KanbanBoard
        if (!row?.id) return
        setBoards((prev) => prev.map((b) => (b.id === row.id ? { ...b, ...row } : b)))
      })
      .on("postgres_changes", { event: "DELETE", schema: "public", table: "kanban_boards" }, (payload: any) => {
        const oldId = payload?.old?.id
        if (!oldId) return
        setBoards((prev) => {
          const next = prev.filter((b) => b.id !== oldId)
          return next
        })
        setSelectedBoardId((current) => {
          if (current === oldId) {
            const nextBoards = (boards || []).filter((b) => b.id !== oldId)
            return nextBoards[0]?.id || null
          }
          return current
        })
      })
    ch.subscribe()
    return () => {
      try {
        supabase.removeChannel(ch)
      } catch {}
    }
  }, [])

  React.useEffect(() => {
    if (!selectedBoardId) return
    const ch = supabase
      .channel(`rt-kanban-columns-${selectedBoardId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "kanban_columns", filter: `board_id=eq.${selectedBoardId}` },
        (payload: any) => {
          const row = payload?.new as KanbanColumn
          if (!row?.id) return
          setColumns((prev) => {
            const exists = prev.some((c) => c.id === row.id)
            const next = exists ? prev.map((c) => (c.id === row.id ? { ...c, ...row } : c)) : [...prev, row]
            return next.sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
          })
          setCardsByColumn((prev) => ({ ...prev, [row.id]: prev[row.id] || [] }))
        }
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "kanban_columns", filter: `board_id=eq.${selectedBoardId}` },
        (payload: any) => {
          const row = payload?.new as KanbanColumn
          if (!row?.id) return
          setColumns((prev) => {
            const next = prev.map((c) => (c.id === row.id ? { ...c, ...row } : c))
            return next.sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
          })
        }
      )
      .on(
        "postgres_changes",
        { event: "DELETE", schema: "public", table: "kanban_columns", filter: `board_id=eq.${selectedBoardId}` },
        (payload: any) => {
          const oldId = payload?.old?.id
          if (!oldId) return
          setColumns((prev) => prev.filter((c) => c.id !== oldId))
          setCardsByColumn((prev) => {
            const next = { ...prev }
            delete next[oldId]
            return next
          })
          setColumnTags((prev) => {
            const next = { ...prev }
            delete next[oldId]
            return next
          })
        }
      )
    ch.subscribe()
    return () => {
      try {
        supabase.removeChannel(ch)
      } catch {}
    }
  }, [selectedBoardId])

  React.useEffect(() => {
    const ch = supabase
      .channel("rt-kanban-cards")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "kanban_cards" }, (payload: any) => {
        const card = payload?.new as KanbanCard
        if (!card?.id || !columnIdsRef.current.has(card.column_id)) return
        setCardsByColumn((prev) => {
          const list = Array.from(prev[card.column_id] || [])
          const idx = list.findIndex((c) => c.id === card.id)
          if (idx !== -1) list[idx] = card
          else list.push(card)
          list.sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
          return { ...prev, [card.column_id]: list }
        })
      })
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "kanban_cards" }, (payload: any) => {
        const card = payload?.new as KanbanCard
        if (!card?.id) return
        const targetCol = columnIdsRef.current.has(card.column_id) ? card.column_id : null
        setCardsByColumn((prev) => {
          let next = { ...prev }
          Object.keys(next).forEach((colId) => {
            next[colId] = (next[colId] || []).filter((c) => c.id !== card.id)
          })
          if (targetCol) {
            const list = Array.from(next[targetCol] || [])
            list.push(card)
            list.sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
            next[targetCol] = list
          }
          return next
        })
      })
      .on("postgres_changes", { event: "DELETE", schema: "public", table: "kanban_cards" }, (payload: any) => {
        const oldId = payload?.old?.id
        if (!oldId) return
        setCardsByColumn((prev) => {
          const next = { ...prev }
          Object.keys(next).forEach((colId) => {
            next[colId] = (next[colId] || []).filter((c) => c.id !== oldId)
          })
          return next
        })
        setSelectedCardIds((prev) => {
          const next = new Set(prev)
          next.delete(oldId)
          return next
        })
      })
    ch.subscribe()
    return () => {
      try {
        supabase.removeChannel(ch)
      } catch {}
    }
  }, [])

   // Load history when opening details
  React.useEffect(() => {
    if (detailsCard?.id) {
        kanbanService.getActivities(detailsCard.id).then(acts => {
            const mapped = acts.map((a: any) => {
                let status = "Concluído"
                if (a.type === "chatwoot_schedule") status = "Agendado"
                if (a.type === "chatwoot_message") status = "Enviado"
                
                return {
                    type: a.type.startsWith("chatwoot") ? "chatwoot" : "activity",
                    status,
                    message: a.content,
                    at: new Date(a.created_at).toLocaleString()
                }
            })
            setDetailsHistory(mapped as any)
        })
    } else {
        setDetailsHistory([])
    }
  }, [detailsCard?.id])

  if (!enabled) {
    return null
  }
 
   async function handleCreateNewProject() {
     const name = newBoardName.trim()
     if (!name) {
         toast.error("Informe o nome do projeto")
         return
     }
     const validCols = newBoardColumns.map(c => c.trim()).filter(Boolean)
     if (!validCols.length) {
         toast.error("Adicione pelo menos uma coluna")
         return
     }
 
     try {
         setIsLoading(true)
         const board = await kanbanService.createBoard(name)
         
         for (let i = 0; i < validCols.length; i++) {
             await kanbanService.createColumn(board.id, validCols[i], i)
         }
 
         setBoards(prev => [board, ...prev])
         setSelectedBoardId(board.id)
         setNewBoardDialogOpen(false)
         setNewBoardName("")
         setNewBoardColumns(["Novo", "Em andamento", "Concluído"])
         toast.success("Projeto criado com sucesso!")
     } catch (e: any) {
         toast.error(e?.message || "Erro ao criar projeto")
     } finally {
         setIsLoading(false)
     }
   }
 
   async function handleCreateBoard() {
     const name = boardName.trim()
     if (!name) return
     try {
       const board = await kanbanService.createBoard(name)
       setBoards((prev) => [board, ...prev])
       setSelectedBoardId(board.id)
       setBoardName("")
     } catch (e: any) {
       toast.error(e?.message || "Erro ao criar board")
     }
   }
 
   async function handleCreateColumn() {
     if (!selectedBoardId) {
       toast.error("Selecione um board antes de criar o container")
       return
     }
     const name = columnName.trim()
     if (!name) {
       toast.error("Informe o nome do container")
       return
     }
     try {
       const column = await kanbanService.createColumn(selectedBoardId, name, columns.length)
       setColumns((prev) => [...prev, column])
       setCardsByColumn((prev) => ({ ...prev, [column.id]: [] }))
       setColumnName("")
     } catch (e: any) {
       toast.error(e?.message || "Erro ao criar container")
     }
   }
 
   async function handleAddCard(columnId: string) {
     const content = (cardInputs[columnId] || "").trim()
     if (!content) {
       toast.error("Informe um título para o card")
       return
     }
     const position = (cardsByColumn[columnId] || []).length
     try {
       const card = await kanbanService.createCard({
         columnId,
         content,
         author: "Equipe",
         emoji: "🗂️",
         position,
       })
       setCardsByColumn((prev) => ({
         ...prev,
         [columnId]: [...(prev[columnId] || []), card],
       }))
       setCardInputs((prev) => ({ ...prev, [columnId]: "" }))
     } catch (e: any) {
       toast.error(e?.message || "Erro ao criar card")
     }
   }
 
   async function handleImportLeadsByTag(columnId: string, tagId: string) {
     if (!tagId) {
       setColumnTags((prev) => ({ ...prev, [columnId]: null }))
       return
     }
     const tag = tags.find((t) => t.id === tagId)
     if (!tag) return
     const title = window.prompt("Título do card")
     const trimmedTitle = String(title || "").trim()
     if (!trimmedTitle) return
     const filteredContacts = contacts.filter((contact) =>
       Array.isArray(contact.tags) ? contact.tags.includes(tagId) : false
     )
     setColumnTags((prev) => ({ ...prev, [columnId]: tag }))
     if (!filteredContacts.length) {
       toast.error("Nenhum contato com essa etiqueta")
       return
     }
     try {
       const existing = cardsByColumn[columnId] || []
       const createdCards: KanbanCard[] = []
       for (const contact of filteredContacts) {
         const card = await kanbanService.createCard({
           columnId,
           content: trimmedTitle,
           contactId: contact.id,
           position: existing.length + createdCards.length,
         })
         createdCards.push(card)
       }
       if (createdCards.length) {
         setCardsByColumn((prev) => ({
           ...prev,
           [columnId]: [...(prev[columnId] || []), ...createdCards],
         }))
       }
     } catch (e: any) {
       toast.error(e?.message || "Erro ao importar leads")
     }
   }
 
   function handleOpenImportDialog(columnId: string) {
     setTagDialogColumnId(columnId)
     const current = columnTags[columnId]?.id || ""
     setSelectedTagIdForDialog(current)
   }
 
   async function handleConfirmImport() {
     if (!tagDialogColumnId) return
     await handleImportLeadsByTag(tagDialogColumnId, selectedTagIdForDialog)
     setTagDialogColumnId(null)
   }
 
   async function handleDeleteColumn(columnId: string) {
     try {
       await kanbanService.deleteColumn(columnId)
       setColumns((prev) => prev.filter((c) => c.id !== columnId))
       setCardsByColumn((prev) => {
         const next = { ...prev }
         delete next[columnId]
         return next
       })
       setColumnTags((prev) => {
         const next = { ...prev }
         delete next[columnId]
         return next
       })
       setTagDialogColumnId(null)
     } catch (e: any) {
       toast.error(e?.message || "Erro ao excluir container")
     }
   }
 
   async function handleDeleteColumnFromRename(columnId: string) {
     const confirmDelete = window.confirm("Excluir container?")
     if (!confirmDelete) return
     try {
       await kanbanService.deleteColumn(columnId)
       setColumns((prev) => prev.filter((c) => c.id !== columnId))
       setCardsByColumn((prev) => {
         const next = { ...prev }
         delete next[columnId]
         return next
       })
       setColumnTags((prev) => {
         const next = { ...prev }
         delete next[columnId]
         return next
       })
       setRenameColumns((prev) => prev.filter((c) => c.id !== columnId))
     } catch (e: any) {
       toast.error(e?.message || "Erro ao excluir container")
     }
   }
 
   async function handleAddColumnFromRename() {
     if (!selectedBoardId) {
       toast.error("Selecione um board antes de criar o container")
       return
     }
     try {
       const column = await kanbanService.createColumn(
         selectedBoardId,
         `Novo estágio ${columns.length + 1}`,
         columns.length
       )
       setColumns((prev) => [...prev, column])
       setCardsByColumn((prev) => ({ ...prev, [column.id]: [] }))
       setRenameColumns((prev) => [...prev, { id: column.id, name: column.name }])
     } catch (e: any) {
       toast.error(e?.message || "Erro ao criar container")
     }
   }
 
   async function handleSaveRenameColumns() {
     const trimmed = renameColumns.map((c) => ({
       id: c.id,
       name: String(c.name || "").trim(),
     }))
     if (trimmed.some((c) => !c.name)) {
       toast.error("Informe o nome de todos os estágios")
       return
     }
     const currentById = new Map(columns.map((c) => [c.id, c.name]))
     const updates = trimmed.filter((c) => currentById.get(c.id) !== c.name)
     if (!updates.length) {
       setRenameDialogOpen(false)
       return
     }
     try {
       setRenameSaving(true)
       await Promise.all(updates.map((c) => kanbanService.updateColumnName(c.id, c.name)))
       setColumns((prev) =>
         prev.map((col) => {
           const updated = updates.find((u) => u.id === col.id)
           return updated ? { ...col, name: updated.name } : col
         })
       )
       setRenameDialogOpen(false)
     } catch (e: any) {
       toast.error(e?.message || "Erro ao renomear estágio")
     } finally {
       setRenameSaving(false)
     }
   }
 
   async function handleDeleteCard(cardId: string, columnId: string) {
     try {
       await kanbanService.deleteCard(cardId)
       setCardsByColumn((prev) => ({
         ...prev,
         [columnId]: (prev[columnId] || []).filter((card) => card.id !== cardId),
       }))
       setSelectedCardIds((prev) => {
         const next = new Set(prev)
         next.delete(cardId)
         return next
       })
     } catch (e: any) {
       toast.error(e?.message || "Erro ao excluir card")
     }
   }
 
   function handleCardSelect(
     event: React.MouseEvent,
     cardId: string,
     columnId: string,
     items: KanbanCard[]
   ) {
     if (event.defaultPrevented) return
     if (event.button !== 0) return
     event.preventDefault()
    const isMulti = event.metaKey || event.ctrlKey
    const isRange = event.shiftKey
    let shouldUpdateAnchor = true
    setSelectedCardIds((prev) => {
      const next = new Set(prev)
      const anchor = lastSelectedRef.current
      const toIndex = items.findIndex((card) => card.id === cardId)
      if (isRange) {
        let fromIndex = -1
        if (anchor && anchor.columnId === columnId) {
          fromIndex = items.findIndex((card) => card.id === anchor.cardId)
        }
        if (fromIndex === -1) {
          const selectedIndexes = items
            .map((c, i) => ({ id: c.id, i }))
            .filter((p) => next.has(p.id))
            .map((p) => p.i)
          fromIndex = selectedIndexes.length ? selectedIndexes[selectedIndexes.length - 1] : toIndex
        }
        if (!isMulti) next.clear()
        if (toIndex !== -1 && fromIndex !== -1) {
          const [start, end] = fromIndex < toIndex ? [fromIndex, toIndex] : [toIndex, fromIndex]
          for (let i = start; i <= end; i += 1) {
            next.add(items[i].id)
          }
        } else {
          next.add(cardId)
        }
        return next
      }
      if (isMulti) {
        if (next.has(cardId)) {
          next.delete(cardId)
          shouldUpdateAnchor = false
        } else {
          next.add(cardId)
        }
        return next
      }
      next.clear()
      next.add(cardId)
      return next
    })
    if (shouldUpdateAnchor && !event.shiftKey) {
      lastSelectedRef.current = { cardId, columnId }
    }
   }
 
   function onDragStart(start: DragStart) {
     if (start.type === "COLUMN") return
     if (!selectedCardIds.has(start.draggableId)) {
       setSelectedCardIds(new Set())
     }
     lastSelectedRef.current = { cardId: start.draggableId, columnId: start.source.droppableId }
   }
 
   async function onDragEnd(result: DropResult) {
     const { source, destination, combine, type } = result
     if (!selectedBoardId) return
     if (type === "COLUMN") {
       if (!destination) return
       const reordered = Array.from(columns)
       const [moved] = reordered.splice(source.index, 1)
       reordered.splice(destination.index, 0, moved)
       setColumns(reordered)
       try {
         await kanbanService.updateColumnPositions(
           reordered.map((column, index) => ({
             id: column.id,
             board_id: column.board_id,
             name: column.name,
             position: index,
           }))
         )
       } catch (e: any) {
         toast.error(e?.message || "Erro ao reordenar container")
       }
       setSelectedCardIds(new Set())
       return
     }
     if (combine) {
       const sourceList = Array.from(cardsByColumn[source.droppableId] || [])
       const [removed] = sourceList.splice(source.index, 1)
       setCardsByColumn((prev) => ({ ...prev, [source.droppableId]: sourceList }))
       if (removed) {
         try {
           await kanbanService.deleteCard(removed.id)
         } catch (e: any) {
           toast.error(e?.message || "Erro ao combinar card")
         }
       }
       setSelectedCardIds(new Set())
       return
     }
     if (!destination) return
     if (source.droppableId === destination.droppableId) {
       const list = Array.from(cardsByColumn[source.droppableId] || [])
       const selectedInSource = list.filter((card) => selectedCardIds.has(card.id))
       const draggedCard = list[source.index]
       const canMultiMove =
         draggedCard && selectedCardIds.has(draggedCard.id) && selectedInSource.length > 1
       if (canMultiMove) {
         const selectedIds = new Set(selectedInSource.map((card) => card.id))
         const remaining = list.filter((card) => !selectedIds.has(card.id))
         const selectedBeforeDestination = list
           .slice(0, destination.index)
           .filter((card) => selectedIds.has(card.id)).length
         const insertIndex = Math.max(0, destination.index - selectedBeforeDestination)
         remaining.splice(insertIndex, 0, ...selectedInSource)
         setCardsByColumn((prev) => ({ ...prev, [source.droppableId]: remaining }))
         try {
           await kanbanService.updateCardPositions(
             remaining.map((card, index) => ({
               id: card.id,
               column_id: source.droppableId,
               contact_id: card.contact_id ?? null,
               position: index,
               content: card.content,
               author: card.author ?? null,
               emoji: card.emoji ?? null,
               priority: card.priority ?? null,
             }))
           )
         } catch (e: any) {
           toast.error(e?.message || "Erro ao reordenar card")
         }
         setSelectedCardIds(new Set())
         return
       }
       const [removed] = list.splice(source.index, 1)
       list.splice(destination.index, 0, removed)
       setCardsByColumn((prev) => ({ ...prev, [source.droppableId]: list }))
       try {
         await kanbanService.updateCardPositions(
           list.map((card, index) => ({
             id: card.id,
             column_id: source.droppableId,
             contact_id: card.contact_id ?? null,
             position: index,
             content: card.content,
             author: card.author ?? null,
             emoji: card.emoji ?? null,
             priority: card.priority ?? null,
           }))
         )
       } catch (e: any) {
         toast.error(e?.message || "Erro ao reordenar card")
       }
       setSelectedCardIds(new Set())
       return
     }
     const sourceList = Array.from(cardsByColumn[source.droppableId] || [])
     const destinationList = Array.from(cardsByColumn[destination.droppableId] || [])
     const selectedInSource = sourceList.filter((card) => selectedCardIds.has(card.id))
     const draggedCard = sourceList[source.index]
     const canMultiMove =
       draggedCard && selectedCardIds.has(draggedCard.id) && selectedInSource.length > 1
     if (canMultiMove) {
       const selectedIds = new Set(selectedInSource.map((card) => card.id))
       const remainingSource = sourceList.filter((card) => !selectedIds.has(card.id))
       const movedItems = selectedInSource.map((card) => ({
         ...card,
         column_id: destination.droppableId,
       }))
       destinationList.splice(destination.index, 0, ...movedItems)
       setCardsByColumn((prev) => ({
         ...prev,
         [source.droppableId]: remainingSource,
         [destination.droppableId]: destinationList,
       }))
       try {
         const updates = [
           ...remainingSource.map((card, index) => ({
             id: card.id,
             column_id: source.droppableId,
             contact_id: card.contact_id ?? null,
             position: index,
             content: card.content,
             author: card.author ?? null,
             emoji: card.emoji ?? null,
             priority: card.priority ?? null,
           })),
           ...destinationList.map((card, index) => ({
             id: card.id,
             column_id: destination.droppableId,
             contact_id: card.contact_id ?? null,
             position: index,
             content: card.content,
             author: card.author ?? null,
             emoji: card.emoji ?? null,
             priority: card.priority ?? null,
           })),
         ]
         await kanbanService.updateCardPositions(updates)
       } catch (e: any) {
         toast.error(e?.message || "Erro ao mover card")
       }
       setSelectedCardIds(new Set())
       return
     }
     const [moved] = sourceList.splice(source.index, 1)
     const movedItem = { ...moved, column_id: destination.droppableId }
     destinationList.splice(destination.index, 0, movedItem)
     setCardsByColumn((prev) => ({
       ...prev,
       [source.droppableId]: sourceList,
       [destination.droppableId]: destinationList,
     }))
     try {
       const updates = [
         ...sourceList.map((card, index) => ({
           id: card.id,
           column_id: source.droppableId,
           contact_id: card.contact_id ?? null,
           position: index,
           content: card.content,
           author: card.author ?? null,
           emoji: card.emoji ?? null,
           priority: card.priority ?? null,
         })),
         ...destinationList.map((card, index) => ({
           id: card.id,
           column_id: destination.droppableId,
           contact_id: card.contact_id ?? null,
           position: index,
           content: card.content,
           author: card.author ?? null,
           emoji: card.emoji ?? null,
           priority: card.priority ?? null,
         })),
       ]
       await kanbanService.updateCardPositions(updates)
     } catch (e: any) {
       toast.error(e?.message || "Erro ao mover card")
     }
     setSelectedCardIds(new Set())
   }
 
   async function handleDeleteSelectedCards() {
     if (selectedCardIds.size === 0) return
     const confirmDelete = window.confirm(
       `Excluir ${selectedCardIds.size} card${selectedCardIds.size > 1 ? "s" : ""}?`
     )
     if (!confirmDelete) return
     const ids = Array.from(selectedCardIds)
     try {
       await Promise.all(ids.map((id) => kanbanService.deleteCard(id)))
       const idSet = new Set(ids)
       setCardsByColumn((prev) => {
         const next: typeof prev = {}
         Object.keys(prev).forEach((colId) => {
           next[colId] = (prev[colId] || []).filter((card) => !idSet.has(card.id))
         })
         return next
       })
       setSelectedCardIds(new Set())
     } catch (e: any) {
       toast.error(e?.message || "Erro ao excluir cards")
       if (selectedBoardId) {
         void loadBoardData(selectedBoardId)
       }
     }
   }
 
   function handleDeleteFromContext(cardId: string, columnId: string) {
     if (selectedCardIds.size > 1 && selectedCardIds.has(cardId)) {
       void handleDeleteSelectedCards()
       return
     }
     void handleDeleteCard(cardId, columnId)
   }
 
   function openEditCard(card: KanbanCard, columnId: string) {
     setEditingCard({ id: card.id, columnId })
     setEditTitle(card.content)
     const contactId = card.contact_id || ""
     const exists = contactId ? contacts.some((c) => c.id === contactId) : false
     setEditContactId(exists ? contactId : "")
     setEditPriority(card.priority || null)
   }
  function openDetailsCard(card: KanbanCard, columnId: string) {
    setDetailsCard({ id: card.id, columnId })
  }
  async function moveDetailsCardToColumn(targetColId: string) {
    if (!detailsCard || moving) return
    const sourceColId = detailsCard.columnId
    if (sourceColId === targetColId) return
    const sourceList = Array.from(cardsByColumn[sourceColId] || [])
    const destinationList = Array.from(cardsByColumn[targetColId] || [])
    const idx = sourceList.findIndex((c) => c.id === detailsCard.id)
    if (idx === -1) return
    const moved = { ...sourceList[idx], column_id: targetColId }
    sourceList.splice(idx, 1)
    destinationList.push({ ...moved, position: destinationList.length })
    const updates = [
      ...sourceList.map((card, index) => ({
        id: card.id,
        column_id: sourceColId,
        contact_id: card.contact_id ?? null,
        position: index,
        content: card.content,
        author: card.author ?? null,
        emoji: card.emoji ?? null,
        priority: card.priority ?? null,
      })),
      ...destinationList.map((card, index) => ({
        id: card.id,
        column_id: targetColId,
        contact_id: card.contact_id ?? null,
        position: index,
        content: card.content,
        author: card.author ?? null,
        emoji: card.emoji ?? null,
        priority: card.priority ?? null,
      })),
    ]
    try {
      setMoving(true)
      await kanbanService.updateCardPositions(updates)
      setCardsByColumn((prev) => ({
        ...prev,
        [sourceColId]: sourceList,
        [targetColId]: destinationList,
      }))
      setDetailsCard((prev) => (prev ? { ...prev, columnId: targetColId } : prev))
    } catch (e: any) {
      toast.error(e?.message || "Erro ao mover card")
    } finally {
      setMoving(false)
    }
  }
  function openLostDialog() {
    if (!detailsCard) return
    const lostColId = Object.keys(columnConfig).find(k => columnConfig[k] === "lost")
    setLostStageId(lostColId || detailsCard.columnId)
    setLostReason("")
    setLostDialogOpen(true)
  }
  function openLostDialogForCard(card: KanbanCard, columnId: string) {
    setDetailsCard({ id: card.id, columnId })
    const lostColId = Object.keys(columnConfig).find(k => columnConfig[k] === "lost")
    setLostStageId(lostColId || columnId)
    setLostReason("")
    setLostDialogOpen(true)
  }
  function markCardAsWonFromMenu(cardId: string, columnId: string) {
    void (async () => {
      try {
        const wonColId = Object.keys(columnConfig).find(k => columnConfig[k] === "won")
        const targetColId = wonColId || columnId

        // Calculate new position if moving
        let newPosition = 0
        if (targetColId !== columnId) {
            const destList = cardsByColumn[targetColId] || []
            newPosition = destList.length
        }

        // Optimistic UI update
        setCardsByColumn((prev) => {
          const sourceList = Array.from(prev[columnId] || [])
          const cardIdx = sourceList.findIndex((x) => x.id === cardId)
          if (cardIdx === -1) return prev

          const card = sourceList[cardIdx]
          const updatedCard = { ...card, priority: "Ganho" }

          if (targetColId === columnId) {
             sourceList[cardIdx] = updatedCard
             return { ...prev, [columnId]: sourceList }
          } else {
             sourceList.splice(cardIdx, 1)
             const destList = Array.from(prev[targetColId] || [])
             updatedCard.column_id = targetColId
             updatedCard.position = destList.length
             destList.push(updatedCard)
             return { ...prev, [columnId]: sourceList, [targetColId]: destList }
          }
        })

        const updates: any = { priority: "Ganho" }
        if (targetColId !== columnId) {
            updates.column_id = targetColId
            updates.position = newPosition
        }
        
        await kanbanService.updateCard(cardId, updates)
        
        if (detailsCard?.id === cardId && targetColId !== columnId) {
            setDetailsCard(prev => prev ? { ...prev, columnId: targetColId } : null)
        }
      } catch (e: any) {
        toast.error(e?.message || "Erro ao marcar como ganho")
        if (selectedBoardId) loadBoardData(selectedBoardId)
      }
    })()
  }
  async function confirmLost() {
    if (!detailsCard) return
    try {
      setLostSaving(true)
      const targetColId = lostStageId || detailsCard.columnId
      if (targetColId !== detailsCard.columnId) {
        await moveDetailsCardToColumn(targetColId)
      }
      await kanbanService.updateCard(detailsCard.id, { priority: "Perdido" })
      setCardsByColumn((prev) => {
        const list = Array.from(prev[targetColId] || [])
        const idx = list.findIndex((x) => x.id === detailsCard.id)
        if (idx !== -1) list[idx] = { ...list[idx], priority: "Perdido" }
        return { ...prev, [targetColId]: list }
      })
      setLostDialogOpen(false)
    } catch (e: any) {
      toast.error(e?.message || "Erro ao marcar como perdido")
    } finally {
      setLostSaving(false)
    }
  }
  async function confirmActivity() {
    if (!detailsCard) return
    const msg = activityNote.trim()
    if (!msg) {
      toast.error("Escreva a atividade")
      return
    }
    try {
      const act = await kanbanService.createActivity({
        cardId: detailsCard.id,
        type: "note",
        content: msg,
        metadata: {
            files: activityFiles.map(f => f.name) // In real app, upload first
        }
      })
      const when = new Date(act.created_at).toLocaleString()
      setDetailsHistory((prev) => [...prev, { type: "activity", status: "Concluído", message: msg, at: when }])
      setActivityNote("")
      setActivityFiles([])
      toast.success("Atividade adicionada")
    } catch (e: any) {
        toast.error("Erro ao salvar atividade")
    }
  }

  async function handleOpenChatwoot(card: KanbanCard) {
    if (!card.contact_id) {
        toast.error("Este card não tem um contato vinculado")
        return
    }

    const loadingToast = toast.loading("Buscando conversa...")
    
    // Tenta abrir a janela imediatamente para evitar bloqueio de popup
    const newWindow = window.open("", "_blank")
    
    try {
        const res = await fetch(`/api/chatwoot/contacts/${card.contact_id}/conversations`)
        const data = await res.json()
        
        toast.dismiss(loadingToast)

        if (data.url) {
            if (newWindow) {
                newWindow.location.href = data.url
            } else {
                window.open(data.url, "_blank")
            }
        } else {
            if (newWindow) newWindow.close()
            toast.error(data.error || "Não foi possível abrir a conversa")
        }
    } catch (e) {
        if (newWindow) newWindow.close()
        toast.dismiss(loadingToast)
        toast.error("Erro ao buscar conversa")
    }
  }

  async function confirmChatwoot() {
    if (!detailsCard) return
    const msg = chatwootMessage.trim()
    if (!msg) {
      toast.error("Informe a mensagem")
      return
    }
    const isSchedule = chatwootSendMode === "schedule" && chatwootScheduleAt
    const status = isSchedule ? "Agendado" : "Enviado"
    
    try {
        const metadata: any = {
            inbox: chatwootInbox,
            status
        }
        if (isSchedule) {
            metadata.schedule_at = new Date(chatwootScheduleAt).toISOString()
        }

        const act = await kanbanService.createActivity({
            cardId: detailsCard.id,
            type: isSchedule ? "chatwoot_schedule" : "chatwoot_message",
            content: msg,
            metadata
        })

        const when = new Date(act.created_at).toLocaleString()
        setDetailsHistory((prev) => [...prev, { type: "chatwoot", status, message: msg, at: when }])

        if (isSchedule) {
            // Update calendar immediately
            if (selectedBoardId) loadCalendarEvents(selectedBoardId)
        }

        setChatwootMessage("")
        setChatwootScheduleAt("")
        toast.success(status === "Enviado" ? "Mensagem enviada" : "Mensagem agendada")
    } catch (e) {
        toast.error("Erro ao salvar mensagem")
    }
  }

  // History loading moved to top-level
 
   function getContactTagForCard(contactId: string | null): Tag | null {
     if (!contactId) return null
     const c = contacts.find((x) => x.id === contactId)
     const tagId =
       c && Array.isArray((c as any).tags) && (c as any).tags.length ? (c as any).tags[0] : null
     if (!tagId) return null
     const t = tags.find((t) => t.id === tagId) || null
     return t || null
   }
 
   function getContactName(contactId: string | null) {
     if (!contactId) return "Sem contato"
     const c = contacts.find((x) => x.id === contactId)
     return c?.name || "Sem contato"
   }
 
   async function updateCardContact(cardId: string, columnId: string, contactId: string | null) {
     const normalized = contactId || null
     setCardsByColumn((prev) => {
       const list = Array.from(prev[columnId] || [])
       const idx = list.findIndex((c) => c.id === cardId)
       if (idx !== -1) {
         list[idx] = { ...list[idx], contact_id: normalized }
       }
       return { ...prev, [columnId]: list }
     })
     try {
       await kanbanService.updateCard(cardId, { contact_id: normalized })
     } catch (e: any) {
       toast.error(e?.message || "Erro ao atualizar contato do card")
       if (selectedBoardId) {
         void loadBoardData(selectedBoardId)
       }
     }
   }
 
   async function saveEditCard() {
    if (!editingCard) return
    const { id, columnId } = editingCard
    const title = editTitle.trim()
    if (!title) {
      toast.error("Título é obrigatório")
      return
    }
    try {
      const contactId = editContactId.trim() || null
      const priority = editPriority || null

      let targetColId = columnId
      let position = undefined

      if (priority === "Ganho") {
          const wonColId = Object.keys(columnConfig).find(k => columnConfig[k] === "won")
          if (wonColId && wonColId !== columnId) {
              targetColId = wonColId
              const destList = cardsByColumn[targetColId] || []
              position = destList.length
          }
      }

      const updates: any = { content: title, contact_id: contactId, priority }
      if (targetColId !== columnId) {
          updates.column_id = targetColId
          if (position !== undefined) updates.position = position
      }

      await kanbanService.updateCard(id, updates)
      setCardsByColumn((prev) => {
        const list = Array.from(prev[columnId] || [])
        const idx = list.findIndex((c) => c.id === id)
        if (idx !== -1) {
          const updatedCard = { ...list[idx], content: title, contact_id: contactId, priority }
          if (targetColId === columnId) {
              list[idx] = updatedCard
              return { ...prev, [columnId]: list }
          } else {
              list.splice(idx, 1)
              const destList = Array.from(prev[targetColId] || [])
              updatedCard.column_id = targetColId
              updatedCard.position = destList.length
              destList.push(updatedCard)
              return { ...prev, [columnId]: list, [targetColId]: destList }
          }
        }
        return prev
      })
      setEditingCard(null)
    } catch (e: any) {
      toast.error(e?.message || "Erro ao salvar card")
    }
  }
 
   return (
     <div className="flex flex-1 flex-col">
       <div className="@container/main flex-1 p-4 lg:p-6">
 
         <Dialog open={newBoardDialogOpen} onOpenChange={setNewBoardDialogOpen}>
           <DialogContent className="max-w-md">
             <DialogHeader>
               <DialogTitle>Novo Projeto</DialogTitle>
             </DialogHeader>
             <div className="grid gap-4 py-4">
               <div className="grid gap-2">
                 <Label>Nome do Board</Label>
                 <Input
                   value={newBoardName}
                   onChange={(e) => setNewBoardName(e.target.value)}
                   placeholder="Nome do projeto..."
                 />
               </div>
               <div className="grid gap-2">
                 <Label>Colunas</Label>
                 <div className="max-h-[300px] overflow-y-auto flex flex-col gap-2">
                   {newBoardColumns.map((col, index) => (
                     <div key={index} className="flex gap-2">
                       <Input
                         value={col}
                         onChange={(e) => {
                           const newCols = [...newBoardColumns]
                           newCols[index] = e.target.value
                           setNewBoardColumns(newCols)
                         }}
                         placeholder={`Coluna ${index + 1}`}
                       />
                       <Button
                         variant="ghost"
                         size="icon"
                         onClick={() => {
                           const newCols = newBoardColumns.filter((_, i) => i !== index)
                           setNewBoardColumns(newCols)
                         }}
                         disabled={newBoardColumns.length <= 1}
                       >
                         <Trash2 className="h-4 w-4 text-muted-foreground" />
                       </Button>
                     </div>
                   ))}
                 </div>
                 <Button
                   variant="outline"
                   size="sm"
                   className="w-full mt-2"
                   onClick={() => setNewBoardColumns([...newBoardColumns, ""])}
                 >
                   <Plus className="mr-2 h-4 w-4" /> Adicionar coluna
                 </Button>
               </div>
             </div>
             <DialogFooter>
               <Button variant="outline" onClick={() => setNewBoardDialogOpen(false)}>
                 Cancelar
               </Button>
               <Button onClick={handleCreateNewProject} disabled={isLoading}>
                 Criar Projeto
               </Button>
             </DialogFooter>
           </DialogContent>
         </Dialog>
 
        <Dialog open={!!detailsCard} onOpenChange={(v) => !v && setDetailsCard(null)}>
          <DialogContent className="max-w-none w-screen h-screen p-0 gap-0 sm:rounded-none border-none flex flex-col bg-background">
            <DialogHeader className="p-4 sm:p-6 border-b shrink-0">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <DialogTitle className="text-xl truncate max-w-[28vw] sm:max-w-[32vw]">
                    {(() => {
                      if (!detailsCard) return ""
                      const colId = detailsCard.columnId
                      const card =
                        (cardsByColumn[colId] || []).find((c) => c.id === detailsCard.id) || null
                      return card?.content || "Card"
                    })()}
                  </DialogTitle>
                  <div className="flex items-center gap-0 overflow-x-auto scrollbar-hide">
                    <div className="flex min-w-0">
                      {columns.map((c, i) => {
                        const active = detailsCard && c.id === detailsCard.columnId
                        const isFirst = i === 0
                        const zIndex = columns.length - i
                        return (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => moveDetailsCardToColumn(c.id)}
                            className={`
                              relative flex items-center justify-center h-9 px-8 text-xs font-medium transition-colors focus:outline-none
                              ${active 
                                ? "bg-primary text-primary-foreground" 
                                : "bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground"
                              }
                            `}
                            style={{
                              clipPath: isFirst 
                                ? "polygon(0 0, calc(100% - 10px) 0, 100% 50%, calc(100% - 10px) 100%, 0 100%)"
                                : "polygon(0 0, calc(100% - 10px) 0, 100% 50%, calc(100% - 10px) 100%, 0 100%, 10px 50%)",
                              marginLeft: isFirst ? 0 : "-6px",
                              zIndex: active ? 20 : zIndex,
                              minWidth: "100px"
                            }}
                            title={active ? "Etapa atual" : `Mover para: ${c.name}`}
                          >
                            <span className="truncate max-w-[120px]">{c.name}</span>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Button variant="outline" onClick={openLostDialog}>
                    Perdido
                  </Button>
                  <Button
                    onClick={() => {
                      if (!detailsCard) return
                      markCardAsWonFromMenu(detailsCard.id, detailsCard.columnId)
                    }}
                  >
                    Ganho
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={() => {
                      if (!detailsCard) return
                      const colId = detailsCard.columnId
                      const card =
                        (cardsByColumn[colId] || []).find((c) => c.id === detailsCard.id) || null
                      if (!card) return
                      const ok = window.confirm("Excluir card?")
                      if (!ok) return
                      void (async () => {
                        try {
                          await kanbanService.deleteCard(card.id)
                          setCardsByColumn((prev) => ({
                            ...prev,
                            [colId]: (prev[colId] || []).filter((c) => c.id !== card.id),
                          }))
                          setDetailsCard(null)
                        } catch {}
                      })()
                    }}
                  >
                    Excluir
                  </Button>
                  <DialogClose asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      ×
                    </Button>
                  </DialogClose>
                </div>
              </div>
            </DialogHeader>
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-1 space-y-4">
                  <div className="rounded-lg border bg-card p-4">
                    <div className="font-semibold mb-3">Negócio</div>
                    {(() => {
                      if (!detailsCard) return null
                      const colId = detailsCard.columnId
                      const card =
                        (cardsByColumn[colId] || []).find((c) => c.id === detailsCard.id) || null
                      const colName = columns.find((c) => c.id === colId)?.name || "-"
                      return (
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Nome</span>
                            <span className="font-medium">{card?.content || "-"}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Estágio</span>
                            <span className="font-medium">{colName}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Criado por</span>
                            <span className="font-medium">{card?.author || "-"}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Criado em</span>
                            <span className="font-medium">
                              {card?.created_at ? new Date(card.created_at).toLocaleString() : "-"}
                            </span>
                          </div>
                        </div>
                      )
                    })()}
                  </div>

                  <div className="rounded-lg border bg-card p-4">
                    <div className="font-semibold mb-3">Contato</div>
                    {(() => {
                      if (!detailsCard) return null
                      const colId = detailsCard.columnId
                      const card =
                        (cardsByColumn[colId] || []).find((c) => c.id === detailsCard.id) || null
                      const contact =
                        card?.contact_id ? contacts.find((c) => c.id === card.contact_id) : null
                      const tag = contact ? getContactTagForCard(contact.id) : null
                      return (
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Nome completo</span>
                            <span className="font-medium">{contact?.name || "Sem contato"}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Email</span>
                            <span className="font-medium">{contact?.email || "-"}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Telefone</span>
                            <span className="font-medium">{contact?.phone || "-"}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Etiqueta</span>
                            <span className="font-medium">{tag?.name || "-"}</span>
                          </div>
                        </div>
                      )
                    })()}
                  </div>
                </div>

                <div className="md:col-span-2 space-y-4">
                  <div className="rounded-lg border bg-card p-6">
                    <div className="flex items-center justify-between">
                      <div className="font-semibold">Ações</div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant={detailsAction === "activity" ? "default" : "outline"}
                          onClick={() => setDetailsAction("activity")}
                        >
                          Atividade
                        </Button>
                        <Button
                          variant={detailsAction === "chatwoot" ? "default" : "outline"}
                          onClick={() => setDetailsAction("chatwoot")}
                        >
                          Chatwoot
                        </Button>
                      </div>
                    </div>
                    {detailsAction === "activity" ? (
                      <div className="mt-6 space-y-4">
                        <div className="grid gap-2">
                          <Label>Nota</Label>
                          <Textarea
                            value={activityNote}
                            onChange={(e) => setActivityNote(e.target.value)}
                            placeholder="Escreva a nota..."
                            className="min-h-[120px]"
                          />
                        </div>
                        <div className="grid gap-2">
                          <Label>Arquivos</Label>
                          <div className="flex items-center gap-2">
                            <input
                              id="activity-files"
                              type="file"
                              multiple
                              className="hidden"
                              onChange={(e) => {
                                const files = e.target.files ? Array.from(e.target.files) : []
                                setActivityFiles(files)
                              }}
                            />
                            <Button variant="outline" size="icon" onClick={() => document.getElementById("activity-files")?.click()}>
                              <Paperclip className="h-4 w-4" />
                            </Button>
                            <Button variant="outline" size="icon">
                              <Mic className="h-4 w-4" />
                            </Button>
                            {activityFiles.length > 0 && (
                              <span className="text-xs text-muted-foreground">{activityFiles.length} arquivo(s) selecionado(s)</span>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 justify-end">
                          <Button onClick={confirmActivity}>Confirmar</Button>
                          <Button
                            variant="outline"
                            onClick={() => {
                              setActivityNote("")
                              setActivityFiles([])
                            }}
                          >
                            Cancelar
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="mt-6 space-y-4">
                        <div className="grid gap-2">
                          <Label>Caixa de entrada</Label>
                          <Select value={chatwootInbox} onValueChange={(v) => setChatwootInbox(v)}>
                            <SelectTrigger>
                              <SelectValue placeholder="Selecione a caixa" />
                            </SelectTrigger>
                            <SelectContent>
                              {chatwootInboxes.length === 0 ? (
                                <>
                                  <SelectItem value="Geral">Geral</SelectItem>
                                </>
                              ) : (
                                chatwootInboxes.map((nm) => (
                                  <SelectItem key={nm} value={nm}>{nm}</SelectItem>
                                ))
                              )}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="grid gap-2">
                          <Label>Conteúdo da mensagem</Label>
                          <Textarea
                            value={chatwootMessage}
                            onChange={(e) => setChatwootMessage(e.target.value)}
                            placeholder="Digite a mensagem..."
                            className="min-h-[120px]"
                          />
                        </div>
                        <div className="grid gap-2">
                          <Label>Arquivos</Label>
                          <div className="flex items-center gap-2">
                            <Button variant="outline" size="icon">
                              <Paperclip className="h-4 w-4" />
                            </Button>
                            <Button variant="outline" size="icon">
                              <Mic className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <Button
                            variant={chatwootSendMode === "now" ? "default" : "outline"}
                            onClick={() => setChatwootSendMode("now")}
                          >
                            Enviar agora
                          </Button>
                          <Button
                            variant={chatwootSendMode === "schedule" ? "default" : "outline"}
                            onClick={() => setChatwootSendMode("schedule")}
                          >
                            Agendar mensagem
                          </Button>
                          {chatwootSendMode === "schedule" && (
                            <Input
                              type="datetime-local"
                              value={chatwootScheduleAt}
                              onChange={(e) => setChatwootScheduleAt(e.target.value)}
                              className="max-w-xs"
                            />
                          )}
                        </div>
                        <div className="flex items-center gap-2 justify-end">
                          <Button onClick={confirmChatwoot}>Confirmar</Button>
                          <Button
                            variant="outline"
                            onClick={() => {
                              setChatwootMessage("")
                              setChatwootScheduleAt("")
                              setChatwootSendMode("now")
                            }}
                          >
                            Cancelar
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="rounded-lg border bg-card p-6">
                    <div className="font-semibold mb-3">Histórico</div>
                    <div className="space-y-3">
                      {detailsHistory.length === 0 ? (
                        <div className="text-sm text-muted-foreground">Sem histórico</div>
                      ) : (
                        detailsHistory.map((h, idx) => (
                          <div key={idx} className="flex items-center justify-between">
                            <span className="text-sm">
                              {h.type === "activity" ? "Atividade" : "Chatwoot"} — {h.status}
                            </span>
                            <span className="text-xs text-muted-foreground">{h.at}</span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
 
        {selectedBoardId && view === "calendar" && (
          <div className="rounded-lg border bg-card p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="font-semibold">Calendário</div>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={() => setCalendarDate(new Date())}>Hoje</Button>
                <Button variant="outline" size="icon" onClick={() => setCalendarDate(addDays(calendarDate, -7))}>
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="icon" onClick={() => setCalendarDate(addDays(calendarDate, 7))}>
                  <ChevronRight className="h-4 w-4" />
                </Button>
                <span className="text-sm text-muted-foreground ml-2">
                  {format(startOfWeek(calendarDate, { weekStartsOn: 0 }), "d MMM", { locale: ptBR })} – {format(addDays(startOfWeek(calendarDate, { weekStartsOn: 0 }), 6), "d MMM", { locale: ptBR })}
                </span>
              </div>
            </div>
            {(() => {
              const hourStart = 7
              const hourEnd = 21
              const rowH = 56
              const totalH = (hourEnd - hourStart) * rowH
              const weekStart = startOfWeek(calendarDate, { weekStartsOn: 0 })
              const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))
              return (
                <div className="w-full border rounded-md overflow-hidden">
                  <div className="grid grid-cols-8 border-b">
                    <div className="px-2 py-2 text-xs text-muted-foreground">GMT-03</div>
                    {days.map((d, i) => (
                      <div key={i} className="px-2 py-2 text-xs font-medium capitalize">
                        {format(d, "EEE", { locale: ptBR })} {format(d, "d")}
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-8">
                    <div className="border-r">
                      {Array.from({ length: hourEnd - hourStart }, (_, i) => (
                        <div key={i} className="h-[56px] border-b px-2 text-[11px] text-muted-foreground flex items-start">
                          {String(hourStart + i).padStart(2, "0")}:00
                        </div>
                      ))}
                    </div>
                    {days.map((d, di) => {
                      const dayEvents = calendarEvents.filter((ev) => {
                        try {
                          const st = parseISO(ev.start)
                          return st.getFullYear() === d.getFullYear() && st.getMonth() === d.getMonth() && st.getDate() === d.getDate()
                        } catch { return false }
                      })
                      return (
                        <div key={di} className="border-l border-b relative" style={{ height: totalH }}>
                          {dayEvents.map((ev, ei) => {
                            const st = parseISO(ev.start)
                            const en = parseISO(ev.end)
                            const startMin = st.getHours() * 60 + st.getMinutes()
                            const top = Math.max(0, (startMin - hourStart * 60) * (rowH / 60))
                            const durMin = Math.max(30, differenceInMinutes(en, st))
                            const height = Math.min(totalH - top, durMin * (rowH / 60))
                            return (
                              <div
                                key={ei}
                                className="absolute left-2 right-2 rounded-md bg-muted text-[11px] px-2 py-1"
                                style={{ top, height }}
                                title={`${format(st, "HH:mm")} - ${format(en, "HH:mm")}`}
                              >
                                <div className="font-medium truncate">{ev.title}</div>
                                <div className="text-muted-foreground truncate">{format(st, "HH:mm")} – {format(en, "HH:mm")}</div>
                                {ev.inbox && <div className="mt-1 text-muted-foreground truncate">{ev.inbox}</div>}
                              </div>
                            )
                          })}
                        </div>
                      )
                    })}
                  </div>
                </div>
              )
            })()}
          </div>
        )}

        <Dialog open={lostDialogOpen} onOpenChange={setLostDialogOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Marcar como perdido</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-2">
              <div className="grid gap-2">
                <Label>Estágio</Label>
                <Select
                  value={lostStageId || detailsCard?.columnId || ""}
                  onValueChange={(v) => setLostStageId(v)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o estágio" />
                  </SelectTrigger>
                  <SelectContent>
                    {columns.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label>Motivo de perda</Label>
                <Input
                  value={lostReason}
                  onChange={(e) => setLostReason(e.target.value)}
                  placeholder="Motivo de perda"
                />
              </div>
            </div>
            <DialogFooter>
              <Button onClick={confirmLost} disabled={lostSaving}>
                Marcar como perdido
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

         <Dialog open={renameDialogOpen} onOpenChange={setRenameDialogOpen}>
           <DialogContent className="max-w-md">
             <DialogHeader>
               <DialogTitle>Renomear estágios</DialogTitle>
             </DialogHeader>
             <div className="grid gap-4 py-4">
               <div className="grid gap-2">
                 <Label>Colunas</Label>
                 <div className="max-h-[300px] overflow-y-auto flex flex-col gap-2">
                   {renameColumns.map((col, index) => (
                     <div key={col.id} className="flex items-center gap-2">
                       <Input
                         value={col.name}
                         onChange={(e) => {
                           const next = [...renameColumns]
                           next[index] = { ...next[index], name: e.target.value }
                           setRenameColumns(next)
                         }}
                         placeholder={`Coluna ${index + 1}`}
                       />
                       <Button
                         variant="ghost"
                         size="icon"
                         onClick={() => handleDeleteColumnFromRename(col.id)}
                         disabled={renameColumns.length <= 1}
                       >
                         <Trash2 className="h-4 w-4 text-muted-foreground" />
                       </Button>
                     </div>
                   ))}
                 </div>
                 <Button
                   variant="outline"
                   size="sm"
                   className="w-full mt-2"
                   onClick={handleAddColumnFromRename}
                 >
                   <Plus className="mr-2 h-4 w-4" /> Adicionar estágio
                 </Button>
               </div>
             </div>
             <DialogFooter>
               <Button variant="outline" onClick={() => setRenameDialogOpen(false)}>
                 Cancelar
               </Button>
               <Button onClick={handleSaveRenameColumns} disabled={renameSaving}>
                 Salvar
               </Button>
             </DialogFooter>
           </DialogContent>
         </Dialog>
 
         <Sheet open={!!editingCard} onOpenChange={(open) => !open && setEditingCard(null)}>
           <SheetContent className="flex flex-col gap-4">
             <SheetHeader>
               <SheetTitle>Editar card</SheetTitle>
             </SheetHeader>
             <div className="grid flex-1 auto-rows-min gap-6">
               <div className="grid gap-2">
                 <Label htmlFor="edit-title">Título do card</Label>
                 <Input
                   id="edit-title"
                   value={editTitle}
                   onChange={(e) => setEditTitle(e.target.value)}
                 />
               </div>
               <div className="grid gap-2">
                 <Label>Contato</Label>
                 <Select
                   value={editContactId === "" ? "none" : editContactId}
                   onValueChange={(v) => setEditContactId(v === "none" ? "" : v)}
                 >
                   <SelectTrigger>
                     <SelectValue placeholder="Sem contato" />
                   </SelectTrigger>
                   <SelectContent>
                     <SelectItem value="none">Sem contato</SelectItem>
                     {contacts.map((c) => (
                       <SelectItem key={c.id} value={c.id}>
                         {c.name}
                       </SelectItem>
                     ))}
                   </SelectContent>
                 </Select>
               </div>
               <div className="grid gap-2">
                 <Label>Status / Prioridade</Label>
                 <Select
                     value={editPriority || "none"}
                     onValueChange={(v) => setEditPriority(v === "none" ? null : v)}
                 >
                     <SelectTrigger>
                         <SelectValue placeholder="Selecione..." />
                     </SelectTrigger>
                     <SelectContent>
                         <SelectItem value="none">Sem status</SelectItem>
                         <SelectItem value="Ganho">Ganho</SelectItem>
                         <SelectItem value="Pedido">Pedido</SelectItem>
                     </SelectContent>
                 </Select>
               </div>
               <div className="grid gap-2">
                 <Label>Etiqueta</Label>
                 {(() => {
                   const t = getContactTagForCard(editContactId || null)
                   if (t) {
                     return (
                       <Badge
                         className="text-[10px] w-fit border-0"
                         style={{ backgroundColor: t.color, color: "#fff" }}
                       >
                         {t.name}
                       </Badge>
                     )
                   }
                   return (
                     <Badge variant="secondary" className="text-[10px] w-fit">
                       Sem etiqueta
                     </Badge>
                   )
                 })()}
               </div>
             </div>
             <SheetFooter>
               <Button onClick={saveEditCard}>Salvar</Button>
               <SheetClose asChild>
                 <Button variant="outline">Fechar</Button>
               </SheetClose>
             </SheetFooter>
           </SheetContent>
         </Sheet>
 
         <Dialog open={!!tagDialogColumnId} onOpenChange={(open) => !open && setTagDialogColumnId(null)}>
           <DialogContent>
             <DialogHeader>
               <DialogTitle>Importar leads da etiqueta</DialogTitle>
             </DialogHeader>
             <div className="flex flex-col gap-1">
               <Button
                 variant={selectedTagIdForDialog === "" ? "default" : "outline"}
                 size="sm"
                 className="justify-start"
                 onClick={() => setSelectedTagIdForDialog("")}
               >
                 Sem etiqueta
               </Button>
               {tags.map((tag) => (
                 <Button
                   key={tag.id}
                   variant={selectedTagIdForDialog === tag.id ? "default" : "outline"}
                   size="sm"
                   className="justify-start"
                   onClick={() => setSelectedTagIdForDialog(tag.id)}
                 >
                   {tag.name}
                 </Button>
               ))}
             </div>
             <DialogFooter>
               <div className="flex gap-2 ml-auto">
                 <Button onClick={handleConfirmImport}>Importar</Button>
                 <Button variant="outline" onClick={() => setTagDialogColumnId(null)}>
                   Fechar
                 </Button>
               </div>
             </DialogFooter>
           </DialogContent>
         </Dialog>
 
         {!selectedBoardId && (
           <div className="py-6 text-sm text-muted-foreground">
             Crie ou selecione um board para começar.
           </div>
         )}
 
         {selectedBoardId && view === "list" && (
           <div className="rounded-lg border bg-background">
             <Table>
               <TableHeader>
                 <TableRow>
                   <TableHead>Contato</TableHead>
                   <TableHead>Estágio</TableHead>
                   <TableHead>Etiqueta</TableHead>
                   <TableHead>Card</TableHead>
                 </TableRow>
               </TableHeader>
               <TableBody>
                 {listRows.length === 0 ? (
                   <TableRow>
                     <TableCell colSpan={4} className="text-center text-muted-foreground">
                       Sem registros
                     </TableCell>
                   </TableRow>
                 ) : (
                   listRows.map((row) => (
                     <TableRow key={row.id}>
                       <TableCell>{row.contact}</TableCell>
                       <TableCell>{row.stage}</TableCell>
                       <TableCell>{row.tag}</TableCell>
                       <TableCell className="font-medium">{row.name}</TableCell>
                     </TableRow>
                   ))
                 )}
               </TableBody>
             </Table>
           </div>
         )}
 
        {selectedBoardId && view === "board" && (
           <DragDropContext onDragStart={onDragStart} onDragEnd={onDragEnd}>
             <Droppable droppableId="board" direction="horizontal" type="COLUMN">
               {(boardProvided) => (
                 <BoardContainer ref={boardProvided.innerRef} {...boardProvided.droppableProps}>
                   {columns.map((column, columnIndex) => {
                     const items = cardsByColumn[column.id] || []
                     return (
                       <Draggable draggableId={column.id} index={columnIndex} key={column.id}>
                         {(columnProvided) => (
                           <Column ref={columnProvided.innerRef} {...columnProvided.draggableProps}>
                            <AccentBar style={{ background: seededGradient(column.id) }} />
                             <ColumnHeader {...columnProvided.dragHandleProps}>
                               <div className="flex items-center gap-2">
                                <span className="truncate font-semibold text-sm">{column.name}</span>
                                 <span className="flex items-center justify-center rounded-full bg-slate-100 px-2 h-5 text-[10px] font-medium text-slate-500">
                                   {items.length}
                                 </span>
                               </div>
                               <div className="flex items-center gap-1">
                                 <Button 
                                     variant="ghost" 
                                     size="icon" 
                                     className="h-6 w-6 text-muted-foreground hover:bg-slate-100 hover:text-foreground rounded-full"
                                     onClick={() => setCardInputs(prev => ({ ...prev, [column.id]: "" }))}
                                 >
                                     <Plus className="h-4 w-4" />
                                 </Button>
                                 <DropdownMenu>
                                   <DropdownMenuTrigger asChild>
                                     <Button
                                       variant="ghost"
                                       size="icon"
                                       className="h-6 w-6 text-muted-foreground hover:bg-slate-100 hover:text-foreground rounded-full"
                                     >
                                       <MoreHorizontal className="h-4 w-4" />
                                     </Button>
                                   </DropdownMenuTrigger>
                                   <DropdownMenuContent align="end" className="w-56">
                                    <DropdownMenuItem onClick={() => handleOpenImportDialog(column.id)}>
                                      Importar leads da etiqueta
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem onClick={() => updateColumnConfig(column.id, "won")}>
                                      <div className="mr-2 w-4 h-4 flex items-center justify-center">
                                        {columnConfig[column.id] === "won" && <Check className="h-3 w-3" />}
                                      </div>
                                      Definir como Ganho
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => updateColumnConfig(column.id, "lost")}>
                                      <div className="mr-2 w-4 h-4 flex items-center justify-center">
                                        {columnConfig[column.id] === "lost" && <Check className="h-3 w-3" />}
                                      </div>
                                      Definir como Perda
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => updateColumnConfig(column.id, "free")}>
                                      <div className="mr-2 w-4 h-4 flex items-center justify-center">
                                        {(!columnConfig[column.id] || columnConfig[column.id] === "free") && <Check className="h-3 w-3" />}
                                      </div>
                                      Livre
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem
                                      className="text-red-600"
                                      onClick={() => handleDeleteColumn(column.id)}
                                    >
                                      Deletar container
                                    </DropdownMenuItem>
                                  </DropdownMenuContent>
                                 </DropdownMenu>
                               </div>
                             </ColumnHeader>
                             <Droppable droppableId={column.id} isCombineEnabled={isCombineEnabled}>
                               {(provided) => (
                                 <List
                                   ref={provided.innerRef}
                                   {...provided.droppableProps}
                                   onClick={(event) => {
                                     const target = event.target as HTMLElement
                                     if (target.closest('[data-card="true"]')) return
                                     setSelectedCardIds(new Set())
                                   }}
                                 >
                                   {items.map((item, index) => (
                                     <Draggable draggableId={item.id} index={index} key={item.id}>
                                       {(dragProvided, dragSnapshot) => (
                                         <ContextMenu>
                                           <ContextMenuTrigger asChild>
                                             <Item
                                               ref={dragProvided.innerRef}
                                               {...dragProvided.draggableProps}
                                               {...dragProvided.dragHandleProps}
                                               $selected={selectedCardIds.has(item.id)}
                                               onClick={(event) => handleCardSelect(event, item.id, column.id, items)}
                                              onDoubleClick={(e) => {
                                                e.stopPropagation()
                                                openDetailsCard(item, column.id)
                                              }}
                                               data-card="true"
                                               style={{
                                                 ...dragProvided.draggableProps.style,
                                                 opacity: dragSnapshot.isDragging ? 0.8 : 1,
                                               }}
                                             >
                                              <Content>
                                                <CardTitle className="text-sm font-semibold text-slate-900">{item.content}</CardTitle>
                                                <div className="mt-2 h-px bg-slate-200" />
                                               <div className="flex items-center justify-between mt-2">
                                                 <button
                                                   type="button"
                                                   className="inline-flex items-center gap-2 text-sm text-slate-700 hover:text-slate-900 focus:outline-none select-none min-w-0 flex-1 text-left"
                                                   onClick={(e) => {
                                                     e.stopPropagation()
                                                     openEditCard(item, column.id)
                                                   }}
                                                   onMouseDown={(e) => e.stopPropagation()}
                                                 >
                                                   <User className="h-4 w-4 opacity-70 shrink-0" />
                                                   <span className="whitespace-normal break-words overflow-hidden">
                                                     {getContactName(item.contact_id || null)}
                                                   </span>
                                                 </button>
                                                 <button
                                                   type="button"
                                                   className="inline-flex items-center justify-center h-6 w-6 rounded-full hover:bg-slate-100 text-slate-700 focus:outline-none select-none"
                                                   title="Última conversa"
                                                   onClick={(e) => {
                                                     e.stopPropagation()
                                                     handleOpenChatwoot(item)
                                                   }}
                                                   onMouseDown={(e) => e.stopPropagation()}
                                                 >
                                                   <MessageCircle className="h-4 w-4 opacity-70" />
                                                 </button>
                                               </div>
                                               <div className="mt-3 flex flex-wrap items-center gap-2">
                                                   {item.priority && (
                                                       <Badge 
                                                           variant="outline" 
                                                           className={`text-[10px] h-5 border-0 ${
                                                               item.priority === "Ganho" ? "bg-green-100 text-green-700 hover:bg-green-100" : 
                                                               item.priority === "Pedido" ? "bg-blue-100 text-blue-700 hover:bg-blue-100" : 
                                                               "bg-slate-100 text-slate-700"
                                                           }`}
                                                       >
                                                           {item.priority}
                                                       </Badge>
                                                   )}
                                                   {(() => {
                                                     const t = getContactTagForCard(item.contact_id || null)
                                                     if (t) {
                                                       return (
                                                         <Badge
                                                           className="text-[10px] w-fit border-0"
                                                           style={{
                                                             backgroundColor: t.color,
                                                             color: "#fff",
                                                           }}
                                                         >
                                                           {t.name}
                                                         </Badge>
                                                       )
                                                     }
                                                     return (
                                                       <Badge variant="secondary" className="text-[10px] w-fit">
                                                         Sem etiqueta
                                                       </Badge>
                                                     )
                                                   })()}
                                                 </div>
                                               </Content>
                                             </Item>
                                           </ContextMenuTrigger>
                                           <ContextMenuContent className="w-56">
                                             <ContextMenuItem onSelect={() => openEditCard(item, column.id)}>
                                               Editar card
                                             </ContextMenuItem>
                                            <ContextMenuItem onSelect={() => markCardAsWonFromMenu(item.id, column.id)}>
                                              Marcar como ganho
                                            </ContextMenuItem>
                                            <ContextMenuItem onSelect={() => openLostDialogForCard(item, column.id)}>
                                              Marcar como perdido
                                            </ContextMenuItem>
                                             <ContextMenuSeparator />
                                             <ContextMenuItem
                                               className="text-red-600"
                                               onSelect={() => handleDeleteFromContext(item.id, column.id)}
                                             >
                                               {selectedCardIds.size > 1 && selectedCardIds.has(item.id)
                                                 ? `Excluir ${selectedCardIds.size} selecionados`
                                                 : "Excluir card"}
                                             </ContextMenuItem>
                                           </ContextMenuContent>
                                         </ContextMenu>
                                       )}
                                     </Draggable>
                                   ))}
                                   {provided.placeholder}
                                   <div className="mt-2">
                                     {(!cardInputs[column.id] && cardInputs[column.id] !== "") ? (
                                      <Button 
                                         variant="ghost" 
                                        className="w-full justify-start text-muted-foreground h-auto py-2 px-2 font-normal hover:bg-slate-200 select-none"
                                         onClick={() => setCardInputs(prev => ({ ...prev, [column.id]: "" }))}
                                       >
                                         <Plus className="mr-2 h-4 w-4" /> Adicionar card
                                       </Button>
                                     ) : (
                                       <div className="flex flex-col gap-2">
                                         <Input
                                           autoFocus
                                           placeholder="Título do card..."
                                           value={cardInputs[column.id] || ""}
                                           onChange={(e) =>
                                             setCardInputs((prev) => ({
                                               ...prev,
                                               [column.id]: e.target.value,
                                             }))
                                           }
                                           onKeyDown={(e) => {
                                             if (e.key === "Enter") handleAddCard(column.id)
                                             if (e.key === "Escape") {
                                                 const newInputs = { ...cardInputs }
                                                 delete newInputs[column.id]
                                                 setCardInputs(newInputs)
                                             }
                                           }}
                                           disabled={isLoading}
                                           className="bg-white"
                                         />
                                         <div className="flex gap-2">
                                             <Button
                                               size="sm"
                                               onClick={() => handleAddCard(column.id)}
                                               disabled={isLoading || !(cardInputs[column.id] || "").trim()}
                                             >
                                               Adicionar
                                             </Button>
                                             <Button size="sm" variant="ghost" onClick={() => {
                                                 const newInputs = { ...cardInputs }
                                                 delete newInputs[column.id]
                                                 setCardInputs(newInputs)
                                             }}>Cancelar</Button>
                                         </div>
                                       </div>
                                     )}
                                   </div>
                                 </List>
                               )}
                             </Droppable>
                           </Column>
                         )}
                       </Draggable>
                     )
                   })}
                   {boardProvided.placeholder}
                 </BoardContainer>
               )}
             </Droppable>
           </DragDropContext>
         )}
       </div>
     </div>
   )
 }
