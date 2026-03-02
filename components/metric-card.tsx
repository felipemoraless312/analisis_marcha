"use client"

import { cn } from "@/lib/utils"
import type { ReactNode } from "react"

interface MetricCardProps {
  label: string
  value: string | number
  unit?: string
  icon: ReactNode
  status?: "normal" | "warning" | "critical"
  subtitle?: string
  className?: string
}

export function MetricCard({ label, value, unit, icon, status = "normal", subtitle, className }: MetricCardProps) {
  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-2xl border backdrop-blur-md transition-all duration-300",
        "bg-gradient-to-br from-card to-card/80",
        status === "normal" && "border-border/50 shadow-elevation-2 hover:shadow-elevation-3 hover:-translate-y-0.5",
        status === "warning" && "border-warning/30 bg-gradient-to-br from-warning/8 to-warning/5 shadow-elevation-2 hover:shadow-elevation-3",
        status === "critical" && "border-destructive/40 bg-gradient-to-br from-destructive/10 to-destructive/5 animate-pulse shadow-elevation-3",
        className
      )}
    >
      {/* Glow effect background */}
      <div 
        className={cn(
          "absolute -inset-1 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-xl -z-10",
          status === "normal" && "bg-gradient-to-r from-primary/20 to-accent/20",
          status === "warning" && "bg-warning/20",
          status === "critical" && "bg-destructive/20"
        )}
      />

      {/* Top accent line */}
      {status !== "normal" && (
        <div
          className={cn(
            "absolute inset-x-0 top-0 h-1 bg-gradient-to-r",
            status === "warning" && "from-warning to-warning/50",
            status === "critical" && "from-destructive to-destructive/50"
          )}
        />
      )}

      <div className="flex items-start gap-4">
        {/* Icon with gradient background */}
        <div
          className={cn(
            "flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl font-semibold transition-all duration-300",
            "shadow-lg group-hover:scale-110",
            status === "normal" && "bg-gradient-to-br from-primary/20 to-primary/10 text-primary",
            status === "warning" && "bg-gradient-to-br from-warning/25 to-warning/15 text-warning",
            status === "critical" && "bg-gradient-to-br from-destructive/25 to-destructive/15 text-destructive"
          )}
        >
          {icon}
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</p>
          <div className="mt-2 flex items-baseline gap-2">
            <span
              className={cn(
                "font-mono text-3xl font-bold tracking-tighter",
                status === "normal" && "text-card-foreground",
                status === "warning" && "text-warning",
                status === "critical" && "text-destructive"
              )}
            >
              {value}
            </span>
            {unit && (
              <span className="text-sm font-semibold text-muted-foreground">{unit}</span>
            )}
          </div>
          {subtitle && (
            <p className="mt-1 font-mono text-xs text-muted-foreground/70">{subtitle}</p>
          )}
        </div>
      </div>
    </div>
  )
}
