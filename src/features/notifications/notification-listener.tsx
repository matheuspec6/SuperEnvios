"use client"

import { useEffect } from "react"
import { supabase } from "@/lib/supabase"
import { toast } from "sonner"

export function NotificationListener() {
  useEffect(() => {
    // Request permission on mount if needed
    if (typeof window !== "undefined" && "Notification" in window) {
      if (Notification.permission === "default") {
        Notification.requestPermission()
      }
    }

    const channel = supabase
      .channel('public:notifications')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
        },
        (payload) => {
          const newNotification = payload.new as any
          
          // Show Toast inside app
          toast(newNotification.title || "Nova Notificação", {
            description: newNotification.message,
            action: newNotification.metadata?.click_url ? {
                label: "Abrir",
                onClick: () => window.open(newNotification.metadata.click_url, "_blank")
            } : undefined
          })

          // Show Browser Notification (System Level)
          if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "granted") {
            try {
              const n = new Notification(newNotification.title || "FarmZap", {
                body: newNotification.message,
                icon: "/favicon.ico",
                data: { url: newNotification.metadata?.click_url }
              })
              n.onclick = (e) => {
                  e.preventDefault()
                  if (n.data?.url) window.open(n.data.url, "_blank")
              }
            } catch (e) {
              console.error("Failed to show browser notification", e)
            }
          }
        }
      )
      .subscribe((status) => {
        console.log("Notification Channel Status:", status)
      })

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  return null
}
