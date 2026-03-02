"use client"

import { useMemo } from "react"
import {
  Heart,
  Droplets,
  Footprints,
  MapPin,
  Clock,
  Activity,
  TrendingDown,
  TrendingUp,
  ArrowLeft,
  FileDown,
  FlaskConical,
  User,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  ReferenceLine,
  BarChart,
  Bar,
} from "recharts"
import { cn } from "@/lib/utils"
import type { TestRecord } from "@/hooks/use-test-history"

interface RecordDetailProps {
  record: TestRecord
  onBack: () => void
  onDownloadPdf: () => void
  onDownloadCsv: () => void
}

function formatDate(ts: number): string {
  return new Date(ts).toLocaleDateString("es-MX", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

function formatDuration(s: number): string {
  const m = Math.floor(s / 60)
  const sec = s % 60
  return `${m} min ${sec} seg`
}

function formatChartTime(elapsed: number): string {
  const m = Math.floor(elapsed / 60)
  const s = elapsed % 60
  return `${m}:${String(s).padStart(2, "0")}`
}

function ChartTooltip({ active, payload, label, unit }: { active?: boolean; payload?: Array<{ value: number }>; label?: string; unit: string }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-lg border bg-card px-3 py-2 shadow-xl">
      <p className="text-[10px] font-medium text-muted-foreground">{label}</p>
      <p className="font-mono text-sm font-bold text-card-foreground">
        {payload[0].value} {unit}
      </p>
    </div>
  )
}

function StatCard({ label, value, unit, icon, color }: {
  label: string
  value: string | number
  unit?: string
  icon: React.ReactNode
  color?: string
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl border bg-card p-4">
      <div className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl", color || "bg-primary/10 text-primary")}>
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-[11px] font-medium text-muted-foreground">{label}</p>
        <p className="font-mono text-lg font-bold leading-tight text-card-foreground">
          {value}
          {unit && <span className="ml-1 text-xs font-normal text-muted-foreground">{unit}</span>}
        </p>
      </div>
    </div>
  )
}

export function RecordDetail({ record, onBack, onDownloadPdf, onDownloadCsv }: RecordDetailProps) {
  const { patient, stats, readings, observations, completedAt, isDemo } = record

  const fcChartData = useMemo(() => {
    const step = Math.max(1, Math.floor(readings.length / 180))
    return readings.filter((_, i) => i % step === 0).map((r) => ({
      time: formatChartTime(r.elapsed),
      fc: r.fc,
    }))
  }, [readings])

  const spo2ChartData = useMemo(() => {
    const step = Math.max(1, Math.floor(readings.length / 180))
    return readings.filter((_, i) => i % step === 0).map((r) => ({
      time: formatChartTime(r.elapsed),
      spo2: r.spo2,
    }))
  }, [readings])

  const speedData = useMemo(() => {
    return stats.speedPerMinute.map((speed, i) => ({
      minute: `Min ${i + 1}`,
      speed: Math.round(speed * 10) / 10,
    }))
  }, [stats.speedPerMinute])

  const vo2 = stats.totalDistance > 0 && patient.edad > 0
    ? Math.round((0.03 * stats.totalDistance + 3.98) * 10) / 10
    : null

  const fcTarget70 = Math.round((220 - patient.edad) * 0.7)
  const fcTarget85 = Math.round((220 - patient.edad) * 0.85)

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex flex-col gap-4 rounded-xl border bg-card p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={onBack} className="h-9 w-9 shrink-0">
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
            <User className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-card-foreground">{patient.nombre}</h2>
              {isDemo && (
                <Badge variant="outline" className="gap-1 text-[10px]">
                  <FlaskConical className="h-2.5 w-2.5" />
                  Demo
                </Badge>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              {formatDate(completedAt)} &middot; {patient.edad} a, {patient.altura} cm &middot; {patient.tipoCirugia}
            </p>
          </div>
        </div>
        <div className="flex gap-2 pl-12 sm:pl-0">
          <Button variant="outline" size="sm" className="gap-1.5" onClick={onDownloadCsv}>
            <FileDown className="h-3.5 w-3.5" />
            CSV
          </Button>
          <Button size="sm" className="gap-1.5" onClick={onDownloadPdf}>
            <FileDown className="h-3.5 w-3.5" />
            PDF
          </Button>
        </div>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Duracion" value={formatDuration(stats.duration)} icon={<Clock className="h-4 w-4" />} />
        <StatCard label="Distancia" value={stats.totalDistance.toFixed(1)} unit="m" icon={<MapPin className="h-4 w-4" />} color="bg-[hsl(var(--chart-2))]/10 text-[hsl(var(--chart-2))]" />
        <StatCard label="Pasos" value={stats.totalSteps} icon={<Footprints className="h-4 w-4" />} />
        <StatCard label="FC Promedio" value={stats.fcAvg} unit="BPM" icon={<Heart className="h-4 w-4" />} color="bg-[hsl(var(--chart-1))]/10 text-[hsl(var(--chart-1))]" />
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="FC Min" value={stats.fcMin} unit="BPM" icon={<TrendingDown className="h-4 w-4" />} color="bg-[hsl(var(--chart-1))]/10 text-[hsl(var(--chart-1))]" />
        <StatCard label="FC Max" value={stats.fcMax} unit="BPM" icon={<TrendingUp className="h-4 w-4" />} color="bg-[hsl(var(--chart-1))]/10 text-[hsl(var(--chart-1))]" />
        <StatCard label="SpO2 Prom" value={stats.spo2Avg} unit="%" icon={<Droplets className="h-4 w-4" />} color="bg-[hsl(var(--chart-2))]/10 text-[hsl(var(--chart-2))]" />
        <StatCard label="SpO2 Min" value={stats.spo2Min} unit="%" icon={<TrendingDown className="h-4 w-4" />} color="bg-[hsl(var(--chart-2))]/10 text-[hsl(var(--chart-2))]" />
      </div>

      {vo2 && (
        <div className="flex items-center gap-4 rounded-xl border border-primary/20 bg-primary/[0.03] p-5">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Activity className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-muted-foreground">VO2 max estimado (Cahalin)</p>
            <p className="font-mono text-2xl font-bold text-primary">
              {vo2} <span className="text-sm font-medium text-muted-foreground">mL/kg/min</span>
            </p>
          </div>
        </div>
      )}

      {/* FC Chart */}
      <div className="rounded-xl border bg-card p-5 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[hsl(var(--chart-1))]/10">
            <Heart className="h-4 w-4 text-[hsl(var(--chart-1))]" />
          </div>
          <h4 className="text-sm font-bold text-card-foreground">Frecuencia Cardiaca</h4>
        </div>
        <div className="h-64 lg:h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={fcChartData} margin={{ top: 5, right: 10, left: -15, bottom: 0 }}>
              <defs>
                <linearGradient id="fcGradHist" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--chart-1))" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="hsl(var(--chart-1))" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" strokeOpacity={0.5} />
              <XAxis dataKey="time" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} tickLine={false} axisLine={{ stroke: "hsl(var(--border))" }} interval="preserveStartEnd" />
              <YAxis domain={[50, 180]} tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} tickLine={false} axisLine={{ stroke: "hsl(var(--border))" }} width={35} />
              <Tooltip content={<ChartTooltip unit="BPM" />} />
              <ReferenceLine y={fcTarget70} stroke="hsl(var(--success))" strokeDasharray="6 4" strokeOpacity={0.6} label={{ value: `70% (${fcTarget70})`, fontSize: 9, fill: "hsl(var(--success))" }} />
              <ReferenceLine y={fcTarget85} stroke="hsl(var(--warning))" strokeDasharray="6 4" strokeOpacity={0.6} label={{ value: `85% (${fcTarget85})`, fontSize: 9, fill: "hsl(var(--warning))" }} />
              <Area type="monotone" dataKey="fc" stroke="hsl(var(--chart-1))" strokeWidth={2} fill="url(#fcGradHist)" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* SpO2 Chart */}
      <div className="rounded-xl border bg-card p-5 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[hsl(var(--chart-2))]/10">
            <Droplets className="h-4 w-4 text-[hsl(var(--chart-2))]" />
          </div>
          <h4 className="text-sm font-bold text-card-foreground">Saturacion de Oxigeno</h4>
        </div>
        <div className="h-64 lg:h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={spo2ChartData} margin={{ top: 5, right: 10, left: -15, bottom: 0 }}>
              <defs>
                <linearGradient id="spo2GradHist" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--chart-2))" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="hsl(var(--chart-2))" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" strokeOpacity={0.5} />
              <XAxis dataKey="time" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} tickLine={false} axisLine={{ stroke: "hsl(var(--border))" }} interval="preserveStartEnd" />
              <YAxis domain={[85, 100]} tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} tickLine={false} axisLine={{ stroke: "hsl(var(--border))" }} width={35} />
              <Tooltip content={<ChartTooltip unit="%" />} />
              <ReferenceLine y={90} stroke="hsl(var(--destructive))" strokeDasharray="6 4" strokeOpacity={0.6} label={{ value: "Critico 90%", fontSize: 9, fill: "hsl(var(--destructive))" }} />
              <ReferenceLine y={95} stroke="hsl(var(--warning))" strokeDasharray="6 4" strokeOpacity={0.6} label={{ value: "Alerta 95%", fontSize: 9, fill: "hsl(var(--warning))" }} />
              <Area type="monotone" dataKey="spo2" stroke="hsl(var(--chart-2))" strokeWidth={2} fill="url(#spo2GradHist)" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Speed chart */}
      {speedData.length > 0 && (
        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[hsl(var(--chart-5))]/10">
              <TrendingUp className="h-4 w-4 text-[hsl(var(--chart-5))]" />
            </div>
            <h4 className="text-sm font-bold text-card-foreground">Velocidad por Minuto</h4>
          </div>
          <div className="h-52 lg:h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={speedData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" strokeOpacity={0.5} vertical={false} />
                <XAxis dataKey="minute" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} tickLine={false} axisLine={{ stroke: "hsl(var(--border))" }} />
                <YAxis tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} tickLine={false} axisLine={{ stroke: "hsl(var(--border))" }} width={35} unit=" m" />
                <Tooltip content={<ChartTooltip unit="m/min" />} />
                <Bar dataKey="speed" fill="hsl(var(--chart-5))" radius={[6, 6, 0, 0]} maxBarSize={48} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Observations */}
      {observations.trim() && (
        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Observaciones Clinicas
          </h4>
          <p className="text-sm leading-relaxed text-card-foreground whitespace-pre-wrap">{observations}</p>
        </div>
      )}
    </div>
  )
}
