"use client"

import { useState, useMemo } from "react"
import {
  Search,
  Trash2,
  Eye,
  Calendar,
  Footprints,
  Heart,
  Droplets,
  MapPin,
  Clock,
  FlaskConical,
  ChevronRight,
  AlertTriangle,
  User,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import type { TestRecord } from "@/hooks/use-test-history"

interface PatientHistoryProps {
  records: TestRecord[]
  onViewRecord: (record: TestRecord) => void
  onDeleteRecord: (id: string) => void
  onClearAll: () => void
}

function formatDate(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString("es-MX", {
    year: "numeric",
    month: "short",
    day: "numeric",
  })
}

function formatTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString("es-MX", {
    hour: "2-digit",
    minute: "2-digit",
  })
}

function formatDuration(s: number): string {
  const m = Math.floor(s / 60)
  const sec = s % 60
  return `${m}:${String(sec).padStart(2, "0")}`
}

export function PatientHistory({ records, onViewRecord, onDeleteRecord, onClearAll }: PatientHistoryProps) {
  const [search, setSearch] = useState("")
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)
  const [clearConfirm, setClearConfirm] = useState(false)

  const filtered = useMemo(() => {
    if (!search.trim()) return records
    const q = search.toLowerCase()
    return records.filter(
      (r) =>
        r.patient.nombre.toLowerCase().includes(q) ||
        r.patient.tipoCirugia.toLowerCase().includes(q)
    )
  }, [records, search])

  // Group records by patient name
  const grouped = useMemo(() => {
    const map = new Map<string, TestRecord[]>()
    for (const r of filtered) {
      const key = r.patient.nombre.toLowerCase()
      if (!map.has(key)) map.set(key, [])
      map.get(key)!.push(r)
    }
    return Array.from(map.entries()).map(([, recs]) => ({
      patient: recs[0].patient,
      records: recs.sort((a, b) => b.completedAt - a.completedAt),
    }))
  }, [filtered])

  if (records.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-6 py-24">
        <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-muted/50 to-muted/20">
          <Clock className="h-10 w-10 text-muted-foreground/40" />
        </div>
        <div className="text-center">
          <h3 className="text-lg font-bold text-foreground">Sin registros</h3>
          <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted-foreground">
            Los resultados de las pruebas se guardarán automáticamente aquí al finalizar cada sesión.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Search + actions */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Buscar paciente o cirugía..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-11 border-border/50"
          />
        </div>
        <div className="flex items-center gap-3">
          <p className="text-xs font-semibold text-muted-foreground">
            {records.length} {records.length === 1 ? "prueba" : "pruebas"} registradas
          </p>
          <Dialog open={clearConfirm} onOpenChange={setClearConfirm}>
            <DialogTrigger asChild>
              <Button 
                variant="ghost" 
                size="sm" 
                className="gap-1.5 text-destructive hover:text-destructive hover:bg-destructive/10"
              >
                <Trash2 className="h-4 w-4" />
                Limpiar todo
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Eliminar todos los registros</DialogTitle>
                <DialogDescription>
                  Esta acción eliminará permanentemente todos los registros de pruebas almacenados. Esta acción no se puede deshacer.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button variant="outline" onClick={() => setClearConfirm(false)}>
                  Cancelar
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => {
                    onClearAll()
                    setClearConfirm(false)
                  }}
                >
                  Eliminar todo
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Grouped records */}
      <div className="flex flex-col gap-6">
        {grouped.map(({ patient, records: patientRecords }) => (
          <div key={patient.nombre} className="rounded-2xl border border-border/50 bg-gradient-to-br from-card to-card/50 shadow-elevation-2 overflow-hidden">
            {/* Patient header */}
            <div className="flex items-center gap-4 border-b border-border/30 px-6 py-5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary/25 to-primary/10 text-primary font-bold">
                <User className="h-6 w-6" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-base font-bold text-card-foreground">{patient.nombre}</p>
                <p className="text-xs text-muted-foreground font-medium">
                  {patient.edad} a, {patient.altura} cm &middot; {patient.tipoCirugia}
                </p>
              </div>
              {patientRecords.length > 1 && (
                <Badge variant="secondary" className="shrink-0">
                  {patientRecords.length} pruebas
                </Badge>
              )}
            </div>

            {/* Test rows */}
            <div className="divide-y divide-border/20">
              {patientRecords.map((record) => (
                <div
                  key={record.id}
                  className="group flex items-center gap-4 px-6 py-4 transition-all hover:bg-muted/40"
                >
                  {/* Date */}
                  <div className="flex w-24 shrink-0 flex-col">
                    <span className="text-xs font-semibold text-card-foreground">
                      {formatDate(record.completedAt)}
                    </span>
                    <span className="text-xs text-muted-foreground font-medium">
                      {formatTime(record.completedAt)}
                    </span>
                  </div>

                  {/* Quick metrics */}
                  <div className="hidden flex-1 items-center gap-4 sm:flex">
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground" title="Distancia">
                      <MapPin className="h-4 w-4 text-[hsl(var(--chart-2))]" />
                      <span className="font-mono font-semibold text-card-foreground">{record.stats.totalDistance.toFixed(0)}m</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground" title="FC Promedio">
                      <Heart className="h-3.5 w-3.5 text-[hsl(var(--chart-1))]" />
                      <span className="font-mono font-medium text-card-foreground">{record.stats.fcAvg} BPM</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground" title="SpO2 Min">
                      <Droplets className="h-3.5 w-3.5 text-[hsl(var(--chart-2))]" />
                      <span className={cn(
                        "font-mono font-medium",
                        record.stats.spo2Min < 90 ? "text-destructive" : record.stats.spo2Min < 95 ? "text-warning" : "text-card-foreground"
                      )}>
                        {record.stats.spo2Min}%
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground" title="Duracion">
                      <Clock className="h-3.5 w-3.5" />
                      <span className="font-mono font-medium text-card-foreground">{formatDuration(record.stats.duration)}</span>
                    </div>
                  </div>

                  {/* Tags */}
                  <div className="hidden items-center gap-1.5 md:flex">
                    {record.isDemo && (
                      <Badge variant="outline" className="gap-1 text-[10px]">
                        <FlaskConical className="h-2.5 w-2.5" />
                        Demo
                      </Badge>
                    )}
                    {record.stats.spo2Min < 90 && (
                      <Badge variant="destructive" className="gap-1 text-[10px]">
                        <AlertTriangle className="h-2.5 w-2.5" />
                        SpO2 critica
                      </Badge>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex shrink-0 items-center gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 gap-1.5 text-xs"
                      onClick={() => onViewRecord(record)}
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">Ver</span>
                      <ChevronRight className="h-3 w-3 sm:hidden" />
                    </Button>
                    <Dialog
                      open={deleteConfirm === record.id}
                      onOpenChange={(open) => setDeleteConfirm(open ? record.id : null)}
                    >
                      <DialogTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground opacity-0 transition-opacity hover:text-destructive group-hover:opacity-100"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Eliminar registro</DialogTitle>
                          <DialogDescription>
                            Se eliminara el registro de {record.patient.nombre} del {formatDate(record.completedAt)}. Esta accion no se puede deshacer.
                          </DialogDescription>
                        </DialogHeader>
                        <DialogFooter>
                          <Button variant="outline" onClick={() => setDeleteConfirm(null)}>
                            Cancelar
                          </Button>
                          <Button
                            variant="destructive"
                            onClick={() => {
                              onDeleteRecord(record.id)
                              setDeleteConfirm(null)
                            }}
                          >
                            Eliminar
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && search.trim() && (
        <div className="flex flex-col items-center gap-3 py-12">
          <Search className="h-8 w-8 text-muted-foreground/30" />
          <p className="text-sm text-muted-foreground">
            No se encontraron resultados para "{search}"
          </p>
        </div>
      )}
    </div>
  )
}
