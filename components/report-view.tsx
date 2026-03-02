"use client"

import { useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import {
  Heart,
  Droplets,
  Footprints,
  MapPin,
  Clock,
  FileDown,
  RotateCcw,
  Activity,
  TrendingDown,
  TrendingUp,
} from "lucide-react"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  ReferenceLine,
  Area,
  AreaChart,
} from "recharts"
import type { PatientData, TimestampedReading, TestStatistics } from "@/types"

interface ReportViewProps {
  patient: PatientData
  readings: TimestampedReading[]
  stats: TestStatistics
  observations: string
  onObservationsChange: (v: string) => void
  onDownloadPdf: () => void
  onDownloadCsv: () => void
  onNewTest: () => void
}

function formatDuration(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60)
  const s = totalSeconds % 60
  return `${m} min ${s} seg`
}

function formatChartTime(elapsed: number): string {
  const m = Math.floor(elapsed / 60)
  const s = elapsed % 60
  return `${m}:${String(s).padStart(2, "0")}`
}

function StatBox({
  label,
  value,
  unit,
  icon,
  accent,
}: {
  label: string
  value: string | number
  unit?: string
  icon: React.ReactNode
  accent?: string
}) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-border/50 bg-gradient-to-br from-card to-card/50 p-5 shadow-elevation-2">
      <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl font-semibold ${accent || "bg-gradient-to-br from-primary/25 to-primary/10 text-primary"}`}>
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</p>
        <p className="font-mono text-2xl font-bold text-card-foreground">
          {value}
          {unit && <span className="ml-1 text-sm font-medium text-muted-foreground">{unit}</span>}
        </p>
      </div>
    </div>
  )
}

function ReportTooltip({ active, payload, label, unit }: { active?: boolean; payload?: Array<{ value: number; dataKey: string }>; label?: string; unit: string }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-lg border bg-card px-3 py-2 shadow-lg">
      <p className="text-[10px] font-medium text-muted-foreground">{label}</p>
      <p className="font-mono text-sm font-bold text-card-foreground">{payload[0].value} {unit}</p>
    </div>
  )
}

export function ReportView({
  patient,
  readings,
  stats,
  observations,
  onObservationsChange,
  onDownloadPdf,
  onDownloadCsv,
  onNewTest,
}: ReportViewProps) {
  const fcChartData = useMemo(() => {
    const step = Math.max(1, Math.floor(readings.length / 120))
    return readings
      .filter((_, i) => i % step === 0)
      .map((r) => ({ time: formatChartTime(r.elapsed), fc: r.fc }))
  }, [readings])

  const spo2ChartData = useMemo(() => {
    const step = Math.max(1, Math.floor(readings.length / 120))
    return readings
      .filter((_, i) => i % step === 0)
      .map((r) => ({ time: formatChartTime(r.elapsed), spo2: r.spo2 }))
  }, [readings])

  const speedChartData = useMemo(() => {
    return stats.speedPerMinute.map((speed, i) => ({ minute: `Min ${i + 1}`, speed: Math.round(speed * 10) / 10 }))
  }, [stats.speedPerMinute])

  const vo2Estimate = useMemo(() => {
    if (stats.totalDistance <= 0 || patient.edad <= 0) return null
    return Math.round((0.03 * stats.totalDistance + 3.98) * 10) / 10
  }, [stats.totalDistance, patient.edad])

  const fcTarget70 = Math.round((220 - patient.edad) * 0.7)
  const fcTargetMax = Math.round((220 - patient.edad) * 0.85)

  return (
    <div className="flex flex-col gap-8">
      {/* Header */}
      <div className="flex flex-col gap-4 rounded-2xl border border-border/50 bg-gradient-to-br from-card to-card/50 p-8 shadow-elevation-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent text-primary-foreground font-bold">
              <Activity className="h-5 w-5" />
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-card-foreground">Reporte 6MWT</h2>
          </div>
          <p className="mt-2 text-sm text-muted-foreground font-medium">
            {new Date().toLocaleDateString("es-MX", { year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit" })}
          </p>
        </div>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            onClick={onDownloadCsv} 
            className="gap-2 border-border/50" 
            size="sm"
          >
            <FileDown className="h-4 w-4" />
            CSV
          </Button>
          <Button 
            onClick={onDownloadPdf} 
            className="gap-2 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 shadow-lg" 
            size="sm"
          >
            <FileDown className="h-4 w-4" />
            PDF
          </Button>
        </div>
      </div>

      {/* Patient info */}
      <div className="rounded-2xl border border-border/50 bg-gradient-to-br from-card to-card/50 p-6 shadow-elevation-2">
        <h3 className="mb-4 text-xs font-bold uppercase tracking-wider text-muted-foreground">Datos del Paciente</h3>
        <div className="grid grid-cols-2 gap-x-8 gap-y-4 text-sm md:grid-cols-3">
          {[
            ["Nombre", patient.nombre],
            ["Edad", `${patient.edad} años`],
            ["Altura", `${patient.altura} cm`],
            ["Cirugía", patient.tipoCirugia],
            ["Fecha op.", patient.fechaOperacion],
            ["FC objetivo (70-85%)", `${fcTarget70}-${fcTargetMax} BPM`],
          ].map(([label, value]) => (
            <div key={label}>
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}:</span>
              <p className="font-semibold text-card-foreground mt-1">{value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatBox label="Duración" value={formatDuration(stats.duration)} icon={<Clock className="h-5 w-5" />} />
        <StatBox label="Distancia Total" value={stats.totalDistance.toFixed(1)} unit="m" icon={<MapPin className="h-5 w-5" />} accent="bg-gradient-to-br from-[hsl(var(--chart-2))]/25 to-[hsl(var(--chart-2))]/10 text-[hsl(var(--chart-2))]" />
        <StatBox label="Pasos Totales" value={stats.totalSteps} icon={<Footprints className="h-5 w-5" />} />
        <StatBox label="FC Promedio" value={stats.fcAvg} unit="BPM" icon={<Heart className="h-5 w-5" />} accent="bg-gradient-to-br from-[hsl(var(--chart-1))]/25 to-[hsl(var(--chart-1))]/10 text-[hsl(var(--chart-1))]" />
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatBox label="FC Mínima" value={stats.fcMin} unit="BPM" icon={<TrendingDown className="h-5 w-5" />} accent="bg-gradient-to-br from-[hsl(var(--chart-1))]/25 to-[hsl(var(--chart-1))]/10 text-[hsl(var(--chart-1))]" />
        <StatBox label="FC Máxima" value={stats.fcMax} unit="BPM" icon={<TrendingUp className="h-5 w-5" />} accent="bg-gradient-to-br from-[hsl(var(--chart-1))]/25 to-[hsl(var(--chart-1))]/10 text-[hsl(var(--chart-1))]" />
        <StatBox label="SpO2 Promedio" value={stats.spo2Avg} unit="%" icon={<Droplets className="h-5 w-5" />} accent="bg-gradient-to-br from-[hsl(var(--chart-2))]/25 to-[hsl(var(--chart-2))]/10 text-[hsl(var(--chart-2))]" />
        <StatBox label="SpO2 Mínima" value={stats.spo2Min} unit="%" icon={<TrendingDown className="h-5 w-5" />} accent="bg-gradient-to-br from-[hsl(var(--chart-2))]/25 to-[hsl(var(--chart-2))]/10 text-[hsl(var(--chart-2))]" />
      </div>

      {vo2Estimate && (
        <div className="flex items-center gap-4 rounded-2xl border border-primary/30 bg-gradient-to-r from-primary/12 to-primary/8 p-6 shadow-elevation-2">
          <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-primary/25 to-primary/10 text-primary font-bold">
            <Activity className="h-7 w-7" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">VO2 max estimado (fórmula Cahalin)</p>
            <p className="font-mono text-3xl font-bold text-primary mt-1">{vo2Estimate} <span className="text-sm font-semibold text-muted-foreground">mL/kg/min</span></p>
          </div>
        </div>
      )}

      {/* Charts section */}
      <div className="flex flex-col gap-6">
        <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Gráficas de la Prueba</h3>

        {/* FC Chart */}
        <div className="rounded-2xl border border-border/50 bg-gradient-to-br from-card to-card/50 p-6 shadow-elevation-2">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[hsl(var(--chart-1))]/25 to-[hsl(var(--chart-1))]/10 font-semibold">
              <Heart className="h-5 w-5 text-[hsl(var(--chart-1))]" />
            </div>
            <h4 className="text-base font-bold text-card-foreground">Frecuencia Cardíaca durante la Prueba</h4>
          </div>
          <div className="h-72 lg:h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={fcChartData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="fcGradReport" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--chart-1))" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="hsl(var(--chart-1))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" strokeOpacity={0.5} />
                <XAxis dataKey="time" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} tickLine={false} axisLine={{ stroke: "hsl(var(--border))" }} interval="preserveStartEnd" />
                <YAxis domain={[50, 180]} tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} tickLine={false} axisLine={{ stroke: "hsl(var(--border))" }} width={35} />
                <Tooltip content={<ReportTooltip unit="BPM" />} />
                <ReferenceLine y={fcTarget70} stroke="hsl(var(--success))" strokeDasharray="6 4" strokeOpacity={0.6} label={{ value: "70%", fontSize: 9, fill: "hsl(var(--success))" }} />
                <ReferenceLine y={fcTargetMax} stroke="hsl(var(--warning))" strokeDasharray="6 4" strokeOpacity={0.6} label={{ value: "85%", fontSize: 9, fill: "hsl(var(--warning))" }} />
                <Area type="monotone" dataKey="fc" stroke="hsl(var(--chart-1))" strokeWidth={2} fill="url(#fcGradReport)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* SpO2 Chart */}
        <div className="rounded-2xl border border-border/50 bg-gradient-to-br from-card to-card/50 p-6 shadow-elevation-2">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[hsl(var(--chart-2))]/25 to-[hsl(var(--chart-2))]/10 font-semibold">
              <Droplets className="h-5 w-5 text-[hsl(var(--chart-2))]" />
            </div>
            <h4 className="text-base font-bold text-card-foreground">Saturación de Oxígeno durante la Prueba</h4>
          </div>
          <div className="h-72 lg:h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={spo2ChartData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="spo2GradReport" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--chart-2))" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="hsl(var(--chart-2))" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" strokeOpacity={0.2} />
                <XAxis dataKey="time" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} tickLine={false} axisLine={{ stroke: "hsl(var(--border))" }} interval="preserveStartEnd" />
                <YAxis domain={[85, 100]} tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} tickLine={false} axisLine={{ stroke: "hsl(var(--border))" }} width={35} />
                <Tooltip content={<ReportTooltip unit="%" />} />
                <ReferenceLine y={90} stroke="hsl(var(--destructive))" strokeDasharray="6 4" strokeOpacity={0.6} label={{ value: "Crítico 90%", fontSize: 9, fill: "hsl(var(--destructive))" }} />
                <ReferenceLine y={95} stroke="hsl(var(--warning))" strokeDasharray="6 4" strokeOpacity={0.6} label={{ value: "Alerta 95%", fontSize: 9, fill: "hsl(var(--warning))" }} />
                <Area type="monotone" dataKey="spo2" stroke="hsl(var(--chart-2))" strokeWidth={2} fill="url(#spo2GradReport)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Speed per minute */}
        {speedChartData.length > 0 && (
          <div className="rounded-2xl border border-border/50 bg-gradient-to-br from-card to-card/50 p-6 shadow-elevation-2">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[hsl(var(--chart-5))]/25 to-[hsl(var(--chart-5))]/10 font-semibold">
                <TrendingUp className="h-5 w-5 text-[hsl(var(--chart-5))]" />
              </div>
              <h4 className="text-base font-bold text-card-foreground">Velocidad Promedio por Minuto</h4>
            </div>
            <div className="h-56 lg:h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={speedChartData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" strokeOpacity={0.2} vertical={false} />
                  <XAxis dataKey="minute" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} tickLine={false} axisLine={{ stroke: "hsl(var(--border))" }} />
                  <YAxis tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} tickLine={false} axisLine={{ stroke: "hsl(var(--border))" }} width={35} unit=" m" />
                  <Tooltip content={<ReportTooltip unit="m/min" />} />
                  <Bar dataKey="speed" fill="hsl(var(--chart-5))" radius={[6, 6, 0, 0]} maxBarSize={48} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>

      {/* Observations */}
      <div className="rounded-2xl border border-border/50 bg-gradient-to-br from-card to-card/50 p-6 shadow-elevation-2">
        <Label htmlFor="observations" className="mb-4 block text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Observaciones Clínicas
        </Label>
        <Textarea
          id="observations"
          value={observations}
          onChange={(e) => onObservationsChange(e.target.value)}
          placeholder="Agregue sus observaciones clínicas aquí... (disnea, fatiga, dolor torácico, claudicación, mareo, etc.)"
          rows={4}
          className="resize-y bg-background border-border/50"
        />
      </div>

      {/* Actions */}
      <div className="flex flex-wrap gap-3 rounded-2xl border border-border/50 bg-gradient-to-br from-card to-card/50 p-6 shadow-elevation-2">
        <Button 
          onClick={onDownloadPdf} 
          className="gap-2 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 shadow-lg"
        >
          <FileDown className="h-5 w-5" />
          Descargar Reporte PDF
        </Button>
        <Button 
          variant="outline" 
          onClick={onDownloadCsv} 
          className="gap-2 border-border/50"
        >
          <FileDown className="h-4 w-4" />
          Exportar Datos CSV
        </Button>
        <div className="flex-1" />
        <Button 
          variant="secondary" 
          onClick={onNewTest} 
          className="gap-2"
        >
          <RotateCcw className="h-4 w-4" />
          Nueva Prueba
        </Button>
      </div>
    </div>
  )
}
