"use client"

import { AlertTriangle, X, WifiOff, Heart, Droplets, Clock } from "lucide-react"
import { cn } from "@/lib/utils"
import type { ClinicalAlert } from "@/types"

interface AlertBannerProps {
  alerts: ClinicalAlert[]
  onDismiss: (id: string) => void
}

const alertIcons: Record<ClinicalAlert["type"], React.ReactNode> = {
  fc_high: <Heart className="h-5 w-5" />,
  fc_very_high: <Heart className="h-5 w-5" />,
  spo2_low: <Droplets className="h-5 w-5" />,
  connection_lost: <WifiOff className="h-5 w-5" />,
  latency_high: <Clock className="h-5 w-5" />,
}

export function AlertBanner({ alerts, onDismiss }: AlertBannerProps) {
  const activeAlerts = alerts.filter((a) => !a.dismissed)
  if (activeAlerts.length === 0) return null

  return (
    <div className="flex flex-col gap-3">
      {activeAlerts.map((alert) => (
        <div
          key={alert.id}
          className={cn(
            "relative overflow-hidden flex items-center gap-3 rounded-xl border px-4 py-3.5 text-sm font-semibold shadow-elevation-2 animate-in slide-in-from-top-2 transition-all duration-300",
            alert.severity === "warning" && "border-warning/30 bg-gradient-to-r from-warning/12 to-warning/8 text-foreground",
            alert.severity === "critical" && "border-destructive/40 bg-gradient-to-r from-destructive/15 to-destructive/10 text-foreground"
          )}
          role="alert"
        >
          {/* Top accent line */}
          <div
            className={cn(
              "absolute inset-x-0 top-0 h-1 bg-gradient-to-r",
              alert.severity === "warning" && "from-warning/60 to-warning/30",
              alert.severity === "critical" && "from-destructive/70 to-destructive/40"
            )}
          />

          <div
            className={cn(
              "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg font-semibold",
              alert.severity === "warning" && "bg-warning/20 text-warning",
              alert.severity === "critical" && "bg-destructive/25 text-destructive"
            )}
          >
            {alertIcons[alert.type] ?? <AlertTriangle className="h-5 w-5" />}
          </div>
          <span className="flex-1">{alert.message}</span>
          <button
            onClick={() => onDismiss(alert.id)}
            className="shrink-0 rounded-md p-1.5 opacity-50 transition-all hover:opacity-100 hover:bg-white/10 dark:hover:bg-black/20"
            aria-label="Cerrar alerta"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  )
}
