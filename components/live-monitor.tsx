"use client"

import { useCallback, useMemo } from "react"
import {
  Heart,
  Droplets,
  Footprints,
  MapPin,
  Pause,
  Play,
  Square,
  Timer,
  TrendingUp,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { MetricCard } from "@/components/metric-card"
import { AlertBanner } from "@/components/alert-banner"
import { ConnectionQuality } from "@/components/connection-quality"
import { cn } from "@/lib/utils"
import {
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  ReferenceLine,
  Tooltip,
  Area,
  AreaChart,
  LineChart,
  Line,
} from "recharts"
import type { TimestampedReading, ClinicalAlert, ConnectionStatus } from "@/types"

interface LiveMonitorProps {
  seconds: number
  isRunning: boolean
  readings: TimestampedReading[]
  alerts: ClinicalAlert[]
  connectionStatus: ConnectionStatus
  latency: number | null
  connectedIp: string
  sixMinuteMark: boolean
  isDemoMode?: boolean
  onPause: () => void
  onResume: () => void
  onFinish: () => void
  onExtend: () => void
  onDismissAlert: (id: string) => void
}

function formatTime(s: number): string {
  const m = Math.floor(s / 60)
  const sec = s % 60
  return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`
}

function formatChartTime(elapsed: number): string {
  const m = Math.floor(elapsed / 60)
  const s = elapsed % 60
  return `${m}:${String(s).padStart(2, "0")}`
}

function ChartTooltipContent({
  active,
  payload,
  label,
}: {
  active?: boolean
  payload?: Array<{ value: number; dataKey: string; color?: string }>
  label?: string
}) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-lg border bg-card/95 px-3 py-2 shadow-xl backdrop-blur-sm">
      <p className="mb-1 text-[10px] font-medium text-muted-foreground">{label}</p>
      {payload.map((item) => {
        const unit = item.dataKey === "fc" ? "BPM" : "%"
        const name = item.dataKey === "fc" ? "FC" : "SpO2"
        return (
          <p key={item.dataKey} className="font-mono text-sm font-bold text-card-foreground">
            {name}: {item.value} {unit}
          </p>
        )
      })}
    </div>
  )
}

export function LiveMonitor({
  seconds,
  isRunning,
  readings,
  alerts,
  connectionStatus,
  latency,
  connectedIp,
  sixMinuteMark,
  isDemoMode,
  onPause,
  onResume,
  onFinish,
  onExtend,
  onDismissAlert,
}: LiveMonitorProps) {
  const latest = readings.length > 0 ? readings[readings.length - 1] : null

  const fcStatus = useCallback((): "normal" | "warning" | "critical" => {
    if (!latest) return "normal"
    if (latest.fc >= 140) return "critical"
    if (latest.fc >= 120) return "warning"
    return "normal"
  }, [latest])

  const spo2Status = useCallback((): "normal" | "warning" | "critical" => {
    if (!latest) return "normal"
    if (latest.spo2 < 90) return "critical"
    if (latest.spo2 < 95) return "warning"
    return "normal"
  }, [latest])

  const chartData = useMemo(() => {
    const data = readings.slice(-180)
    return data.map((r) => ({
      time: formatChartTime(r.elapsed),
      elapsed: r.elapsed,
      fc: r.fc,
      spo2: r.spo2,
    }))
  }, [readings])

  const avgFc = useMemo(() => {
    if (readings.length === 0) return 0
    const last30 = readings.slice(-30)
    return Math.round(last30.reduce((s, r) => s + r.fc, 0) / last30.length)
  }, [readings])

  const avgSpo2 = useMemo(() => {
    if (readings.length === 0) return 0
    const last30 = readings.slice(-30)
    return Math.round((last30.reduce((s, r) => s + r.spo2, 0) / last30.length) * 10) / 10
  }, [readings])

  const progress = Math.min((seconds / 360) * 100, 100)
  const circumference = 2 * Math.PI * 44
  const strokeDashoffset = circumference - (progress / 100) * circumference

  return (
    <div className="flex flex-col gap-6">
      {/* Alerts */}
      <AlertBanner alerts={alerts} onDismiss={onDismissAlert} />

      {/* Top bar: Status + Connection + Controls */}
      <div className="flex flex-col gap-5 rounded-2xl border border-border/50 bg-gradient-to-br from-card to-card/50 p-6 shadow-elevation-2 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-6">
          {/* Timer circle with enhanced styling */}
          <div className="relative flex h-24 w-24 shrink-0 items-center justify-center lg:h-28 lg:w-28">
            {/* Glow background */}
            <div className={cn(
              "absolute inset-0 rounded-full opacity-20 blur-xl",
              sixMinuteMark ? "bg-success" : "bg-primary"
            )} />
            
            <svg className="absolute inset-0 -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="44" fill="none" stroke="hsl(var(--muted))/0.3" strokeWidth="3" />
              <circle
                cx="50" cy="50" r="44" fill="none"
                stroke={sixMinuteMark ? "hsl(var(--success))" : "hsl(var(--primary))"}
                strokeWidth="3" strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-1000 ease-linear drop-shadow-md"
              />
            </svg>
            <div className="z-10 text-center">
              <span className="font-mono text-2xl font-bold tracking-tighter text-foreground lg:text-3xl">
                {formatTime(seconds)}
              </span>
              <p className="text-xs font-semibold text-muted-foreground mt-1">
                {sixMinuteMark ? "✓ Completado" : `${Math.round(progress)}%`}
              </p>
            </div>
          </div>

          {/* Connection */}
          <div className="flex flex-col gap-2">
            <ConnectionQuality status={connectionStatus} latency={latency} ip={connectedIp} />
            <div className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground bg-muted/30 rounded-lg px-3 py-1.5">
              <TrendingUp className="h-3.5 w-3.5" />
              <span className="font-mono">{readings.length}</span> lecturas
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2">
          {isRunning ? (
            <Button 
              variant="outline" 
              onClick={onPause} 
              className="gap-2 border-border/50" 
              size="sm"
            >
              <Pause className="h-4 w-4" /> Pausar
            </Button>
          ) : (
            <Button 
              variant="outline" 
              onClick={onResume} 
              className="gap-2 border-border/50" 
              size="sm"
            >
              <Play className="h-4 w-4" /> Reanudar
            </Button>
          )}
          {sixMinuteMark ? (
            <>
              <Button 
                onClick={onFinish} 
                className="gap-2 bg-gradient-to-r from-success to-success/80 hover:from-success/90 hover:to-success/70" 
                size="sm"
              >
                <Square className="h-4 w-4" /> Finalizar
              </Button>
              <Button 
                variant="outline" 
                onClick={onExtend} 
                className="border-border/50"
                size="sm"
              >
                Extender
              </Button>
            </>
          ) : (
            <Button 
              variant="destructive" 
              onClick={onFinish} 
              className="gap-2 shadow-lg" 
              size="sm"
            >
              <Square className="h-4 w-4" /> Detener
            </Button>
          )}
        </div>
      </div>

      {/* Six-minute banner */}
      {sixMinuteMark && (
        <div className="flex items-center gap-3 rounded-2xl border border-success/40 bg-gradient-to-r from-success/12 to-success/8 px-6 py-4 shadow-elevation-2">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-success/30 to-success/20 text-success font-bold">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <span className="text-base font-semibold text-foreground">
            Prueba de 6 minutos completada — Puede finalizar y generar el reporte
          </span>
        </div>
      )}

      {/* Metric cards */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <MetricCard
          label="Frecuencia Cardiaca"
          value={latest?.fc ?? "--"}
          unit="BPM"
          icon={<Heart className="h-5 w-5" />}
          status={fcStatus()}
          subtitle={avgFc > 0 ? `Prom: ${avgFc}` : undefined}
        />
        <MetricCard
          label="Saturacion O2"
          value={latest?.spo2 ?? "--"}
          unit="%"
          icon={<Droplets className="h-5 w-5" />}
          status={spo2Status()}
          subtitle={avgSpo2 > 0 ? `Prom: ${avgSpo2}` : undefined}
        />
        <MetricCard
          label="Pasos Totales"
          value={latest?.pasos ?? 0}
          icon={<Footprints className="h-5 w-5" />}
          subtitle={seconds > 0 ? `~${Math.round((latest?.pasos ?? 0) / (seconds / 60))}/min` : undefined}
        />
        <MetricCard
          label="Distancia"
          value={latest?.distancia ? latest.distancia.toFixed(1) : "0.0"}
          unit="m"
          icon={<MapPin className="h-5 w-5" />}
          subtitle={seconds > 0 ? `~${((latest?.distancia ?? 0) / (seconds / 60)).toFixed(0)} m/min` : undefined}
        />
      </div>

      {/* Charts */}
      <div className="grid gap-6 xl:grid-cols-2">
        {/* FC Chart */}
        <div className="rounded-2xl border border-border/50 bg-gradient-to-br from-card to-card/50 p-6 shadow-elevation-2">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[hsl(var(--chart-1))]/25 to-[hsl(var(--chart-1))]/10 font-semibold">
                <Heart className="h-5 w-5 text-[hsl(var(--chart-1))]" />
              </div>
              <div>
                <h4 className="text-base font-bold text-card-foreground">Frecuencia Cardiaca</h4>
                <p className="text-xs text-muted-foreground font-medium">Tiempo real (BPM)</p>
              </div>
            </div>
            {latest && (
              <span className={cn(
                "font-mono text-3xl font-bold tabular-nums rounded-xl px-3 py-1",
                fcStatus() === "normal" && "text-[hsl(var(--chart-1))] bg-[hsl(var(--chart-1))]/10",
                fcStatus() === "warning" && "text-warning bg-warning/10",
                fcStatus() === "critical" && "text-destructive bg-destructive/10",
              )}>
                {latest.fc}
              </span>
            )}
          </div>
          <div className="h-56 sm:h-64 lg:h-72">
            {chartData.length > 1 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 5, right: 10, left: -15, bottom: 0 }}>
                  <defs>
                    <linearGradient id="fcGradLive" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--chart-1))" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="hsl(var(--chart-1))" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" strokeOpacity={0.2} />
                  <XAxis dataKey="time" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
                  <YAxis domain={[50, 180]} tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} tickLine={false} axisLine={false} width={32} />
                  <Tooltip content={<ChartTooltipContent />} />
                  <ReferenceLine y={120} stroke="hsl(var(--warning))" strokeDasharray="6 4" strokeOpacity={0.6} label={{ value: "120", position: "right", fontSize: 9, fill: "hsl(var(--warning))" }} />
                  <ReferenceLine y={140} stroke="hsl(var(--destructive))" strokeDasharray="6 4" strokeOpacity={0.6} label={{ value: "140", position: "right", fontSize: 9, fill: "hsl(var(--destructive))" }} />
                  <Area type="monotone" dataKey="fc" stroke="hsl(var(--chart-1))" strokeWidth={2} fill="url(#fcGradLive)" dot={false} activeDot={{ r: 4, strokeWidth: 2, fill: "hsl(var(--card))" }} isAnimationActive={false} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center">
                <div className="text-center">
                  <Timer className="mx-auto h-8 w-8 text-muted-foreground/20" />
                  <p className="mt-2 text-sm text-muted-foreground">Esperando datos...</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* SpO2 Chart */}
        <div className="rounded-2xl border border-border/50 bg-gradient-to-br from-card to-card/50 p-6 shadow-elevation-2">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[hsl(var(--chart-2))]/25 to-[hsl(var(--chart-2))]/10 font-semibold">
                <Droplets className="h-5 w-5 text-[hsl(var(--chart-2))]" />
              </div>
              <div>
                <h4 className="text-base font-bold text-card-foreground">Saturación de Oxígeno</h4>
                <p className="text-xs text-muted-foreground font-medium">Tiempo real (%)</p>
              </div>
            </div>
            {latest && (
              <span className={cn(
                "font-mono text-3xl font-bold tabular-nums rounded-xl px-3 py-1",
                spo2Status() === "normal" && "text-[hsl(var(--chart-2))] bg-[hsl(var(--chart-2))]/10",
                spo2Status() === "warning" && "text-warning bg-warning/10",
                spo2Status() === "critical" && "text-destructive bg-destructive/10",
              )}>
                {latest.spo2}
              </span>
            )}
          </div>
          <div className="h-56 sm:h-64 lg:h-72">
            {chartData.length > 1 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 5, right: 10, left: -15, bottom: 0 }}>
                  <defs>
                    <linearGradient id="spo2GradLive" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--chart-2))" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="hsl(var(--chart-2))" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" strokeOpacity={0.2} />
                  <XAxis dataKey="time" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
                  <YAxis domain={[85, 100]} tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} tickLine={false} axisLine={false} width={32} />
                  <Tooltip content={<ChartTooltipContent />} />
                  <ReferenceLine y={90} stroke="hsl(var(--destructive))" strokeDasharray="6 4" strokeOpacity={0.6} label={{ value: "90%", position: "right", fontSize: 9, fill: "hsl(var(--destructive))" }} />
                  <ReferenceLine y={95} stroke="hsl(var(--warning))" strokeDasharray="6 4" strokeOpacity={0.6} label={{ value: "95%", position: "right", fontSize: 9, fill: "hsl(var(--warning))" }} />
                  <Area type="monotone" dataKey="spo2" stroke="hsl(var(--chart-2))" strokeWidth={2} fill="url(#spo2GradLive)" dot={false} activeDot={{ r: 4, strokeWidth: 2, fill: "hsl(var(--card))" }} isAnimationActive={false} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center">
                <div className="text-center">
                  <Timer className="mx-auto h-8 w-8 text-muted-foreground/20" />
                  <p className="mt-2 text-sm text-muted-foreground">Esperando datos...</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Combined overlay chart (smaller) */}
      {chartData.length > 5 && (
        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <div className="mb-3 flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10">
              <TrendingUp className="h-4 w-4 text-primary" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-card-foreground">Vista Combinada</h4>
              <p className="text-[10px] text-muted-foreground">FC y SpO2 superpuestos</p>
            </div>
            <div className="ml-auto flex items-center gap-4 text-[10px]">
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-4 rounded-full bg-[hsl(var(--chart-1))]" />
                <span className="text-muted-foreground">FC (BPM)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-4 rounded-full bg-[hsl(var(--chart-2))]" />
                <span className="text-muted-foreground">SpO2 (%)</span>
              </div>
            </div>
          </div>
          <div className="h-44 sm:h-52">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 5, right: 10, left: -15, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" strokeOpacity={0.3} />
                <XAxis dataKey="time" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
                <YAxis yAxisId="fc" domain={[50, 180]} tick={{ fontSize: 9, fill: "hsl(var(--chart-1))" }} tickLine={false} axisLine={false} width={30} />
                <YAxis yAxisId="spo2" orientation="right" domain={[85, 100]} tick={{ fontSize: 9, fill: "hsl(var(--chart-2))" }} tickLine={false} axisLine={false} width={30} />
                <Tooltip content={<ChartTooltipContent />} />
                <Line yAxisId="fc" type="monotone" dataKey="fc" stroke="hsl(var(--chart-1))" strokeWidth={2} dot={false} isAnimationActive={false} />
                <Line yAxisId="spo2" type="monotone" dataKey="spo2" stroke="hsl(var(--chart-2))" strokeWidth={2} dot={false} isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  )
}
