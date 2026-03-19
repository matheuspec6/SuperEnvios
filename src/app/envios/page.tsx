"use client"

import * as React from "react"
import { 
  Plus, 
  Trash2, 
  Search,
  MoreHorizontal,
  RefreshCw,
  Download,
  Eye,
  Filter,
  FileSpreadsheet,
  ArrowUpDown,
  ChevronUp,
  ChevronDown,
  RotateCcw
} from "lucide-react"
import { useRouter } from "next/navigation"
import * as XLSX from "xlsx"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableFooter,
  TableRow,
} from "@/components/ui/table"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuCheckboxItem,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu"
import { campaignService } from "@/features/campaigns/services/campaign.service"
import { contactService } from "@/features/contacts/services/contact.service"
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogTrigger 
} from "@/components/ui/dialog"
import { 
  Tabs, 
  TabsList, 
  TabsTrigger, 
  TabsContent 
} from "@/components/ui/tabs"
import { supabase } from "@/lib/supabase"
import LoaderOne from "@/components/ui/loader-one"

export default function EnviosPage() {
  const router = useRouter()
  const [campaigns, setCampaigns] = React.useState<any[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [selectedCampaigns, setSelectedCampaigns] = React.useState<string[]>([])
  const [lastSelectedCampaignIndex, setLastSelectedCampaignIndex] = React.useState<number | null>(null)
  const shiftPressedCampaignRef = React.useRef(false)
  const [debugOpen, setDebugOpen] = React.useState(false)
  const [debugCampaign, setDebugCampaign] = React.useState<any | null>(null)
  const [queueCounts, setQueueCounts] = React.useState<any | null>(null)
  const [queueJobs, setQueueJobs] = React.useState<any[]>([])
  const [redisStatus, setRedisStatus] = React.useState<{ ok: boolean, message: string } | null>(null)
  const [supabaseStatus, setSupabaseStatus] = React.useState<{ ok: boolean, message: string } | null>(null)
  const [instances, setInstances] = React.useState<any[]>([])
  const [progress, setProgress] = React.useState<{ erro: number, enviando: number, enviado: number } | null>(null)
  const [queueVerify, setQueueVerify] = React.useState<any | null>(null)
  const [isRetryingQueues, setIsRetryingQueues] = React.useState(false)
  const tz = "America/Sao_Paulo"
  const [deactivateId, setDeactivateId] = React.useState<string | null>(null)
  const [deleteId, setDeleteId] = React.useState<string | null>(null)
  const [bulkDeleteOpen, setBulkDeleteOpen] = React.useState(false)
  const [selectedJob, setSelectedJob] = React.useState<any | null>(null)
  const [statusFilter, setStatusFilter] = React.useState<string[]>([])
  const [textFilter, setTextFilter] = React.useState("")
  const [campaignSort, setCampaignSort] = React.useState<{ key: string, direction: "asc" | "desc" } | null>(null)
  const [selectedLeads, setSelectedLeads] = React.useState<any[]>([])
  const [selectedLeadKeys, setSelectedLeadKeys] = React.useState<string[]>([])
  const [leadsLoading, setLeadsLoading] = React.useState(false)
  const [leadTextFilter, setLeadTextFilter] = React.useState("")
  const [campaignDateStart, setCampaignDateStart] = React.useState("")
  const [campaignDateEnd, setCampaignDateEnd] = React.useState("")
  const [leadSort, setLeadSort] = React.useState<{ key: string, direction: "asc" | "desc" } | null>(null)
  const [leadsRefreshKey, setLeadsRefreshKey] = React.useState(0)
  const [lastAutoRefreshAt, setLastAutoRefreshAt] = React.useState<number | null>(null)
  const [tagsById, setTagsById] = React.useState<Map<string, string>>(new Map())
  const [leadColumnVisibility, setLeadColumnVisibility] = React.useState({
    nome: true,
    tag: true,
    interagiu: true,
    canal: true,
    instancia: true,
    visualizou: true,
  })

  const [createTagOpen, setCreateTagOpen] = React.useState(false)
  const [newTagName, setNewTagName] = React.useState("")
  const [isCreatingTag, setIsCreatingTag] = React.useState(false)

  const loadDebug = async (c: any) => {
    setDebugCampaign(c)
    setDebugOpen(true)
    try {
      const statsRes = await fetch(`/api/queue/stats?campaignId=${c.id}`)
      const stats = await statsRes.json()
      setQueueCounts(stats)
    } catch (e) {
      setQueueCounts(null)
    }
    try {
      const verifyRes = await fetch(`/api/queue/stats`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ campaignId: c.id, action: "verify" })
      })
      const verify = await verifyRes.json()
      setQueueVerify(verify)
      try {
        await fetchCampaigns()
      } catch {}
    } catch {
      setQueueVerify(null)
    }
    try {
      const jobsRes = await fetch(`/api/queue/jobs?campaignId=${c.id}&limit=200`)
      const jobs = await jobsRes.json()
      setQueueJobs(jobs.jobs || [])
      const js = jobs.jobs || []
      const erro = js.filter((j: any) => j.status === "failed").length
      const enviando = js.filter((j: any) => j.status === "waiting" || j.status === "active" || j.status === "delayed").length
      const enviado = js.filter((j: any) => j.status === "completed").length
      setProgress({ erro, enviando, enviado })
    } catch {
      setQueueJobs([])
      setProgress({ erro: 0, enviando: 0, enviado: 0 })
    }
    try {
      const pingRes = await fetch(`/api/queue/ping?campaignId=${c.id}`)
      const ping = await pingRes.json()
      setRedisStatus({ ok: !!ping.ok, message: ping.ok ? "Redis OK" : (ping.error || "Falha") })
    } catch (e: any) {
      setRedisStatus({ ok: false, message: e?.message || "Falha" })
    }
    try {
      const instRes = await fetch("/api/instances?provider=uazapi", { cache: "no-store" })
      const instJson = await instRes.json()
      setInstances(Array.isArray(instJson.instances) ? instJson.instances : [])
    } catch {
      setInstances([])
    }
    try {
      const healthRes = await fetch("/api/hello", { cache: "no-store" })
      const health = await healthRes.json()
      const ok = !!health?.supabase?.ok
      const msg = ok ? "Supabase OK" : (health?.supabase?.error || "Falha")
      setSupabaseStatus({ ok, message: msg })
    } catch (e: any) {
      setSupabaseStatus({ ok: false, message: e?.message || "Falha" })
    }
  }

  const fetchCampaigns = async (silent = false, opts?: { syncQueue?: boolean, syncScope?: "active" | "all" }) => {
    if (!silent) setIsLoading(true)
    try {
      let data = await campaignService.getCampaigns()
      if (opts?.syncQueue) {
        const idsToSync = (Array.isArray(data) ? data : [])
          .filter((c: any) => {
            const st = String(c?.status || "").toLowerCase().trim()
            if (opts?.syncScope === "all") return !["excluido", "deleted"].includes(st)
            return st === "agendado" || st === "processando"
          })
          .map((c: any) => c.id)
          .filter(Boolean)
        if (idsToSync.length) {
          const runOne = async (campaignId: string) => {
            try {
              await fetch(`/api/queue/stats`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ campaignId, action: "verify", limit: 2000 }),
              })
            } catch {}
          }
          const batchSize = 5
          for (let i = 0; i < idsToSync.length; i += batchSize) {
            const batch = idsToSync.slice(i, i + batchSize)
            await Promise.all(batch.map(runOne))
          }
          data = await campaignService.getCampaigns()
        }
      }
      const ids = (Array.isArray(data) ? data : []).map((c: any) => c.id)
      const { data: stats } = await supabase
        .from("campaign_stats")
        .select("*")
      const map = new Map<string, any>()
      if (Array.isArray(stats)) {
        for (const s of stats) map.set(s.campaign_id, s)
      }
      const phoneToCampaignIds = new Map<string, Set<string>>()
      if (ids.length) {
        try {
          const { data: leadPhones } = await supabase
            .from("leads")
            .select("campaign_id, phone")
            .in("campaign_id", ids)
            .limit(100000)
          if (Array.isArray(leadPhones)) {
            for (const l of leadPhones as any[]) {
              const cid = String(l.campaign_id || "")
              const phone = String(l.phone || "").replace(/\D+/g, "")
              if (!cid || !phone) continue
              let set = phoneToCampaignIds.get(phone)
              if (!set) {
                set = new Set<string>()
                phoneToCampaignIds.set(phone, set)
              }
              set.add(cid)
            }
          }
        } catch {}
      }
      const readsByCampaign = new Map<string, number>()
      const phoneKeys = Array.from(phoneToCampaignIds.keys())
      if (ids.length) {
        try {
          // Changed from fetch-and-count to just fetch-unique-phones-per-campaign
          // We want unique reads per campaign.
          // The previous code was: readsByCampaign.set(id, (readsByCampaign.get(id) || 0) + 1) for EVERY row.
          // Now we use a Set to track unique (campaign_id, phone) pairs.
          
          const uniqueReads = new Set<string>()
          
          // 1. Reads with explicit campaign_id
          const { data: reads } = await supabase
            .from("messages_update")
            .select("campaign_id, phone, state")
            .in("campaign_id", ids)
            .eq("state", "Read")
            .limit(100000)
            
          if (Array.isArray(reads)) {
            for (const r of reads as any[]) {
              const id = String(r.campaign_id || "")
              const phone = String(r.phone || "").replace(/\D+/g, "")
              if (!id || !phone) continue
              uniqueReads.add(`${id}:${phone}`)
            }
          }
          
          // 2. Reads without campaign_id (inferred)
          if (phoneKeys.length) {
             const { data: readsNull } = await supabase
                .from("messages_update")
                .select("campaign_id, phone, state")
                .is("campaign_id", null)
                .eq("state", "Read")
                .in("phone", phoneKeys)
                .limit(100000)
             
             if (Array.isArray(readsNull)) {
                for (const r of readsNull as any[]) {
                  const phone = String(r.phone || "").replace(/\D+/g, "")
                  if (!phone) continue
                  const set = phoneToCampaignIds.get(phone)
                  // Only infer if phone belongs to EXACTLY one campaign in the current view
                  if (!set || set.size !== 1) continue
                  const id = Array.from(set)[0]
                  uniqueReads.add(`${id}:${phone}`)
                }
             }
          }

          // Count unique reads per campaign
          for (const key of uniqueReads) {
              const [cid] = key.split(":")
              readsByCampaign.set(cid, (readsByCampaign.get(cid) || 0) + 1)
          }

        } catch {}
      }
      const interactionPhonesByCampaign = new Map<string, Set<string>>()
      if (ids.length) {
        try {
          const { data: interactions } = await supabase
            .from("webhook_teste2_messages")
            .select("campaign_id, phone, vote")
            .in("campaign_id", ids)
            .not("vote", "is", null)
            .limit(100000)
          if (Array.isArray(interactions)) {
            for (const i of interactions as any[]) {
              const phone = String(i.phone || "").replace(/\D+/g, "")
              let id = String(i.campaign_id || "")
              if (!id && phone) {
                const set = phoneToCampaignIds.get(phone)
                if (set && set.size === 1) {
                  id = Array.from(set)[0]
                }
              }
              if (!id || !phone) continue
              let set = interactionPhonesByCampaign.get(id)
              if (!set) {
                set = new Set<string>()
                interactionPhonesByCampaign.set(id, set)
              }
              set.add(phone)
            }
          }
        } catch {}
      }
      const now = Date.now()
      const enrichedData = data
        .map((c: any) => {
          const s = map.get(c.id)
          const statusNormalizado = c.status === "deleted" ? "excluido" : c.status
          const enviados = s ? Number(s.sent_count || 0) : 0
          const erros = s ? Number(s.failed_count || 0) : 0
          const pending = s ? Number(s.pending_count || 0) : 0
          const scheduled = s ? Number(s.scheduled_count || 0) : 0
          const leadCount = s ? Number(s.total_leads || 0) : (c.leads && c.leads[0] ? c.leads[0].count : 0)
          const scheduleStart = (c?.settings && c.settings.schedule_start) || c.start_date
          const scheduleEnd = (c?.settings && c.settings.schedule_end) || c.end_date
          const startMs = scheduleStart ? new Date(scheduleStart).getTime() : null
          const endMs = scheduleEnd ? new Date(scheduleEnd).getTime() : null
          const remaining = pending + scheduled
          let derivedStatus = statusNormalizado
          if (!["cancelado", "excluido"].includes(statusNormalizado)) {
            if (remaining === 0 && (statusNormalizado === "agendado" || statusNormalizado === "processando")) {
              derivedStatus = "concluido"
            } else if (remaining > 0 && statusNormalizado === "concluido") {
              derivedStatus = "falhou"
            } else if (startMs && now < startMs && (statusNormalizado === "processando" || statusNormalizado === "concluido")) {
              derivedStatus = "falhou"
            } else if (endMs && now > endMs && (statusNormalizado === "agendado" || statusNormalizado === "processando")) {
              derivedStatus = "falhou"
            }
          }
          return {
            ...c,
            status: derivedStatus,
            veiculacao: derivedStatus,
            enviados,
            erros,
            leadCount,
            visualizacoes: readsByCampaign.get(c.id) || 0,
            interacoes: interactionPhonesByCampaign.get(c.id)?.size || 0,
          }
        })
      setCampaigns(enrichedData)
    } catch (error) {
      console.error("Erro ao buscar campanhas:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const formatEpoch = (ms?: number, delay?: number, finishedOn?: number, processedOn?: number, status?: string) => {
    if (!ms) return "-"
    try {
      // Se completado ou falhou, usar finishedOn
      if (finishedOn && (status === "completed" || status === "failed")) {
          return new Date(finishedOn).toLocaleString("pt-BR", { timeZone: tz })
      }
      
      // Se ativo, usar processedOn
      if (processedOn && status === "active") {
          return new Date(processedOn).toLocaleString("pt-BR", { timeZone: tz })
      }

      // Se esperando ou delayed, calcular previsão
      if (status === "waiting" || status === "delayed") {
          const scheduledTime = ms + (delay || 0)
          const date = new Date(scheduledTime)
          // Se for futuro, indicar que é previsão
          if (date > new Date()) {
              return `Previsto: ${date.toLocaleString("pt-BR", { timeZone: tz })}`
          }
          return date.toLocaleString("pt-BR", { timeZone: tz })
      }

      return new Date(ms).toLocaleString("pt-BR", { timeZone: tz })
    } catch {
      return new Date(ms).toLocaleString("pt-BR")
    }
  }

  const viewProgress = () => {
    const js = queueJobs || []
    const erro = js.filter((j: any) => j.status === "failed").length
    const enviando = js.filter((j: any) => j.status === "waiting" || j.status === "active" || j.status === "delayed").length
    const enviado = js.filter((j: any) => j.status === "completed").length
    setProgress({ erro, enviando, enviado })
  }

  const handleRetryCampaign = async (campaign?: any) => {
    const target = campaign || debugCampaign
    if (!target) return
    const confirm = window.confirm("Isso criará uma nova campanha apenas com os leads que falharam, estão pendentes ou agendados. Deseja continuar?")
    if (!confirm) return

    try {
        const { leads, originalName } = await campaignService.getRetryLeads(target.id)
        if (debugOpen) setDebugOpen(false)
        
        try {
            localStorage.setItem("selectedLeads", JSON.stringify(leads))
            localStorage.setItem("selectedCampaignName", `${originalName} - Retry`)
        } catch {}
        
        router.push("/envios/novo")
    } catch (e: any) {
        console.error(e)
        alert(`Erro ao tentar novamente: ${e.message}`)
    }
  }

  const handleRetryQueues = async () => {
    if (!debugCampaign) return
    setIsRetryingQueues(true)
    try {
      await fetch(`/api/queue/stats`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ campaignId: debugCampaign.id, action: "retry" })
      })
      await fetchCampaigns()
      await loadDebug(debugCampaign)
    } catch {
    } finally {
      setIsRetryingQueues(false)
    }
  }

  React.useEffect(() => {
    fetchCampaigns(false, { syncQueue: true, syncScope: "all" })
  }, [])

  React.useEffect(() => {
    let canceled = false
    const loadTags = async () => {
      try {
        const { data } = await supabase.from("tags").select("id,name").limit(1000)
        if (!canceled && Array.isArray(data)) {
          const map = new Map<string, string>()
          for (const t of data as any[]) {
            const id = String(t.id || "")
            const name = String(t.name || "").trim()
            if (id) map.set(id, name || id)
          }
          setTagsById(map)
        }
      } catch {}
    }
    loadTags()
    return () => {
      canceled = true
    }
  }, [])

  const refreshDebounceRef = React.useRef<number | null>(null)
  const refreshInFlightRef = React.useRef(false)
  const refreshPendingRef = React.useRef(false)
  React.useEffect(() => {
    let disposed = false
    const runRefresh = async () => {
      if (disposed) return
      if (refreshInFlightRef.current) return
      refreshPendingRef.current = false
      refreshInFlightRef.current = true
      try {
        await fetchCampaigns(true, { syncQueue: true })
        setLeadsRefreshKey((v) => v + 1)
        setLastAutoRefreshAt(Date.now())
      } finally {
        refreshInFlightRef.current = false
        if (refreshPendingRef.current && !disposed) {
          if (refreshDebounceRef.current) window.clearTimeout(refreshDebounceRef.current)
          refreshDebounceRef.current = window.setTimeout(() => {
            refreshDebounceRef.current = null
            void runRefresh()
          }, 500)
        }
      }
    }
    const handler = () => {
      refreshPendingRef.current = true
      if (refreshDebounceRef.current) return
      refreshDebounceRef.current = window.setTimeout(() => {
        refreshDebounceRef.current = null
        void runRefresh()
      }, 500)
    }
    const channel = supabase
      .channel("envios-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "leads" }, handler)
      .on("postgres_changes", { event: "*", schema: "public", table: "campaigns" }, handler)
      .on("postgres_changes", { event: "*", schema: "public", table: "messages_update" }, handler)
      .on("postgres_changes", { event: "*", schema: "public", table: "webhook_teste2_messages" }, handler)
      .subscribe()
    const pollId = window.setInterval(() => {
      if (document.visibilityState !== "visible") return
      handler()
    }, 8000)
    const onVisibility = () => {
      if (document.visibilityState === "visible") handler()
    }
    document.addEventListener("visibilitychange", onVisibility)
    return () => {
      disposed = true
      try {
        supabase.removeChannel(channel)
      } catch {}
      window.clearInterval(pollId)
      document.removeEventListener("visibilitychange", onVisibility)
      if (refreshDebounceRef.current) window.clearTimeout(refreshDebounceRef.current)
    }
  }, [])

  const handleDeleteCampaign = async (id: string) => {
      try {
        await fetch("/api/queue/cancel", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ campaignId: id })
        })
      } catch {}
    try {
      await campaignService.deleteCampaign(id)
      fetchCampaigns() // Recarregar lista
    } catch (error) {
      console.error("Erro ao excluir campanha:", error)
    } finally {
      setDeleteId(null)
    }
  }

  const handleDeactivateCampaign = async (id: string) => {
    try {
      await fetch("/api/queue/cancel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ campaignId: id, limit: 1000 }),
      })
    } catch {}
    try {
      await campaignService.deactivateCampaign(id)
      fetchCampaigns()
      alert("Agendamento desativado. Para reativar, crie um novo envio.")
    } catch (error) {
      console.error("Erro ao desativar campanha:", error)
    } finally {
      setDeactivateId(null)
    }
  }

  const handleDownloadReportXlsx = async (c: any) => {
    try {
      const leads = await campaignService.getCampaignLeads(c.id)
      if (!leads || leads.length === 0) {
        alert("Nenhum dado encontrado para o relatório")
        return
      }

      const ordered = [...leads].sort((a: any, b: any) => {
        const ta = a?.sent_at ? new Date(a.sent_at).getTime() : -Infinity
        const tb = b?.sent_at ? new Date(b.sent_at).getTime() : -Infinity
        return tb - ta
      })
      const rows = ordered.map((l: any) => ({
        Nome: l.name,
        Telefone: l.phone,
        Status: l.status,
        "Data Envio": l.sent_at ? new Date(l.sent_at).toLocaleString("pt-BR") : "-",
        ...(typeof l.custom_fields === 'object' ? l.custom_fields : {})
      }))

      const wb = XLSX.utils.book_new()
      const ws = XLSX.utils.json_to_sheet(rows)
      XLSX.utils.book_append_sheet(wb, ws, "Relatório")
      
      const safeName = String(c.name || "campanha").replace(/[^\w\-]+/g, "-")
      XLSX.writeFile(wb, `relatorio-${safeName}.xlsx`)
    } catch (error) {
      console.error(error)
      alert("Falha ao gerar relatório XLSX")
    }
  }

  const handleExportSelectedLeadsXlsx = () => {
    const keys = new Set(selectedLeadKeys)
    const items = selectedLeads
      .filter((lead, index) => keys.has(getLeadKey(lead, index)))
      .filter((lead) => {
        const status = getLeadStatus(lead)
        return !["excluido", "deleted"].includes(status)
      })
    if (!items.length) {
      alert("Nenhum lead selecionado.")
      return
    }
    const rows = items.map((lead: any) => ({
      Nome: lead.name || "-",
      Telefone: lead.phone || "-",
      Campanha: lead.campaignName || "-",
      Tag: getLeadTag(lead),
      "Interagiu com botão": formatInteragiu(lead),
      Canal: getLeadCanal(lead),
      "Instância": getLeadInstancia(lead),
      Visualizou: lead.visualizou || "-",
      Status: lead.status || "-",
      ...(typeof lead.custom_fields === "object" ? lead.custom_fields : {}),
    }))
    const wb = XLSX.utils.book_new()
    const ws = XLSX.utils.json_to_sheet(rows)
    XLSX.utils.book_append_sheet(wb, ws, "Leads")
    XLSX.writeFile(wb, "leads-selecionados.xlsx")
  }

  const handleCreateTagForSelectedLeads = async () => {
    const keys = new Set(selectedLeadKeys)
    const items = selectedLeads.filter((lead, index) => keys.has(getLeadKey(lead, index)))
    const name = String(newTagName || "").trim()
    if (!items.length || !name) {
      alert("Selecione pelo menos um lead e informe o nome da etiqueta.")
      return
    }
    setIsCreatingTag(true)
    try {
      const tag = await contactService.createTag({ name, color: undefined, description: undefined })
      const contacts: { name: string; phone: string; tags: string[] }[] = []
      const seen = new Set<string>()
      for (const lead of items) {
        const phone = String(lead.phone || "").replace(/\D+/g, "")
        const digits = phone && !phone.startsWith("55") && (phone.length === 10 || phone.length === 11) ? `55${phone}` : phone
        if (!digits || seen.has(digits)) continue
        seen.add(digits)
        contacts.push({ name: String(lead.name || "").trim(), phone: digits, tags: [tag.id] })
      }
      if (!contacts.length) {
        alert("Nenhum telefone válido encontrado nos leads selecionados.")
        return
      }
      await contactService.bulkCreateContacts(contacts as any)
      alert(`Etiqueta criada e atribuída a ${contacts.length} contato(s).`)
      setCreateTagOpen(false)
      setNewTagName("")
    } catch (e: any) {
      alert(e?.message || "Falha ao criar etiqueta e atribuir aos contatos.")
    } finally {
      setIsCreatingTag(false)
    }
  }

  const handleDownloadReport = async (c: any) => {
    try {
      const res = await fetch(`/api/reports/pdf?campaignId=${c.id}`, { cache: "no-store" })
      if (!res.ok) {
        alert("Falha ao gerar relatório")
        return
      }
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      const safeName = String(c.name || "campanha").replace(/[^\w\-]+/g, "-")
      a.download = `relatorio-${safeName}.pdf`
      document.body.appendChild(a)
      a.click()
      a.remove()
      URL.revokeObjectURL(url)
    } catch {
      alert("Falha ao gerar relatório")
    }
  }

  const handleBulkDelete = async () => {
    const ids = [...selectedCampaigns]
    for (const id of ids) {
      try {
        await fetch("/api/queue/cancel", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ campaignId: id })
        })
      } catch {}
      try {
        await campaignService.deleteCampaign(id)
      } catch {}
    }
    setSelectedCampaigns([])
    setBulkDeleteOpen(false)
    fetchCampaigns()
  }

  const handleDuplicateCampaign = async (c: any) => {
    try {
      const created = await campaignService.duplicateCampaignWithCurrentSchedule(c.id)
      await fetchCampaigns()
      alert(`Campanha duplicada: ${created?.name || "Nova campanha"}`)
    } catch (error) {
      console.error(error)
      alert("Falha ao duplicar campanha")
    }
  }

  const getCampaignStart = (c: any) => (c?.settings?.schedule_start) || c.start_date
  const getCampaignPlannedEnd = (c: any) => c.end_date
  const getCampaignScheduleEnd = (c: any) => c?.settings?.schedule_end

  const filteredCampaigns = campaigns.filter(c => {
    const matchesText = textFilter 
      ? c.name.toLowerCase().includes(textFilter.toLowerCase()) 
      : true
    
    const isDeleted = c.status === "deleted" || c.status === "excluido"
    const startMs = campaignDateStart ? new Date(`${campaignDateStart}T00:00:00`).getTime() : null
    const endMs = campaignDateEnd ? new Date(`${campaignDateEnd}T23:59:59`).getTime() : null
    const campaignStart = getCampaignStart(c)
    const campaignStartMs = campaignStart ? new Date(campaignStart).getTime() : null
    const matchesDate = (() => {
      if (!startMs && !endMs) return true
      if (!campaignStartMs) return false
      if (startMs && campaignStartMs < startMs) return false
      if (endMs && campaignStartMs > endMs) return false
      return true
    })()
    if (statusFilter.length === 0) {
       return !isDeleted && matchesText && matchesDate
    }
    
    const matchesStatus = statusFilter.includes(c.veiculacao || c.status)
    return matchesText && matchesStatus && matchesDate
  })

  const toggleSelectCampaign = (id: string, index: number, checked?: boolean, isShift?: boolean) => {
    const targetChecked = typeof checked === "boolean" ? checked : !selectedCampaigns.includes(id)
    if (isShift && lastSelectedCampaignIndex !== null) {
      const start = Math.min(lastSelectedCampaignIndex, index)
      const end = Math.max(lastSelectedCampaignIndex, index)
      const idsInRange = filteredCampaigns.slice(start, end + 1).map(c => c.id)
      setSelectedCampaigns(prev => {
        if (targetChecked) {
          return Array.from(new Set([...prev, ...idsInRange]))
        } else {
          return prev.filter(item => !idsInRange.includes(item))
        }
      })
    } else {
      setSelectedCampaigns(prev => {
        if (targetChecked) {
          return Array.from(new Set([...prev, id]))
        } else {
          return prev.filter(item => item !== id)
        }
      })
    }
    setLastSelectedCampaignIndex(index)
    shiftPressedCampaignRef.current = false
  }

  React.useEffect(() => {
    const ids = selectedCampaigns.length
      ? selectedCampaigns
      : campaigns
          .filter((c) => !["deleted", "excluido"].includes(c.status))
          .map((c) => c.id)
          .filter(Boolean)
    if (!ids.length) {
      setSelectedLeads([])
      return
    }
    let canceled = false
    const run = async () => {
      setLeadsLoading(true)
      try {
        const results = await Promise.all(ids.map(async (id) => {
          const leads = await campaignService.getCampaignLeads(id)
          const campaign = campaigns.find((c) => c.id === id)
          return (leads || []).map((lead: any) => ({
            ...lead,
            campaignId: id,
            campaignName: campaign?.name || "Campanha",
          }))
        }))
        const flat = results
          .flat()
          .filter((lead: any) => !["excluido", "deleted"].includes(String(lead.status || "").toLowerCase()))
        const phones = Array.from(
          new Set(
            flat
              .map((lead: any) => String(lead.phone || "").replace(/\D+/g, ""))
              .filter(Boolean)
          )
        )
        const phoneToCampaignIds = new Map<string, Set<string>>()
        for (const lead of flat) {
          const cid = String(lead.campaignId || "")
          const phone = String(lead.phone || "").replace(/\D+/g, "")
          if (!cid || !phone) continue
          let set = phoneToCampaignIds.get(phone)
          if (!set) {
            set = new Set<string>()
            phoneToCampaignIds.set(phone, set)
          }
          set.add(cid)
        }
        const updatesByKey = new Map<string, "Read" | "Delivered">()
        if (flat.length) {
          try {
            const { data: updates } = await supabase
              .from("messages_update")
              .select("campaign_id, phone, state")
              .in("campaign_id", ids)
              .in("state", ["Read", "Delivered"])
              .limit(100000)
            if (Array.isArray(updates)) {
              for (const u of updates as any[]) {
                const cid = String(u.campaign_id || "")
                const phone = String(u.phone || "").replace(/\D+/g, "")
                if (!cid || !phone) continue
                const key = `${cid}:${phone}`
                const state = String(u.state || "")
                const prev = updatesByKey.get(key)
                if (state === "Read") {
                  updatesByKey.set(key, "Read")
                } else if (!prev) {
                  updatesByKey.set(key, "Delivered")
                }
              }
            }
          } catch {}
        }
        if (phones.length) {
          try {
            const { data: updates } = await supabase
              .from("messages_update")
              .select("campaign_id, phone, state")
              .is("campaign_id", null)
              .in("state", ["Read", "Delivered"])
              .in("phone", phones)
              .limit(100000)
            if (Array.isArray(updates)) {
              for (const u of updates as any[]) {
                const phone = String(u.phone || "").replace(/\D+/g, "")
                if (!phone) continue
                const set = phoneToCampaignIds.get(phone)
                if (!set || set.size !== 1) continue
                const cid = Array.from(set)[0]
                const key = `${cid}:${phone}`
                const state = String(u.state || "")
                const prev = updatesByKey.get(key)
                if (state === "Read") {
                  updatesByKey.set(key, "Read")
                } else if (!prev) {
                  updatesByKey.set(key, "Delivered")
                }
              }
            }
          } catch {}
        }
        const interactionsByKey = new Map<string, { vote: string; ts: number }[]>()
        if (flat.length) {
          try {
            const { data: interactions } = await supabase
              .from("webhook_teste2_messages")
              .select("campaign_id, phone, vote, created_at")
              .in("campaign_id", ids)
              .not("vote", "is", null)
              .limit(100000)
            if (Array.isArray(interactions)) {
              for (const i of interactions as any[]) {
                const cid = String(i.campaign_id || "")
                const phone = String(i.phone || "").replace(/\D+/g, "")
                const vote = String(i.vote || "").trim()
                if (!cid || !phone || !vote) continue
                const key = `${cid}:${phone}`
                const ts = i.created_at ? new Date(i.created_at).getTime() : 0
                const list = interactionsByKey.get(key) || []
                list.push({ vote, ts })
                interactionsByKey.set(key, list)
              }
            }
          } catch {}
        }
        const interactionsByPhone = new Map<string, { vote: string; ts: number }[]>()
        if (phones.length) {
          try {
            const { data: interactions } = await supabase
              .from("webhook_teste2_messages")
              .select("phone, vote, created_at")
              .is("campaign_id", null)
              .not("vote", "is", null)
              .in("phone", phones)
              .limit(100000)
            if (Array.isArray(interactions)) {
              for (const i of interactions as any[]) {
                const phone = String(i.phone || "").replace(/\D+/g, "")
                const vote = String(i.vote || "").trim()
                if (!phone || !vote) continue
                const ts = i.created_at ? new Date(i.created_at).getTime() : 0
                const list = interactionsByPhone.get(phone) || []
                list.push({ vote, ts })
                interactionsByPhone.set(phone, list)
              }
            }
          } catch {}
        }
        const channelByKey = new Map<string, { canal: string | null; instancia: string | null; ts: number }>()
        if (flat.length) {
          try {
            const { data: devices } = await supabase
              .from("webhook_teste2_messages")
              .select("campaign_id, phone, source, instance_name, created_at")
              .in("campaign_id", ids)
              .limit(100000)
            if (Array.isArray(devices)) {
              for (const d of devices as any[]) {
                const cid = String(d.campaign_id || "")
                const phone = String(d.phone || "").replace(/\D+/g, "")
                if (!cid || !phone) continue
                const canal = d.source ? String(d.source).trim() : ""
                const instancia = d.instance_name ? String(d.instance_name).trim() : ""
                if (!canal && !instancia) continue
                const key = `${cid}:${phone}`
                const ts = d.created_at ? new Date(d.created_at).getTime() : 0
                const prev = channelByKey.get(key)
                if (!prev || ts >= prev.ts) {
                  channelByKey.set(key, { canal: canal || null, instancia: instancia || null, ts })
                }
              }
            }
          } catch {}
        }
        const channelByPhone = new Map<string, { canal: string | null; instancia: string | null; ts: number }>()
        if (phones.length) {
          try {
            const { data: devices } = await supabase
              .from("webhook_teste2_messages")
              .select("phone, source, instance_name, created_at")
              .is("campaign_id", null)
              .in("phone", phones)
              .limit(100000)
            if (Array.isArray(devices)) {
              for (const d of devices as any[]) {
                const phone = String(d.phone || "").replace(/\D+/g, "")
                if (!phone) continue
                const canal = d.source ? String(d.source).trim() : ""
                const instancia = d.instance_name ? String(d.instance_name).trim() : ""
                if (!canal && !instancia) continue
                const ts = d.created_at ? new Date(d.created_at).getTime() : 0
                const prev = channelByPhone.get(phone)
                if (!prev || ts >= prev.ts) {
                  channelByPhone.set(phone, { canal: canal || null, instancia: instancia || null, ts })
                }
              }
            }
          } catch {}
        }
        if (!canceled) {
          setSelectedLeads(
            flat.map((lead: any) => {
              const digits = String(lead.phone || "").replace(/\D+/g, "")
              const key = `${lead.campaignId}:${digits}`
              const st = updatesByKey.get(key)
              const visualizou = st === "Read" ? "Visualizada" : st === "Delivered" ? "Entregue" : "-"
              const interactions = interactionsByKey.get(key) || interactionsByPhone.get(digits) || []
              const sorted = interactions.slice().sort((a, b) => a.ts - b.ts)
              const seen = new Set<string>()
              const votes: string[] = []
              for (const item of sorted) {
                if (!seen.has(item.vote)) {
                  seen.add(item.vote)
                  votes.push(item.vote)
                }
              }
              const interagiuBotao = votes.length ? votes.join(", ") : null
              const channel = channelByKey.get(key) || channelByPhone.get(digits)
              const canal = channel?.canal || null
              const instancia = channel?.instancia || null
              return { ...lead, visualizou, interagiuBotao, canal, instancia }
            })
          )
          setSelectedLeadKeys([])
        }
      } catch {
        if (!canceled) setSelectedLeads([])
      } finally {
        if (!canceled) setLeadsLoading(false)
      }
    }
    run()
    return () => {
      canceled = true
    }
  }, [selectedCampaigns, campaigns, leadsRefreshKey])

  const toggleSort = (key: string, current: { key: string, direction: "asc" | "desc" } | null, setter: (v: any) => void) => {
    if (!current || current.key !== key) {
      setter({ key, direction: "desc" })
      return
    }
    if (current.direction === "desc") {
      setter({ key, direction: "asc" })
      return
    }
    setter(null)
  }

  const renderSortIcon = (key: string, current: { key: string, direction: "asc" | "desc" } | null) => {
    if (!current || current.key !== key) return <ArrowUpDown className="h-3 w-3 text-muted-foreground" />
    return current.direction === "asc" ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />
  }

  const sortedCampaigns = React.useMemo(() => {
    const list = [...filteredCampaigns]
    if (!campaignSort) return list
    const dir = campaignSort.direction === "asc" ? 1 : -1
    list.sort((a, b) => {
      const key = campaignSort.key
      const getDateMs = (v: any) => (v ? new Date(v).getTime() : 0)
      if (key === "status") return String(a.veiculacao || a.status).localeCompare(String(b.veiculacao || b.status)) * dir
      if (key === "campanha") return String(a.name || "").localeCompare(String(b.name || "")) * dir
      if (key === "inicio") return (getDateMs(getCampaignStart(a)) - getDateMs(getCampaignStart(b))) * dir
      if (key === "fimPrevisto") return (getDateMs(getCampaignPlannedEnd(a)) - getDateMs(getCampaignPlannedEnd(b))) * dir
      if (key === "fimAgendamento") return (getDateMs(getCampaignScheduleEnd(a)) - getDateMs(getCampaignScheduleEnd(b))) * dir
      if (key === "leads") return (Number(a.leadCount || 0) - Number(b.leadCount || 0)) * dir
      if (key === "enviados") return (Number(a.enviados || 0) - Number(b.enviados || 0)) * dir
      if (key === "erros") return (Number(a.erros || 0) - Number(b.erros || 0)) * dir
      if (key === "visualizacoes") return (Number(a.visualizacoes || 0) - Number(b.visualizacoes || 0)) * dir
      if (key === "interacoes") return (Number(a.interacoes || 0) - Number(b.interacoes || 0)) * dir
      return 0
    })
    return list
  }, [filteredCampaigns, campaignSort])

  const campaignTotals = React.useMemo(() => {
    return sortedCampaigns.reduce(
      (acc, c) => {
        acc.leads += Number(c.leadCount || 0)
        acc.enviados += Number(c.enviados || 0)
        acc.erros += Number(c.erros || 0)
        acc.visualizacoes += Number(c.visualizacoes || 0)
        acc.interacoes += Number(c.interacoes || 0)
        return acc
      },
      { leads: 0, enviados: 0, erros: 0, visualizacoes: 0, interacoes: 0 }
    )
  }, [sortedCampaigns])

  const getLeadField = (lead: any, keys: string[]) => {
    const fields = lead?.custom_fields && typeof lead.custom_fields === "object" ? lead.custom_fields : {}
    for (const key of keys) {
      if (fields && fields[key] != null) return fields[key]
    }
    return null
  }

  const normalizeStatus = (value: any) =>
    String(value || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim()
      .toLowerCase()

  const getLeadStatus = (lead: any) => {
    const raw =
      lead?.status ??
      lead?.original?.status ??
      getLeadField(lead, ["status", "situacao", "status_envio", "state"])
    return normalizeStatus(raw)
  }

  const formatInteragiu = (lead: any) => {
    if (lead?.interagiuBotao != null) return String(lead.interagiuBotao)
    const value = getLeadField(lead, ["interagiu", "interagiu_botao", "button_interaction", "clicked", "clicou"])
    if (value == null) return "-"
    if (typeof value === "boolean") return value ? "Sim" : "Não"
    const raw = String(value).trim().toLowerCase()
    if (["sim", "yes", "true", "1", "y"].includes(raw)) return "Sim"
    if (["nao", "não", "no", "false", "0", "n"].includes(raw)) return "Não"
    return String(value)
  }

  const getLeadTag = (lead: any) => {
    const value = getLeadField(lead, ["tag", "etiqueta", "tags"])
    if (Array.isArray(value)) {
      const items = value.map((v) => {
        const key = String(v || "").trim()
        if (!key) return ""
        return tagsById.get(key) || key
      }).filter(Boolean)
      return items.length ? items.join(", ") : "-"
    }
    if (value != null) {
      const key = String(value || "").trim()
      return tagsById.get(key) || key || "-"
    }
    return "-"
  }

  const getLeadCanal = (lead: any) => {
    if (lead?.canal != null) return String(lead.canal)
    if (lead?.dispositivo != null && lead?.instancia == null) {
      const parts = String(lead.dispositivo).split(" / ").map((p) => p.trim()).filter(Boolean)
      if (parts[0]) return parts[0]
    }
    const value = getLeadField(lead, ["canal", "source"])
    return value != null ? String(value) : "-"
  }

  const getLeadInstancia = (lead: any) => {
    if (lead?.instancia != null) return String(lead.instancia)
    if (lead?.dispositivo != null && lead?.canal == null) {
      const parts = String(lead.dispositivo).split(" / ").map((p) => p.trim()).filter(Boolean)
      if (parts[1]) return parts[1]
    }
    const value = getLeadField(lead, ["instancia", "instance", "instance_name"])
    return value != null ? String(value) : "-"
  }

  const filteredLeads = React.useMemo(() => {
    let list = [...selectedLeads].filter((lead) => {
      const status = getLeadStatus(lead)
      return !["excluido", "deleted"].includes(status)
    })
    if (leadTextFilter) {
      const q = leadTextFilter.toLowerCase()
      list = list.filter((lead) => {
        const name = String(lead.name || "").toLowerCase()
        const tag = String(getLeadTag(lead)).toLowerCase()
        const canal = String(getLeadCanal(lead)).toLowerCase()
        const instancia = String(getLeadInstancia(lead)).toLowerCase()
        const phone = String(lead.phone || "")
        return name.includes(q) || tag.includes(q) || canal.includes(q) || instancia.includes(q) || phone.includes(q)
      })
    }
    if (leadSort) {
      const dir = leadSort.direction === "asc" ? 1 : -1
      list.sort((a, b) => {
        const key = leadSort.key
        if (key === "nome") return String(a.name || "").localeCompare(String(b.name || "")) * dir
        if (key === "tag") return String(getLeadTag(a)).localeCompare(String(getLeadTag(b))) * dir
        if (key === "interagiu") return String(formatInteragiu(a)).localeCompare(String(formatInteragiu(b))) * dir
        if (key === "canal") return String(getLeadCanal(a)).localeCompare(String(getLeadCanal(b))) * dir
        if (key === "instancia") return String(getLeadInstancia(a)).localeCompare(String(getLeadInstancia(b))) * dir
        if (key === "visualizou") return String(a.visualizou || "-").localeCompare(String(b.visualizou || "-")) * dir
        return 0
      })
    }
    return list
  }, [selectedLeads, leadTextFilter, leadSort, tagsById])
  const getLeadKey = (lead: any, index: number) => {
    const id = String(lead?.id || "").trim()
    if (id) return id
    const campaignId = String(lead?.campaignId || "").trim()
    const phone = String(lead?.phone || "").replace(/\D+/g, "")
    const name = String(lead?.name || "").trim()
    const base = [campaignId, phone, name].filter(Boolean).join(":")
    return base || String(index)
  }
  const toggleSelectLead = (key: string, checked?: boolean) => {
    const nextChecked = typeof checked === "boolean" ? checked : !selectedLeadKeys.includes(key)
    setSelectedLeadKeys((prev) => {
      if (nextChecked) return Array.from(new Set([...prev, key]))
      return prev.filter((k) => k !== key)
    })
  }
  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      {isLoading && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-background/60 backdrop-blur-sm">
          <div className="flex flex-col items-center gap-3">
            <LoaderOne />
            <span className="text-sm font-medium text-foreground">Carregando...</span>
          </div>
        </div>
      )}
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Gerenciador de Envio</h2>
        <div className="flex items-center space-x-2">
          <Button onClick={() => router.push("/envios/novo")}>
            <Plus className="mr-2 h-4 w-4" /> Novo Envio
          </Button>
        </div>
      </div>
      
      <Tabs defaultValue="campanha" className="space-y-4">
        <TabsList>
          <TabsTrigger value="campanha">Campanha</TabsTrigger>
          <TabsTrigger value="conjunto">Conjunto de Leads</TabsTrigger>
        </TabsList>
        <TabsContent value="campanha" className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex flex-1 items-center space-x-2">
              <Input
                placeholder="Filtrar campanhas..."
                className="h-8 w-[150px] lg:w-[250px]"
                value={textFilter}
                onChange={(e) => setTextFilter(e.target.value)}
              />
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="h-8 border-dashed">
                    <Filter className="mr-2 h-4 w-4" />
                    Status
                    {statusFilter.length > 0 && (
                      <>
                        <DropdownMenuSeparator className="mx-2 h-4" />
                        <Badge variant="secondary" className="rounded-sm px-1 font-normal lg:hidden">
                          {statusFilter.length}
                        </Badge>
                        <div className="hidden space-x-1 lg:flex">
                          {statusFilter.length > 2 ? (
                            <Badge variant="secondary" className="rounded-sm px-1 font-normal">
                              {statusFilter.length} selecionados
                            </Badge>
                          ) : (
                            statusFilter.map((option) => (
                              <Badge variant="secondary" key={option} className="rounded-sm px-1 font-normal">
                                {option}
                              </Badge>
                            ))
                          )}
                        </div>
                      </>
                    )}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-[200px]">
                  <DropdownMenuLabel>Filtrar por status</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {["rascunho", "agendado", "processando", "concluido", "falhou", "cancelado", "excluido"].map((status) => (
                    <DropdownMenuCheckboxItem
                      key={status}
                      checked={statusFilter.includes(status)}
                      onCheckedChange={(checked) => {
                        if (checked) {
                          setStatusFilter([...statusFilter, status])
                        } else {
                          setStatusFilter(statusFilter.filter((s) => s !== status))
                        }
                      }}
                    >
                      {status.charAt(0).toUpperCase() + status.slice(1)}
                    </DropdownMenuCheckboxItem>
                  ))}
                  {statusFilter.length > 0 && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onSelect={() => setStatusFilter([])}
                        className="justify-center text-center"
                      >
                        Limpar filtros
                      </DropdownMenuItem>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
              <Input
                type="date"
                className="h-8 w-[140px]"
                value={campaignDateStart}
                onChange={(e) => setCampaignDateStart(e.target.value)}
              />
              <Input
                type="date"
                className="h-8 w-[140px]"
                value={campaignDateEnd}
                onChange={(e) => setCampaignDateEnd(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2">
              {selectedCampaigns.length > 0 && (
                <Button variant="destructive" size="sm" className="h-8" onClick={() => setBulkDeleteOpen(true)}>
                  <Trash2 className="mr-2 h-4 w-4" /> Excluir selecionados ({selectedCampaigns.length})
                </Button>
              )}
              <Button variant="outline" size="sm" className="h-8" onClick={() => fetchCampaigns(false, { syncQueue: true, syncScope: "all" })}>
                  <RefreshCw className="mr-2 h-4 w-4" /> Atualizar
              </Button>
            </div>
          </div>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[50px]">
                    <Checkbox 
                      checked={selectedCampaigns.length > 0 && selectedCampaigns.length === filteredCampaigns.length}
                      onCheckedChange={(checked) => {
                        if (checked) {
                          const ids = filteredCampaigns.map((c) => c.id)
                          setSelectedCampaigns(ids)
                        } else {
                          setSelectedCampaigns([])
                        }
                      }}
                    />
                  </TableHead>
                  <TableHead className="w-[120px]">
                    <button type="button" className="flex items-center gap-1" onClick={() => toggleSort("status", campaignSort, setCampaignSort)}>
                      Status {renderSortIcon("status", campaignSort)}
                    </button>
                  </TableHead>
                  <TableHead>
                    <button type="button" className="flex items-center gap-1" onClick={() => toggleSort("campanha", campaignSort, setCampaignSort)}>
                      Campanha {renderSortIcon("campanha", campaignSort)}
                    </button>
                  </TableHead>
                  <TableHead>
                    <button type="button" className="flex items-center gap-1" onClick={() => toggleSort("inicio", campaignSort, setCampaignSort)}>
                      Início {renderSortIcon("inicio", campaignSort)}
                    </button>
                  </TableHead>
                  <TableHead>
                    <button type="button" className="flex items-center gap-1" onClick={() => toggleSort("fimPrevisto", campaignSort, setCampaignSort)}>
                      Fim previsto de envios {renderSortIcon("fimPrevisto", campaignSort)}
                    </button>
                  </TableHead>
                  <TableHead>
                    <button type="button" className="flex items-center gap-1" onClick={() => toggleSort("fimAgendamento", campaignSort, setCampaignSort)}>
                      Fim do agendamento {renderSortIcon("fimAgendamento", campaignSort)}
                    </button>
                  </TableHead>
                  <TableHead className="text-center">
                    <button type="button" className="flex items-center gap-1" onClick={() => toggleSort("leads", campaignSort, setCampaignSort)}>
                      Número de Leads {renderSortIcon("leads", campaignSort)}
                    </button>
                  </TableHead>
                  <TableHead className="text-center">
                    <button type="button" className="flex items-center gap-1" onClick={() => toggleSort("enviados", campaignSort, setCampaignSort)}>
                      Enviados {renderSortIcon("enviados", campaignSort)}
                    </button>
                  </TableHead>
                  <TableHead className="text-center">
                    <button type="button" className="flex items-center gap-1" onClick={() => toggleSort("visualizacoes", campaignSort, setCampaignSort)}>
                      Visualizações {renderSortIcon("visualizacoes", campaignSort)}
                    </button>
                  </TableHead>
                  <TableHead className="text-center">
                    <button type="button" className="flex items-center gap-1" onClick={() => toggleSort("interacoes", campaignSort, setCampaignSort)}>
                      Interações {renderSortIcon("interacoes", campaignSort)}
                    </button>
                  </TableHead>
                  <TableHead className="text-center">
                    <button type="button" className="flex items-center gap-1" onClick={() => toggleSort("erros", campaignSort, setCampaignSort)}>
                      Erros no número {renderSortIcon("erros", campaignSort)}
                    </button>
                  </TableHead>
                  <TableHead className="w-[100px]">Configurações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                    <TableRow>
                        <TableCell colSpan={11} className="h-24 text-center">
                            Carregando campanhas...
                        </TableCell>
                    </TableRow>
                ) : sortedCampaigns.length === 0 ? (
                    <TableRow>
                        <TableCell colSpan={11} className="h-24 text-center">
                            Nenhuma campanha encontrada.
                        </TableCell>
                    </TableRow>
                ) : (
                    sortedCampaigns.map((campaign, idx) => (
                    <TableRow key={campaign.id}>
                        <TableCell>
                          <Checkbox
                            checked={selectedCampaigns.includes(campaign.id)}
                            onMouseDown={(e) => { shiftPressedCampaignRef.current = (e as any).shiftKey }}
                            onCheckedChange={(checked) => toggleSelectCampaign(campaign.id, idx, !!checked, shiftPressedCampaignRef.current)}
                          />
                        </TableCell>
                        <TableCell>
                            <Badge variant={campaign.veiculacao === "agendado" || campaign.veiculacao === "processando" ? "default" : "secondary"}>
                                {campaign.veiculacao}
                            </Badge>
                        </TableCell>
                        <TableCell className="font-medium">
                            {campaign.name}
                        </TableCell>
                        <TableCell>
                            {(() => {
                              const iso = getCampaignStart(campaign)
                              return iso ? new Date(iso).toLocaleString("pt-BR", { timeZone: tz }) : "-"
                            })()}
                        </TableCell>
                        <TableCell>
                            {(() => {
                              const iso = getCampaignPlannedEnd(campaign)
                              return iso ? new Date(iso).toLocaleString("pt-BR", { timeZone: tz }) : "-"
                            })()}
                        </TableCell>
                        <TableCell>
                            {(() => {
                              const iso = getCampaignScheduleEnd(campaign)
                              return iso ? new Date(iso).toLocaleString("pt-BR", { timeZone: tz }) : "-"
                            })()}
                        </TableCell>
                        <TableCell className="text-center">
                            {campaign.leadCount}
                        </TableCell>
                        <TableCell className="text-center">
                            {campaign.enviados}
                        </TableCell>
                        <TableCell className="text-center">
                            {campaign.visualizacoes}
                        </TableCell>
                        <TableCell className="text-center">
                            {campaign.interacoes}
                        </TableCell>
                        <TableCell className="text-center">
                            {campaign.erros}
                        </TableCell>
                        <TableCell>
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" className="h-8 w-8 p-0">
                                        <span className="sr-only">Abrir menu</span>
                                        <MoreHorizontal className="h-4 w-4" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                    <DropdownMenuLabel>Ações</DropdownMenuLabel>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem onClick={() => loadDebug(campaign)}>
                                        Debug: Processo/Config/Log
                                    </DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => handleDuplicateCampaign(campaign)}>
                                    Duplicar campanha (início agora)
                                  </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => handleDownloadReport(campaign)}>
                                        <Download className="mr-2 h-4 w-4" />
                                        Baixar relatório PDF
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => handleRetryCampaign(campaign)}>
                                        <RotateCcw className="mr-2 h-4 w-4" />
                                        Tentar Novamente (Leads Pendentes/Falhos/Agendados)
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => handleDownloadReportXlsx(campaign)}>
                                        <FileSpreadsheet className="mr-2 h-4 w-4" />
                                        Baixar relatório Excel
                                    </DropdownMenuItem>
                                  <DropdownMenuItem
                                    onClick={() => setDeactivateId(campaign.id)}
                                  >
                                    Desativar agendamento
                                  </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem 
                                        className="text-red-600 focus:text-red-600"
                                        onClick={() => setDeleteId(campaign.id)}
                                    >
                                        <Trash2 className="mr-2 h-4 w-4" />
                                        Excluir campanha
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </TableCell>
                    </TableRow>
                    ))
                )}
              </TableBody>
              <TableFooter>
                <TableRow>
                  <TableCell colSpan={6} className="text-muted-foreground">
                    Resultados de {sortedCampaigns.length} campanhas
                  </TableCell>
                  <TableCell className="text-center">{campaignTotals.leads}</TableCell>
                  <TableCell className="text-center">{campaignTotals.enviados}</TableCell>
                  <TableCell className="text-center">{campaignTotals.visualizacoes}</TableCell>
                  <TableCell className="text-center">{campaignTotals.interacoes}</TableCell>
                  <TableCell className="text-center">{campaignTotals.erros}</TableCell>
                  <TableCell />
                </TableRow>
              </TableFooter>
            </Table>
          </div>
        </TabsContent>
        <TabsContent value="conjunto" className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex flex-1 items-center space-x-2">
              <Input
                placeholder="Filtrar leads..."
                className="h-8 w-[150px] lg:w-[250px]"
                value={leadTextFilter}
                onChange={(e) => setLeadTextFilter(e.target.value)}
              />
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="h-8 border-dashed">
                    <Filter className="mr-2 h-4 w-4" />
                    Colunas
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-[200px]">
                  <DropdownMenuLabel>Filtrar colunas</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {[
                    { key: "nome", label: "Nome do lead" },
                    { key: "tag", label: "Tag" },
                    { key: "interagiu", label: "Interagiu com botão" },
                    { key: "canal", label: "Canal" },
                    { key: "instancia", label: "Instância" },
                    { key: "visualizou", label: "Visualizou" },
                  ].map((col) => (
                    <DropdownMenuCheckboxItem
                      key={col.key}
                      checked={leadColumnVisibility[col.key as keyof typeof leadColumnVisibility]}
                      onCheckedChange={(checked) => {
                        setLeadColumnVisibility((prev) => ({
                          ...prev,
                          [col.key]: !!checked,
                        }))
                      }}
                    >
                      {col.label}
                    </DropdownMenuCheckboxItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
              {selectedLeadKeys.length > 0 && (
                <Button variant="outline" size="sm" className="h-8" onClick={handleExportSelectedLeadsXlsx}>
                  <FileSpreadsheet className="mr-2 h-4 w-4" />
                  Exportar XLSX
                </Button>
              )}
              {selectedLeadKeys.length > 0 && (
                <Button variant="default" size="sm" className="h-8" onClick={() => setCreateTagOpen(true)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Criar etiqueta
                </Button>
              )}
            </div>
          </div>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[40px]">
                    <Checkbox
                      checked={
                        filteredLeads.length > 0 &&
                        filteredLeads.every((lead, index) => selectedLeadKeys.includes(getLeadKey(lead, index)))
                      }
                      onCheckedChange={(checked) => {
                        const keys = filteredLeads.map((lead, index) => getLeadKey(lead, index))
                        if (checked) {
                          setSelectedLeadKeys(Array.from(new Set([...selectedLeadKeys, ...keys])))
                        } else {
                          setSelectedLeadKeys(selectedLeadKeys.filter((k) => !keys.includes(k)))
                        }
                      }}
                    />
                  </TableHead>
                  {leadColumnVisibility.nome && (
                    <TableHead>
                      <button type="button" className="flex items-center gap-1" onClick={() => toggleSort("nome", leadSort, setLeadSort)}>
                        Nome do lead {renderSortIcon("nome", leadSort)}
                      </button>
                    </TableHead>
                  )}
                  {leadColumnVisibility.tag && (
                    <TableHead>
                      <button type="button" className="flex items-center gap-1" onClick={() => toggleSort("tag", leadSort, setLeadSort)}>
                        Tag {renderSortIcon("tag", leadSort)}
                      </button>
                    </TableHead>
                  )}
                  {leadColumnVisibility.interagiu && (
                    <TableHead>
                      <button type="button" className="flex items-center gap-1" onClick={() => toggleSort("interagiu", leadSort, setLeadSort)}>
                        Interagiu com botão {renderSortIcon("interagiu", leadSort)}
                      </button>
                    </TableHead>
                  )}
                  {leadColumnVisibility.canal && (
                    <TableHead>
                      <button type="button" className="flex items-center gap-1" onClick={() => toggleSort("canal", leadSort, setLeadSort)}>
                        Canal {renderSortIcon("canal", leadSort)}
                      </button>
                    </TableHead>
                  )}
                  {leadColumnVisibility.instancia && (
                    <TableHead>
                      <button type="button" className="flex items-center gap-1" onClick={() => toggleSort("instancia", leadSort, setLeadSort)}>
                        Instância {renderSortIcon("instancia", leadSort)}
                      </button>
                    </TableHead>
                  )}
                  {leadColumnVisibility.visualizou && (
                    <TableHead>
                      <button type="button" className="flex items-center gap-1" onClick={() => toggleSort("visualizou", leadSort, setLeadSort)}>
                        Visualizou {renderSortIcon("visualizou", leadSort)}
                      </button>
                    </TableHead>
                  )}
                </TableRow>
              </TableHeader>
              <TableBody>
                {leadsLoading ? (
                  <TableRow>
                    <TableCell colSpan={(Object.values(leadColumnVisibility).filter(Boolean).length || 1) + 1} className="h-24 text-center">
                      Carregando leads...
                    </TableCell>
                  </TableRow>
                ) : filteredLeads.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={(Object.values(leadColumnVisibility).filter(Boolean).length || 1) + 1} className="h-24 text-center">
                      Nenhum lead encontrado.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredLeads.map((lead, index) => {
                    const leadKey = getLeadKey(lead, index)
                    return (
                    <TableRow key={leadKey}>
                      <TableCell>
                        <Checkbox
                          checked={selectedLeadKeys.includes(leadKey)}
                          onCheckedChange={(checked) => toggleSelectLead(leadKey, !!checked)}
                        />
                      </TableCell>
                      {leadColumnVisibility.nome && (
                        <TableCell className="font-medium">{lead.name || "-"}</TableCell>
                      )}
                      {leadColumnVisibility.tag && (
                        <TableCell>{getLeadTag(lead)}</TableCell>
                      )}
                      {leadColumnVisibility.interagiu && (
                        <TableCell>{formatInteragiu(lead)}</TableCell>
                      )}
                      {leadColumnVisibility.canal && (
                        <TableCell>{getLeadCanal(lead)}</TableCell>
                      )}
                      {leadColumnVisibility.instancia && (
                        <TableCell>{getLeadInstancia(lead)}</TableCell>
                      )}
                      {leadColumnVisibility.visualizou && (
                        <TableCell>{lead.visualizou || "-"}</TableCell>
                      )}
                    </TableRow>
                  )})
                )}
              </TableBody>
            </Table>
          </div>
        </TabsContent>
      </Tabs>
      <AlertDialog open={bulkDeleteOpen} onOpenChange={setBulkDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir campanhas selecionadas?</AlertDialogTitle>
            <AlertDialogDescription>
              Você excluirá {selectedCampaigns.length} campanha(s).
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleBulkDelete}>
              Confirmar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir campanha?</AlertDialogTitle>
            <AlertDialogDescription>
              Ao deletar essa campanha você perde para sempre os dados.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={() => deleteId && handleDeleteCampaign(deleteId)}>
              Confirmar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <AlertDialog open={!!deactivateId} onOpenChange={(open) => !open && setDeactivateId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Desativar agendamento?</AlertDialogTitle>
            <AlertDialogDescription>
              Você desativará o agendamento e não conseguirá ativar novamente, apenas criando outro envio.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={() => deactivateId && handleDeactivateCampaign(deactivateId)}>
              Confirmar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={debugOpen} onOpenChange={setDebugOpen}>
        <DialogContent className="w-full max-w-4xl md:max-w-[80vw] max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Debug da Campanha {debugCampaign?.name || ""}</DialogTitle>
          </DialogHeader>
          <Tabs defaultValue="processo" className="space-y-4">
            <TabsList>
              <TabsTrigger value="processo">Processo</TabsTrigger>
              <TabsTrigger value="config">Configurações</TabsTrigger>
              <TabsTrigger value="log">Log</TabsTrigger>
            </TabsList>
            <TabsContent value="processo">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-md border p-4">
                  <h3 className="font-medium mb-2">Contagens da Fila</h3>
                  <div className="text-sm space-y-1">
                    <div>Waiting: {queueCounts?.counts?.waiting ?? "-"}</div>
                    <div>Delayed: {queueCounts?.counts?.delayed ?? "-"}</div>
                    <div>Active: {queueCounts?.counts?.active ?? "-"}</div>
                    <div>Completed: {queueCounts?.counts?.completed ?? "-"}</div>
                    <div>Failed: {queueCounts?.counts?.failed ?? "-"}</div>
                  </div>
                  {queueCounts?.byCampaign && (
                    <div className="mt-4 text-sm">
                      <h4 className="font-medium mb-1">Por campanha</h4>
                      <div>Waiting: {queueCounts.byCampaign.totals.waiting}</div>
                      <div>Delayed: {queueCounts.byCampaign.totals.delayed}</div>
                      <div>Active: {queueCounts.byCampaign.totals.active}</div>
                      <div>Completed: {queueCounts.byCampaign.totals.completed}</div>
                      <div>Failed: {queueCounts.byCampaign.totals.failed}</div>
                    </div>
                  )}
                </div>
                <div className="rounded-md border p-4">
                  <h3 className="font-medium mb-2">Ações</h3>
                  <div className="flex gap-2">
                    <Button variant="outline" onClick={() => debugCampaign && loadDebug(debugCampaign)}>Atualizar</Button>
                    <Button variant="outline" onClick={viewProgress}>Ver Progresso</Button>
                    <Button variant="outline" onClick={handleRetryQueues} disabled={isRetryingQueues}>
                      {isRetryingQueues ? "Recriando..." : "Recriar filas"}
                    </Button>
                  </div>
                  <div className="mt-4 text-sm">
                    <div className="font-medium mb-1">Resumo:</div>
                    <div>Erro: {progress?.erro ?? "-"}</div>
                    <div>Enviando: {progress?.enviando ?? "-"}</div>
                    <div>Enviado: {progress?.enviado ?? "-"}</div>
                  </div>
                </div>
                <div className="rounded-md border p-4">
                  <h3 className="font-medium mb-2">Filas</h3>
                  <div className="text-sm space-y-1">
                    <div>Esperadas: {debugCampaign?.settings?.queue_expected ?? "-"}</div>
                    <div>Enfileiradas: {debugCampaign?.settings?.queue_enqueued ?? "-"}</div>
                    <div>Redis agora: {queueCounts?.byCampaign ? (queueCounts.byCampaign.totals.waiting + queueCounts.byCampaign.totals.delayed + queueCounts.byCampaign.totals.active) : "-"}</div>
                    <div>Pendentes: {queueVerify?.pending ?? "-"}</div>
                    <div>Faltando no Redis: {queueVerify?.missing ?? "-"}</div>
                    <div>Status: {(debugCampaign?.settings?.queue_expected != null && debugCampaign?.settings?.queue_enqueued != null) ? (Number(debugCampaign?.settings?.queue_enqueued) === Number(debugCampaign?.settings?.queue_expected) ? "Criadas com sucesso" : "Divergente") : "-"}</div>
                    <div>Último retry: {debugCampaign?.settings?.queue_retry_at ? new Date(debugCampaign.settings.queue_retry_at).toLocaleString("pt-BR") : "-"}</div>
                    <div>Reenfileiradas no retry: {debugCampaign?.settings?.queue_retry_enqueued ?? "-"}</div>
                  </div>
                </div>
              </div>
            </TabsContent>
            <TabsContent value="config">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-md border p-4">
                  <h3 className="font-medium mb-2">Redis</h3>
                  <div className="text-sm">{redisStatus ? (redisStatus.ok ? "Conectado" : `Erro: ${redisStatus.message}`) : "Carregando..."}</div>
                </div>
                <div className="rounded-md border p-4">
                  <h3 className="font-medium mb-2">Canais (Uazapi)</h3>
                  <div className="text-sm">{instances.length ? `${instances.length} conectada(s)` : "Nenhuma conectada"}</div>
                </div>
                <div className="rounded-md border p-4">
                  <h3 className="font-medium mb-2">Supabase</h3>
                  <div className="text-sm">{supabaseStatus ? (supabaseStatus.ok ? "Conectado" : `Erro: ${supabaseStatus.message}`) : "Carregando..."}</div>
                </div>
                <div className="rounded-md border p-4">
                  <h3 className="font-medium mb-2">Atualização</h3>
                  <div className="text-sm">Última automática: {lastAutoRefreshAt ? new Date(lastAutoRefreshAt).toLocaleString("pt-BR", { timeZone: tz }) : "-"}</div>
                </div>
                <div className="rounded-md border p-4 col-span-2">
                  <h3 className="font-medium mb-2">Configurações da Campanha</h3>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>Dividir contatos em lotes de: {debugCampaign?.settings?.split_count ?? "-"}</div>
                    <div>Tempo entre mensagens (seg): {debugCampaign?.settings?.message_interval_min ?? debugCampaign?.settings?.message_interval ?? "-"} - {debugCampaign?.settings?.message_interval_max ?? debugCampaign?.settings?.message_interval ?? "-"}</div>
                    <div>Tempo entre grupos (seg): {debugCampaign?.settings?.group_interval_min ?? debugCampaign?.settings?.group_interval ?? "-"} - {debugCampaign?.settings?.group_interval_max ?? debugCampaign?.settings?.group_interval ?? "-"}</div>
                    <div>Tempo aleatório mensagens: {debugCampaign?.settings?.message_interval_random ? "Sim" : "Não"}</div>
                    <div>Tempo aleatório grupos: {debugCampaign?.settings?.group_interval_random ? "Sim" : "Não"}</div>
                    <div>IA Mesclar: {debugCampaign?.settings?.ai_merge ? "Sim" : "Não"}</div>
                    <div>Canais: {(debugCampaign?.settings?.instances || []).join(", ") || "-"}</div>
                    <div>Fuso horário: America/Sao_Paulo (UTC-03:00)</div>
                  </div>
                </div>
              </div>
            </TabsContent>
            <TabsContent value="log">
              <div className="rounded-md border overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Status</TableHead>
                      <TableHead>Número</TableHead>
                      <TableHead>Msg</TableHead>
                      <TableHead>Retorno/Erro</TableHead>
                      <TableHead>Data</TableHead>
                      <TableHead className="w-[50px]"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {queueJobs.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center">Sem eventos</TableCell>
                      </TableRow>
                    ) : (
                      queueJobs.map((j: any) => (
                        <TableRow key={j.id}>
                          <TableCell>
                            <Badge variant={j.status === "completed" ? "default" : j.status === "failed" ? "destructive" : "secondary"}>
                              {j.status}
                            </Badge>
                          </TableCell>
                          <TableCell>{j.data?.number ?? "-"}</TableCell>
                          <TableCell className="max-w-[200px] truncate" title={j.data?.text}>{j.data?.text ?? "-"}</TableCell>
                          <TableCell className="max-w-[200px] truncate">
                             {j.failedReason ? (
                               <span className="text-destructive">{j.failedReason}</span>
                             ) : (
                               typeof j.returnValue === "object" ? JSON.stringify(j.returnValue) : String(j.returnValue ?? "")
                             )}
                          </TableCell>
                          <TableCell>{formatEpoch(j.timestamp, j.delay, j.finishedOn, j.processedOn, j.status)}</TableCell>
                          <TableCell>
                            <Button variant="ghost" size="icon" onClick={() => setSelectedJob(j)}>
                              <Eye className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>

      <Dialog open={createTagOpen} onOpenChange={setCreateTagOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Criar etiqueta para leads selecionados</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <Input
              placeholder="Nome da etiqueta (ex: vip_clientes)"
              value={newTagName}
              onChange={(e) => setNewTagName(e.target.value)}
            />
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setCreateTagOpen(false)}>Cancelar</Button>
              <Button onClick={handleCreateTagForSelectedLeads} disabled={isCreatingTag}>
                {isCreatingTag ? "Aplicando..." : "Criar e aplicar"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!selectedJob} onOpenChange={(o) => !o && setSelectedJob(null)}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Detalhes do Job #{selectedJob?.id}</DialogTitle>
          </DialogHeader>
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="font-medium text-muted-foreground">Status:</span>
                <div className="mt-1">
                   <Badge variant={selectedJob?.status === "completed" ? "default" : selectedJob?.status === "failed" ? "destructive" : "secondary"}>
                      {selectedJob?.status}
                   </Badge>
                </div>
              </div>
              <div>
                <span className="font-medium text-muted-foreground">Data:</span>
                <div className="mt-1">{formatEpoch(selectedJob?.timestamp)}</div>
              </div>
            </div>

            <div>
              <h4 className="text-sm font-medium text-muted-foreground mb-2">Payload de Envio</h4>
              <pre className="bg-muted p-4 rounded-lg text-xs overflow-x-auto whitespace-pre-wrap">
                {JSON.stringify(selectedJob?.data, null, 2)}
              </pre>
            </div>

            {selectedJob?.failedReason && (
              <div>
                <h4 className="text-sm font-medium text-destructive mb-2">Erro (Falha)</h4>
                <pre className="bg-destructive/10 text-destructive p-4 rounded-lg text-xs overflow-x-auto whitespace-pre-wrap">
                  {selectedJob.failedReason}
                </pre>
              </div>
            )}

            {selectedJob?.returnValue && (
              <div>
                <h4 className="text-sm font-medium text-muted-foreground mb-2">Retorno do Worker</h4>
                <pre className="bg-muted p-4 rounded-lg text-xs overflow-x-auto whitespace-pre-wrap">
                  {typeof selectedJob.returnValue === "object" 
                    ? JSON.stringify(selectedJob.returnValue, null, 2) 
                    : selectedJob.returnValue}
                </pre>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
