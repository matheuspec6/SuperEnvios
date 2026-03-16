"use client"

import * as React from "react"
import { supabase } from "@/lib/supabase"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"

type WebhookEvent = {
  id: string
  provider: string | null
  event_type: string | null
  received_at: string | null
  headers: any
  payload: any
  raw_body: string | null
  status: string | null
  delivery_id: string | null
}

export default function TesteWebhooksPage() {
  const [events, setEvents] = React.useState<WebhookEvent[]>([])
  const [live, setLive] = React.useState(true)
  const [filter, setFilter] = React.useState("")
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  const fetchLatest = async () => {
    setLoading(true)
    setError(null)
    try {
      const { data, error } = await supabase
        .from("webhook_events")
        .select("*")
        .order("received_at", { ascending: false })
        .limit(50)
      if (error) throw error
      setEvents((data || []) as any)
    } catch (e: any) {
      setError(e?.message || "Falha ao carregar")
    } finally {
      setLoading(false)
    }
  }

  React.useEffect(() => {
    fetchLatest()
  }, [])

  React.useEffect(() => {
    if (!live) return
    const channel = supabase
      .channel("realtime:webhook_events")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "webhook_events" },
        (payload: any) => {
          const newRow = payload?.new as WebhookEvent
          setEvents((prev) => [newRow, ...prev].slice(0, 100))
        }
      )
      .subscribe()
    return () => {
      supabase.removeChannel(channel)
    }
  }, [live])

  const filtered = events.filter((e) => {
    const q = filter.trim().toLowerCase()
    if (!q) return true
    const joined =
      [
        e.provider ?? "",
        e.event_type ?? "",
        e.delivery_id ?? "",
        JSON.stringify(e.payload || {}),
        e.raw_body ?? "",
      ].join(" ").toLowerCase()
    return joined.includes(q)
  })

  return (
    <div className="flex-1 space-y-6 p-8 pt-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">Teste de Webhooks</h2>
        <div className="flex items-center gap-2">
          <Button variant={live ? "default" : "outline"} onClick={() => setLive((v) => !v)}>
            {live ? "Live ON" : "Live OFF"}
          </Button>
          <Button variant="outline" onClick={fetchLatest} disabled={loading}>
            Atualizar
          </Button>
        </div>
      </div>

      {error && (
        <Card>
          <CardContent className="p-4">
            <Badge variant="destructive">{error}</Badge>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            <div className="space-y-2">
              <label className="text-sm font-medium">Filtro</label>
              <Input
                placeholder="messages, 5511..., delivery id, etc."
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline">Total: {events.length}</Badge>
              <Badge>Exibindo: {filtered.length}</Badge>
            </div>
          </div>
          <Separator className="my-2" />
          <div className="space-y-2">
            {filtered.map((ev) => {
              const et = (ev.event_type || "").toLowerCase()
              const isMsg = et.includes("message") || et.includes("messages")
              return (
                <div key={ev.id} className="rounded-md border p-3 flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Badge variant={isMsg ? "default" : "outline"}>
                        {ev.event_type || "sem_tipo"}
                      </Badge>
                      <Badge variant="outline">{ev.provider || "?"}</Badge>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {ev.received_at ? new Date(ev.received_at).toLocaleString() : ""}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <div className="text-xs text-muted-foreground">Delivery</div>
                      <div className="text-sm break-all">{ev.delivery_id || "-"}</div>
                    </div>
                    <div className="space-y-1">
                      <div className="text-xs text-muted-foreground">Headers</div>
                      <pre className="text-xs bg-muted rounded-md p-2 overflow-auto">
                        {JSON.stringify(ev.headers || {}, null, 2)}
                      </pre>
                    </div>
                    <div className="space-y-1 md:col-span-2">
                      <div className="text-xs text-muted-foreground">Payload</div>
                      <pre className="text-xs bg-muted rounded-md p-2 overflow-auto">
                        {ev.payload ? JSON.stringify(ev.payload, null, 2) : (ev.raw_body || "-")}
                      </pre>
                    </div>
                  </div>
                </div>
              )
            })}
            {filtered.length === 0 && (
              <div className="rounded-md border p-3 text-sm text-muted-foreground">
                Nenhum evento encontrado
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
