"use client"

import { Wifi, WifiOff, Signal } from "lucide-react"
import { cn } from "@/lib/utils"
import type { ConnectionStatus } from "@/types"

interface ConnectionQualityProps {
  status: ConnectionStatus
  latency: number | null
  ip: string
}

export function ConnectionQuality({ status, latency, ip }: ConnectionQualityProps) {
  const getStatusConfig = () => {
    switch (status) {
      case "connected":
        return { label: "Conectado", dotClass: "bg-gradient-to-r from-success to-success/70", icon: <Wifi className="h-4 w-4" /> }
      case "connecting":
        return { label: "Conectando...", dotClass: "bg-gradient-to-r from-warning to-warning/70 animate-pulse", icon: <Signal className="h-4 w-4" /> }
      case "error":
        return { label: "Error", dotClass: "bg-gradient-to-r from-destructive to-destructive/70", icon: <WifiOff className="h-4 w-4" /> }
      default:
        return { label: "Desconectado", dotClass: "bg-muted-foreground/30", icon: <WifiOff className="h-4 w-4" /> }
    }
  }

  const getLatencyColor = () => {
    if (latency === null) return "text-muted-foreground"
    if (latency < 100) return "text-success font-semibold"
    if (latency < 500) return "text-warning font-semibold"
    return "text-destructive font-semibold"
  }

  const config = getStatusConfig()

  return (
    <div className="flex items-center gap-3 rounded-xl border border-border/50 bg-gradient-to-r from-card to-card/60 px-4 py-3 text-sm shadow-elevation-2 transition-all">
      <div className="flex items-center gap-2.5">
        <span className={cn("h-3 w-3 rounded-full shadow-md", config.dotClass)} />
        <span className="font-semibold text-card-foreground">{config.label}</span>
      </div>
      {status === "connected" && ip && (
        <span className="font-mono text-xs font-medium text-muted-foreground bg-muted/40 px-2 py-1 rounded-md">{ip}</span>
      )}
      {status === "connected" && latency !== null && (
        <span className={cn("font-mono text-xs", getLatencyColor())}>
          {latency}ms
        </span>
      )}
    </div>
  )
}
