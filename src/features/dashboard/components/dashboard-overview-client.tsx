 "use client"
 
 import * as React from "react"
 import { supabase } from "@/lib/supabase"
 import {
   Card,
   CardContent,
   CardDescription,
   CardHeader,
   CardTitle,
 } from "@/components/ui/card"
 import { SendIcon } from "lucide-react"
 import { Smartphone } from "lucide-react"
 import { MessageSquare } from "lucide-react"
 import { Tabs, TabsContent } from "@/components/ui/tabs"
import { ChartBarLabel } from "@/features/dashboard/components/chart-bar-label"
import { ChartCampaigns } from "@/features/dashboard/components/chart-campaigns"
import { ChartResponses } from "@/features/dashboard/components/chart-responses"
 import { DatePickerWithRange } from "@/features/dashboard/components/date-picker-with-range"
 import { type DateRange } from "react-day-picker"
 import { Badge } from "@/components/ui/badge"
 import LoaderOne from "@/components/ui/loader-one"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
 
 export function DashboardOverviewClient() {
  const [range, setRange] = React.useState<DateRange | undefined>(() => {
    try {
      const saved = localStorage.getItem("dashboardRange")
      if (saved) {
        const parsed = JSON.parse(saved)
        const from = parsed?.from ? new Date(parsed.from) : undefined
        const to = parsed?.to ? new Date(parsed.to) : undefined
        if (from && to) {
          return { from, to }
        }
      }
    } catch {}
    // Retorna undefined inicialmente se não houver cache
    return undefined
  })
  
  // Efeito para buscar a data da última atividade se não houver range
  React.useEffect(() => {
    const initRange = async () => {
      // Se já tiver range (do cache ou definido), não faz nada
      if (range?.from && range?.to) return

      try {
        // Tenta buscar a data da última mensagem enviada
        const { data: lastMessage } = await supabase
          .from("messages_update")
          .select("created_at")
          .order("created_at", { ascending: false })
          .limit(1)
          .single()

        const now = new Date()
        let fromDate = new Date()

        if (lastMessage?.created_at) {
          // Se encontrou última atividade, usa ela como início
          fromDate = new Date(lastMessage.created_at)
        } else {
          // Fallback para 7 dias atrás se não houver dados
          fromDate.setDate(now.getDate() - 7)
        }

        const newRange = { from: fromDate, to: now }
        setRange(newRange)
        
        // Salva no cache
        localStorage.setItem("dashboardRange", JSON.stringify({
          from: newRange.from.toISOString(),
          to: newRange.to.toISOString()
        }))
      } catch (error) {
        // Fallback em caso de erro
        const now = new Date()
        const from = new Date()
        from.setDate(now.getDate() - 7)
        setRange({ from, to: now })
      }
    }

    if (!range) {
      initRange()
    }
  }, [range])
  const [totalEnvios, setTotalEnvios] = React.useState<number | null>(null)
  const [loadingTotal, setLoadingTotal] = React.useState(false)
  const [activeChannels, setActiveChannels] = React.useState<number | null>(null)
  const [loadingInstances, setLoadingInstances] = React.useState(false)
  const [totalViews, setTotalViews] = React.useState<number | null>(null)
  const [loadingViews, setLoadingViews] = React.useState(false)
  const [totalInteractions, setTotalInteractions] = React.useState<number | null>(null)
  const [loadingInteractions, setLoadingInteractions] = React.useState(false)
  const [title, setTitle] = React.useState<string>("")
  const [campaigns, setCampaigns] = React.useState<{ id: string; name: string; createdAt: string | null }[]>([])
  const [selectedCampaignId, setSelectedCampaignId] = React.useState<string>("all")
 
 // range já inicializado com cache ou padrão; não precisa de efeito para carregar

  React.useEffect(() => {
    try {
      if (range?.from || range?.to) {
        const payload = {
          from: range?.from ? range.from.toISOString() : null,
          to: range?.to ? range.to.toISOString() : null,
        }
        localStorage.setItem("dashboardRange", JSON.stringify(payload))
      } else {
        localStorage.removeItem("dashboardRange")
      }
    } catch {}
  }, [range?.from, range?.to, selectedCampaignId])

  React.useEffect(() => {
    const loadCampaigns = async () => {
      try {
        const { data, error } = await supabase
          .from("campaigns")
          .select("id,name,status,created_at")
          .neq("status", "excluido")
          .order("created_at", { ascending: false })
        if (error || !Array.isArray(data)) {
          setCampaigns([])
          return
        }
        const list = data.map((c: any) => ({
          id: String(c.id),
          name: String(c.name || "").trim() || "Campanha",
          createdAt: c?.created_at ? String(c.created_at) : null,
        }))
        setCampaigns(list)
      } catch {
        setCampaigns([])
      }
    }
    loadCampaigns()
  }, [])

  React.useEffect(() => {
    if (selectedCampaignId === "all") return
    if (!campaigns.some((c) => c.id === selectedCampaignId)) {
      setSelectedCampaignId("all")
    }
  }, [campaigns, selectedCampaignId])

  const selectedCampaignStart = React.useMemo(() => {
    if (selectedCampaignId === "all") return undefined
    const campaign = campaigns.find((c) => c.id === selectedCampaignId)
    if (!campaign?.createdAt) return undefined
    const date = new Date(campaign.createdAt)
    if (Number.isNaN(date.getTime())) return undefined
    return new Date(date.getFullYear(), date.getMonth(), date.getDate())
  }, [campaigns, selectedCampaignId])

  React.useEffect(() => {
    if (!selectedCampaignStart) return
    setRange((prev) => {
      const nextFrom = selectedCampaignStart
      const nextTo = selectedCampaignStart
      const same =
        prev?.from?.getTime() === nextFrom.getTime() &&
        prev?.to?.getTime() === nextTo.getTime()
      if (same) return prev
      return { from: nextFrom, to: nextTo }
    })
  }, [selectedCampaignStart])

   const formatNumber = (n: number | null) => {
     if (n == null) return "-"
     return n.toLocaleString("pt-BR")
   }
 
   React.useEffect(() => {
     const fetchTotal = async () => {
       if (!range?.from || !range?.to) {
         setTotalEnvios(null)
         return
       }
       setLoadingTotal(true)
       try {
         const start = new Date(range.from)
         const end = new Date(range.to)
         end.setHours(23, 59, 59, 999)
        let query = supabase
           .from("leads")
           .select("*", { count: "exact", head: true })
           .eq("status", "enviado")
           .gte("sent_at", start.toISOString())
           .lte("sent_at", end.toISOString())
        if (selectedCampaignId !== "all") {
          query = query.eq("campaign_id", selectedCampaignId)
        }
        const { count, error } = await query
         if (error) {
           setTotalEnvios(null)
         } else {
           setTotalEnvios(typeof count === "number" ? count : 0)
         }
       } catch {
         setTotalEnvios(null)
       } finally {
         setLoadingTotal(false)
       }
     }
     fetchTotal()
   }, [range?.from, range?.to])
 
React.useEffect(() => {
  let timer: number | null = null
  const checkTitle = () => {
    try {
      const el = document.querySelector("span.text-base.font-semibold")
      const txt = el ? String(el.textContent || "").trim() : ""
      if (txt) {
        setTitle(txt)
        if (timer) window.clearInterval(timer)
        return
      }
    } catch {}
  }
  checkTitle()
  timer = window.setInterval(checkTitle, 300)
  return () => {
    if (timer) window.clearInterval(timer)
  }
}, [])

React.useEffect(() => {
  const loadInstances = async () => {
    try {
      if (!title) {
        setLoadingInstances(true)
        return
      }
      setLoadingInstances(true)
      const url = `/api/instances?title=${encodeURIComponent(title)}`
      const res = await fetch(url, { cache: "no-store" })
      const json = await res.json()
      const list = Array.isArray(json.instances) ? json.instances : []
      const connected = list.filter((i: any) => String(i?.status || "").toLowerCase() === "connected")
      setActiveChannels(connected.length)
    } catch {
      setActiveChannels(0)
    } finally {
      setLoadingInstances(false)
    }
  }
  loadInstances()
}, [title])
 
  React.useEffect(() => {
    const load = async () => {
      if (!range?.from || !range?.to) {
        setTotalViews(null)
        setTotalInteractions(null)
        return
      }
      const ids =
        selectedCampaignId === "all"
          ? campaigns.map((c) => c.id).filter(Boolean)
          : [selectedCampaignId]
      if (!ids.length) {
        setTotalViews(0)
        setTotalInteractions(0)
        return
      }
      setLoadingViews(true)
      setLoadingInteractions(true)
      try {
        const start = new Date(range.from)
        const end = new Date(range.to)
        end.setHours(23, 59, 59, 999)
        const phoneToCampaignIds = new Map<string, Set<string>>()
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
        const phoneKeys = Array.from(phoneToCampaignIds.keys())
        const uniqueReads = new Set<string>()
        try {
          const { data: reads } = await supabase
            .from("messages_update")
            .select("campaign_id, phone, state, created_at")
            .in("campaign_id", ids)
            .eq("state", "Read")
            .gte("created_at", start.toISOString())
            .lte("created_at", end.toISOString())
            .limit(100000)
          if (Array.isArray(reads)) {
            for (const r of reads as any[]) {
              const cid = String(r.campaign_id || "")
              const phone = String(r.phone || "").replace(/\D+/g, "")
              if (!cid || !phone) continue
              uniqueReads.add(`${cid}:${phone}`)
            }
          }
        } catch {}
        if (phoneKeys.length) {
          try {
            const { data: readsNull } = await supabase
              .from("messages_update")
              .select("campaign_id, phone, state, created_at")
              .is("campaign_id", null)
              .eq("state", "Read")
              .in("phone", phoneKeys)
              .gte("created_at", start.toISOString())
              .lte("created_at", end.toISOString())
              .limit(100000)
            if (Array.isArray(readsNull)) {
              for (const r of readsNull as any[]) {
                const phone = String(r.phone || "").replace(/\D+/g, "")
                if (!phone) continue
                const set = phoneToCampaignIds.get(phone)
                if (!set || set.size !== 1) continue
                const cid = Array.from(set)[0]
                uniqueReads.add(`${cid}:${phone}`)
              }
            }
          } catch {}
        }
        setTotalViews(uniqueReads.size)
        const uniqueInteractions = new Set<string>()
        try {
          const { data: interactions } = await supabase
            .from("webhook_teste2_messages")
            .select("campaign_id, phone, vote, created_at")
            .in("campaign_id", ids)
            .not("vote", "is", null)
            .gte("created_at", start.toISOString())
            .lte("created_at", end.toISOString())
            .limit(100000)
          if (Array.isArray(interactions)) {
            for (const i of interactions as any[]) {
              const phone = String(i.phone || "").replace(/\D+/g, "")
              const cid = String(i.campaign_id || "")
              if (!cid || !phone) continue
              uniqueInteractions.add(`${cid}:${phone}`)
            }
          }
        } catch {}
        if (phoneKeys.length) {
          try {
            const { data: interactionsNull } = await supabase
              .from("webhook_teste2_messages")
              .select("campaign_id, phone, vote, created_at")
              .is("campaign_id", null)
              .not("vote", "is", null)
              .in("phone", phoneKeys)
              .gte("created_at", start.toISOString())
              .lte("created_at", end.toISOString())
              .limit(100000)
            if (Array.isArray(interactionsNull)) {
              for (const i of interactionsNull as any[]) {
                const phone = String(i.phone || "").replace(/\D+/g, "")
                if (!phone) continue
                const set = phoneToCampaignIds.get(phone)
                if (!set || set.size !== 1) continue
                const cid = Array.from(set)[0]
                uniqueInteractions.add(`${cid}:${phone}`)
              }
            }
          } catch {}
        }
        setTotalInteractions(uniqueInteractions.size)
      } catch {
        setTotalViews(null)
        setTotalInteractions(null)
      } finally {
        setLoadingViews(false)
        setLoadingInteractions(false)
      }
    }
    load()
  }, [range?.from, range?.to, selectedCampaignId, campaigns])
 
   return (
    <Tabs defaultValue="overview" className="space-y-4">
      {loadingTotal && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-background/60 backdrop-blur-sm">
          <div className="flex flex-col items-center gap-3">
            <LoaderOne />
            <span className="text-sm font-medium text-foreground">Carregando...</span>
          </div>
        </div>
      )}
       <TabsContent value="overview" className="space-y-4">
         <div className="flex flex-wrap items-end gap-4">
           <DatePickerWithRange
             value={range}
             onChange={setRange}
             fromDate={selectedCampaignStart}
             toDate={selectedCampaignStart}
             lockedDate={selectedCampaignStart}
           />
           <div className="w-60">
             <Label htmlFor="dashboard-campaign" className="mb-2 block">
               Campanha
             </Label>
             <Select value={selectedCampaignId} onValueChange={setSelectedCampaignId}>
              <SelectTrigger id="dashboard-campaign" className="w-full">
                 <SelectValue placeholder="Todas as campanhas" />
               </SelectTrigger>
               <SelectContent>
                 <SelectItem value="all">Todas as campanhas</SelectItem>
                 {campaigns.map((campaign) => (
                   <SelectItem key={campaign.id} value={campaign.id}>
                     {campaign.name}
                   </SelectItem>
                 ))}
               </SelectContent>
             </Select>
           </div>
         </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
             <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
               <CardTitle className="text-sm font-medium">
                 Total de Envios
               </CardTitle>
               <SendIcon className="h-4 w-4 text-muted-foreground" />
             </CardHeader>
             <CardContent>
               <div className="text-2xl font-bold">
                 {loadingTotal ? "..." : formatNumber(totalEnvios)}
               </div>
             </CardContent>
           </Card>
          <Card>
             <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
               <CardTitle className="text-sm font-medium">
                Canais Ativos
               </CardTitle>
              <Smartphone className="h-4 w-4 text-muted-foreground" />
             </CardHeader>
             <CardContent>
              <div className="text-2xl font-bold">{loadingInstances ? "..." : (activeChannels ?? "-")}</div>
             </CardContent>
           </Card>
          <Card>
             <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total de Visualizações</CardTitle>
               <MessageSquare className="h-4 w-4 text-muted-foreground" />
             </CardHeader>
             <CardContent>
              <div className="text-2xl font-bold">
                {loadingViews ? "..." : formatNumber(totalViews)}
              </div>
             </CardContent>
           </Card>
          <Card>
             <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
             <CardTitle className="text-sm font-medium">Total de Interações</CardTitle>
              <MessageSquare className="h-4 w-4 text-muted-foreground" />
             </CardHeader>
             <CardContent>
              <div className="text-2xl font-bold">
                {loadingInteractions ? "..." : formatNumber(totalInteractions)}
              </div>
             </CardContent>
           </Card>
         </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
          <div className="col-span-4">
            <ChartBarLabel range={range} campaignId={selectedCampaignId} />
          </div>
          <div className="col-span-3">
            <ChartCampaigns range={range} campaignId={selectedCampaignId} />
          </div>
         </div>
        <div className="grid gap-4 md:grid-cols-1 lg:grid-cols-7">
          <div className="col-span-7">
            <ChartResponses campaignId={selectedCampaignId} />
          </div>
        </div>
       </TabsContent>
     </Tabs>
   )
 }
