"use client"

import React from "react"
import LoaderOne from "@/components/ui/loader-one"
import { toast } from "sonner"
import { NotificationListener } from "@/features/notifications/notification-listener"

type Props = {
  children: React.ReactNode
}

export default function AppBoot({ children }: Props) {
  const [ready, setReady] = React.useState(false)

  React.useEffect(() => {
    let cancelled = false
    const run = async () => {
      const started = Date.now()
      try {
        const [helloRes, instRes] = await Promise.allSettled([
          fetch("/api/hello", { cache: "no-store" }),
          fetch("/api/instances?provider=uazapi", { cache: "no-store" }),
        ])
        let okHello = false
        if (helloRes.status === "fulfilled" && helloRes.value.ok) {
          try {
            const h = await helloRes.value.json()
            okHello = !!h?.ok
            if (!okHello) {
              const supErr = h?.supabase?.error || null
              const redisErr = h?.redis?.error || null
              const uazErr = h?.uazapiAdmin?.error || null
              
              const parts: string[] = []
              if (supErr) parts.push(`Supabase: ${supErr}`)
              if (redisErr) parts.push(`Redis: ${redisErr}`)
              if (uazErr) parts.push(`UAZAPI: ${uazErr}`)
              
              const msg = parts.join(" • ")
              toast.warning(msg || "Inicialização parcial")
            }
          } catch {}
        }
        if (instRes.status === "fulfilled" && instRes.value.ok) {
          try {
            const j = await instRes.value.json()
            const n = Array.isArray(j?.instances) ? j.instances.length : 0
            if (n === 0) {
              toast.warning("Nenhum canal UAZAPI conectado")
            }
          } catch {}
        }
      } catch {}
      const elapsed = Date.now() - started
      const min = 500
      const wait = elapsed < min ? min - elapsed : 0
      setTimeout(() => {
        if (!cancelled) setReady(true)
      }, wait)
    }
    run()
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <>
      <NotificationListener />
      {children}
      {!ready && (
        <div className="fixed inset-0 z-[1000] grid place-items-center bg-background/60 backdrop-blur-sm">
          <div className="flex flex-col items-center gap-3">
            <LoaderOne />
            <span className="text-sm font-medium text-foreground">Carregando...</span>
          </div>
        </div>
      )}
    </>
  )
}
