"use client"

import { useEffect, useState, useCallback } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { AlertCircle, CheckCircle2, Pause, Play, Square, Clock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { MetricCard } from "@/components/metric-card"
import { LiveMonitor } from "@/components/live-monitor"
import { toast } from "sonner"
import { useDemoSimulator } from "@/hooks/use-demo-simulator"
import type { PatientData, DeviceReading } from "@/types"

export default function MonitoreoPage() {
  const router = useRouter()
  const [patientData, setPatientData] = useState<PatientData | null>(null)
  const [readings, setReadings] = useState<DeviceReading[]>([])
  const [isInitialized, setIsInitialized] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [seconds, setSeconds] = useState(0)
  
  const demo = useDemoSimulator({
    onReading: (reading) => {
      setReadings((prev) => [...prev, reading])
    },
  })

  // Load patient data from localStorage and start demo if available
  useEffect(() => {
    try {
      const stored = localStorage.getItem("current_patient")
      if (stored) {
        const patient = JSON.parse(stored)
        setPatientData(patient)
        
        // Check if demo mode is active
        const isDemoMode = localStorage.getItem("is_demo_mode") === "true"
        if (isDemoMode) {
          // Demo already started in nueva-prueba page, just continue collecting readings
          demo.start()
        }
      }
      setIsInitialized(true)
    } catch (error) {
      console.error("Failed to load patient data:", error)
      toast.error("No se pudo cargar los datos del paciente")
      setIsInitialized(true)
    }
  }, [])

  // Timer
  useEffect(() => {
    if (!isPaused && isInitialized) {
      const timer = setInterval(() => {
        setSeconds((prev) => prev + 1)
      }, 1000)
      return () => clearInterval(timer)
    }
  }, [isPaused, isInitialized])

  const currentReading = readings[readings.length - 1]

  const handlePause = useCallback(() => {
    setIsPaused(true)
    demo.stop()
    toast.info("Prueba pausada")
  }, [demo])

  const handleResume = useCallback(() => {
    setIsPaused(false)
    demo.start()
    toast.info("Prueba reanudada")
  }, [demo])

  const handleFinishTest = useCallback(() => {
    demo.stop()
    // Save test record to localStorage
    const testRecord = {
      id: `test-${Date.now()}`,
      patientName: patientData?.nombre || "Desconocido",
      patientId: (patientData as any)?.id || "",
      timestamp: Date.now(),
      duration: seconds,
      readings,
      stats: {
        avgFc: Math.round(readings.reduce((sum, r) => sum + r.fc, 0) / Math.max(readings.length, 1)),
        maxFc: Math.max(...readings.map(r => r.fc), 0),
        minFc: Math.min(...readings.map(r => r.fc), 999),
        avgSpo2: Math.round(readings.reduce((sum, r) => sum + r.spo2, 0) / Math.max(readings.length, 1)),
        minSpo2: Math.min(...readings.map(r => r.spo2), 100),
        maxSpo2: Math.max(...readings.map(r => r.spo2), 0),
        distance: currentReading?.distancia || 0,
        steps: currentReading?.pasos || 0,
      },
      alerts: [],
      observations: "",
    }
    localStorage.setItem("last_test_record", JSON.stringify(testRecord))
    
    toast.success("Prueba finalizada", {
      description: "Los resultados se han guardado",
    })
    router.push("/reporte")
  }, [readings, seconds, currentReading, patientData, demo, router])

  const handleExtendTest = useCallback(() => {
    toast.info("Prueba extendida", {
      description: "Se han añadido 2 minutos más a la prueba",
    })
  }, [])

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60)
    const sec = secs % 60
    return `${mins}:${sec.toString().padStart(2, "0")}`
  }

  if (!isInitialized) {
    return (
      <div className="w-full min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-muted/30">
        <Card className="p-8 text-center">
          <p className="text-muted-foreground">Cargando datos del paciente...</p>
        </Card>
      </div>
    )
  }

  if (!patientData) {
    return (
      <div className="w-full min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-muted/30 px-4">
        <Card className="max-w-md p-8">
          <div className="flex items-center gap-3 mb-4">
            <AlertCircle className="h-5 w-5 text-destructive" />
            <h2 className="text-lg font-semibold">Datos no disponibles</h2>
          </div>
          <p className="text-sm text-muted-foreground mb-6">
            No se encontraron los datos del paciente. Por favor inicia una nueva prueba.
          </p>
          <Button onClick={() => router.push("/nueva-prueba")} className="w-full">
            Volver a Nueva Prueba
          </Button>
        </Card>
      </div>
    )
  }

  return (
    <div className="w-full min-h-screen bg-gradient-to-br from-background via-background to-muted/30 px-4 py-8 lg:px-8">
      <div className="mx-auto max-w-4xl">
        {/* Patient info header */}
        <div className="mb-6 rounded-2xl border border-border/50 bg-gradient-to-br from-card to-card/50 p-6 shadow-elevation-1">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-2xl font-bold text-foreground">{patientData.nombre}</h1>
              <p className="text-sm text-muted-foreground mt-1">
                {patientData.edad} años • {(patientData as any).sexo ?? "-"}
              </p>
            </div>
            <div className="flex items-center gap-2 rounded-lg bg-green-500/10 px-3 py-2">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <span className="text-sm font-medium text-green-600">En progreso</span>
            </div>
          </div>
        </div>

        {/* Timer and status */}
        <div className="grid gap-4 mb-6 md:grid-cols-3">
          <Card className="p-6 border-2 border-primary/50 bg-gradient-to-br from-primary/10 to-primary/5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Tiempo</p>
                <p className="text-4xl font-bold text-foreground mt-2 font-mono">{formatTime(seconds)}</p>
              </div>
              <Clock className="h-8 w-8 text-primary/50" />
            </div>
          </Card>

          <MetricCard
            label="FC"
            value={currentReading?.fc || 0}
            unit="BPM"
            status={
              !currentReading
                ? "normal"
                : currentReading.fc > 130
                ? "critical"
                : currentReading.fc > 120
                ? "warning"
                : "normal"
            }
            icon="heart"
          />

          <MetricCard
            label="SpO2"
            value={currentReading?.spo2 || 0}
            unit="%"
            status={
              !currentReading
                ? "normal"
                : currentReading.spo2 < 90
                ? "critical"
                : currentReading.spo2 < 94
                ? "warning"
                : "normal"
            }
            icon="droplets"
          />
        </div>

        {/* More metrics */}
        <div className="grid gap-4 mb-6 md:grid-cols-2">
          <MetricCard
            label="Pasos"
            value={currentReading?.pasos || 0}
            icon="footprints"
            status="normal"
          />
          <MetricCard
            label="Distancia"
            value={currentReading?.distancia || 0}
            unit="m"
            icon="map-pin"
            status="normal"
          />
        </div>

        {/* Controls */}
        <div className="flex gap-3 justify-center">
          {!isPaused ? (
            <Button onClick={handlePause} className="gap-2">
              <Pause className="h-4 w-4" />
              Pausar
            </Button>
          ) : (
            <Button onClick={handleResume} className="gap-2">
              <Play className="h-4 w-4" />
              Reanudar
            </Button>
          )}
          <Button onClick={handleExtendTest} variant="outline" className="gap-2">
            <Clock className="h-4 w-4" />
            Extender (+2 min)
          </Button>
          <Button onClick={handleFinishTest} variant="destructive" className="gap-2">
            <Square className="h-4 w-4" />
            Finalizar
          </Button>
        </div>

        {/* Readings count */}
        <div className="mt-8 text-center text-sm text-muted-foreground">
          <p>Lecturas recibidas: {readings.length}</p>
        </div>

        {/* Live monitor (charts + alerts) */}
        <div className="mt-6">
          <LiveMonitor
            seconds={seconds}
            isRunning={!isPaused}
            readings={readings.map((r, i) => ({ ...r, receivedAt: r.timestamp, elapsed: i }))}
            alerts={[]}
            connectionStatus={"connected"}
            latency={null}
            connectedIp={""}
            sixMinuteMark={seconds >= 360}
            isDemoMode={localStorage.getItem("is_demo_mode") === "true"}
            onPause={handlePause}
            onResume={handleResume}
            onFinish={handleFinishTest}
            onExtend={handleExtendTest}
            onDismissAlert={() => {}}
          />
        </div>
      </div>
    </div>
  )
}
