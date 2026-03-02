"use client"

import { useEffect, useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import { Download, Save, RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { toast } from "sonner"
import type { TestRecord } from "@/hooks/use-test-history"
import { useTestHistory } from "@/hooks/use-test-history"
import { generatePdf, generateCsv } from "@/lib/pdf-generator"
import type { PatientData, TestStatistics, TimestampedReading } from "@/types"

export default function ReportePage() {
  const router = useRouter()
  const [testData, setTestData] = useState<TestRecord | null>(null)
  const [observations, setObservations] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    // Load test data from localStorage (once)
    try {
      const stored = localStorage.getItem("last_test_record")
      if (stored) {
        setTestData(JSON.parse(stored))
      }
    } catch (error) {
      console.error("Failed to load test data:", error)
    }
  }, [])

  const { saveTest } = useTestHistory()

  const handleSaveObservations = useCallback(async () => {
    setIsLoading(true)
    try {
      if (!testData) throw new Error("No hay datos de prueba")

      // Normalize patient and stats as needed
      const patient: PatientData = {
        nombre: (testData as any).patient?.nombre || (testData as any).patientName || "Desconocido",
        edad: (testData as any).patient?.edad || 0,
        altura: (testData as any).patient?.altura || 0,
        tipoCirugia: (testData as any).patient?.tipoCirugia || "-",
        fechaOperacion: (testData as any).patient?.fechaOperacion || "-",
      }

      const rawStats: any = (testData as any).stats || {}
      const stats: TestStatistics = {
        fcAvg: rawStats.fcAvg ?? rawStats.avgFc ?? 0,
        fcMin: rawStats.fcMin ?? rawStats.minFc ?? 0,
        fcMax: rawStats.fcMax ?? rawStats.maxFc ?? 0,
        spo2Avg: rawStats.spo2Avg ?? rawStats.avgSpo2 ?? 0,
        spo2Min: rawStats.spo2Min ?? rawStats.minSpo2 ?? 0,
        totalSteps: rawStats.totalSteps ?? rawStats.steps ?? 0,
        totalDistance: rawStats.totalDistance ?? rawStats.distance ?? 0,
        duration: rawStats.duration ?? rawStats.durationSeconds ?? 0,
        speedPerMinute: rawStats.speedPerMinute ?? [],
      }

      const rawReadings: any[] = (testData as any).readings || []
      const readings: TimestampedReading[] = rawReadings.map((r: any, i: number) => ({
        fc: r.fc ?? 0,
        spo2: r.spo2 ?? 0,
        pasos: r.pasos ?? r.steps ?? 0,
        distancia: r.distancia ?? r.distance ?? 0,
        timestamp: r.timestamp ?? Date.now(),
        receivedAt: r.timestamp ?? Date.now(),
        elapsed: r.elapsed ?? i,
      }))

      // Save to history via hook
      saveTest(patient, stats, readings, observations, false)

      // Update last_test_record in localStorage so Reporte page reflects saved observations
      try {
        const updated = { ...(testData as any), observations }
        localStorage.setItem("last_test_record", JSON.stringify(updated))
        setTestData(updated)
      } catch (e) {
        console.error("Failed to update last_test_record", e)
      }

      toast.success("Observaciones guardadas", {
        description: "El reporte se ha actualizado correctamente",
      })
    } catch (error) {
      toast.error("Error al guardar", {
        description: "No se pudieron guardar las observaciones",
      })
    } finally {
      setIsLoading(false)
    }
  }, [testData, observations, saveTest])

  const handleDownloadPdf = useCallback(async () => {
    setIsLoading(true)
    try {
      if (!testData) throw new Error("No hay datos de prueba")

      // Normalize patient
      const patient: PatientData = {
        nombre: (testData as any).patient?.nombre || (testData as any).patientName || "Desconocido",
        edad: (testData as any).patient?.edad || 0,
        altura: (testData as any).patient?.altura || 0,
        tipoCirugia: (testData as any).patient?.tipoCirugia || "-",
        fechaOperacion: (testData as any).patient?.fechaOperacion || "-",
      }

      // Normalize stats to TestStatistics expected by generatePdf
      const rawStats: any = (testData as any).stats || {}
      const stats: TestStatistics = {
        fcAvg: rawStats.fcAvg ?? rawStats.avgFc ?? rawStats.avg_fc ?? 0,
        fcMin: rawStats.fcMin ?? rawStats.minFc ?? rawStats.min_fc ?? 0,
        fcMax: rawStats.fcMax ?? rawStats.maxFc ?? rawStats.max_fc ?? 0,
        spo2Avg: rawStats.spo2Avg ?? rawStats.avgSpo2 ?? 0,
        spo2Min: rawStats.spo2Min ?? rawStats.minSpo2 ?? rawStats.min_spo2 ?? 0,
        totalSteps: rawStats.totalSteps ?? rawStats.steps ?? rawStats.stepCount ?? 0,
        totalDistance: rawStats.totalDistance ?? rawStats.distance ?? rawStats.distancia ?? 0,
        duration: rawStats.duration ?? rawStats.durationSeconds ?? 0,
        speedPerMinute: rawStats.speedPerMinute ?? rawStats.speed_per_minute ?? [],
      }

      // Convert readings to TimestampedReading (best-effort): use index as elapsed if missing
      const rawReadings: any[] = (testData as any).readings || []
      const readings: TimestampedReading[] = rawReadings.map((r: any, i: number) => ({
        fc: r.fc ?? 0,
        spo2: r.spo2 ?? 0,
        pasos: r.pasos ?? r.steps ?? 0,
        distancia: r.distancia ?? r.distance ?? 0,
        timestamp: r.timestamp ?? Date.now(),
        receivedAt: r.timestamp ?? Date.now(),
        elapsed: r.elapsed ?? i,
      }))

      await generatePdf(patient, stats, readings, (testData as any).observations || "")
      toast.success("PDF descargado", {
        description: "El reporte se ha descargado correctamente",
      })
    } catch (error: any) {
      console.error("generatePdf error:", error)
      toast.error("Error al descargar", {
        description: error?.message || "No se pudo descargar el PDF",
      })
    } finally {
      setIsLoading(false)
    }
  }, [testData])

  const handleDownloadCsv = useCallback(async () => {
    setIsLoading(true)
    try {
      if (!testData) throw new Error("No hay datos de prueba")
      const patient: PatientData = {
        nombre: (testData as any).patient?.nombre || (testData as any).patientName || "Desconocido",
        edad: (testData as any).patient?.edad || 0,
        altura: (testData as any).patient?.altura || 0,
        tipoCirugia: (testData as any).patient?.tipoCirugia || "-",
        fechaOperacion: (testData as any).patient?.fechaOperacion || "-",
      }
      const rawReadings: any[] = (testData as any).readings || []
      const readings: TimestampedReading[] = rawReadings.map((r: any, i: number) => ({
        fc: r.fc ?? 0,
        spo2: r.spo2 ?? 0,
        pasos: r.pasos ?? r.steps ?? 0,
        distancia: r.distancia ?? r.distance ?? 0,
        timestamp: r.timestamp ?? Date.now(),
        receivedAt: r.timestamp ?? Date.now(),
        elapsed: r.elapsed ?? i,
      }))

      generateCsv(readings, patient)
      toast.success("CSV descargado", {
        description: "Los datos se han descargado correctamente",
      })
    } catch (error) {
      toast.error("Error al descargar", {
        description: "No se pudo descargar el CSV",
      })
    } finally {
      setIsLoading(false)
    }
  }, [testData])

  const handleNewTest = useCallback(() => {
    localStorage.removeItem("current_patient")
    localStorage.removeItem("demo_readings")
    localStorage.removeItem("last_test_record")
    router.push("/nueva-prueba")
  }, [router])

  if (!testData) {
    return (
      <div className="w-full min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-muted/30 px-4">
        <Card className="max-w-md p-8 text-center">
          <h2 className="text-lg font-semibold mb-2">No hay datos de prueba</h2>
          <p className="text-sm text-muted-foreground mb-6">
            Por favor completa una prueba antes de acceder al reporte.
          </p>
          <Button onClick={handleNewTest} className="w-full">
            Iniciar Nueva Prueba
          </Button>
        </Card>
      </div>
    )
  }

  return (
    <div className="w-full min-h-screen bg-gradient-to-br from-background via-background to-muted/30 px-4 py-8 lg:px-8">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">Reporte de Prueba</h1>
          <p className="text-muted-foreground mt-2">
            {new Date((testData as any).timestamp ?? (testData as any).completedAt ?? Date.now()).toLocaleDateString("es-MX", {
              year: "numeric",
              month: "long",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </p>
        </div>

        {/* Test Summary */}
        <div className="grid gap-4 mb-6 md:grid-cols-4">
          <Card className="p-6 bg-gradient-to-br from-blue-50 to-blue-50/50 border border-blue-200/50">
            <div className="text-sm font-medium text-muted-foreground mb-2">FC Promedio</div>
            <div className="text-3xl font-bold text-blue-600">{(testData as any).stats?.avgFc ?? (testData as any).stats?.fcAvg ?? 0} BPM</div>
          </Card>
          <Card className="p-6 bg-gradient-to-br from-red-50 to-red-50/50 border border-red-200/50">
            <div className="text-sm font-medium text-muted-foreground mb-2">SpO2 Mínimo</div>
            <div className="text-3xl font-bold text-red-600">{(testData as any).stats?.minSpo2 ?? (testData as any).stats?.spo2Min ?? 0}%</div>
          </Card>
          <Card className="p-6 bg-gradient-to-br from-green-50 to-green-50/50 border border-green-200/50">
            <div className="text-sm font-medium text-muted-foreground mb-2">Distancia</div>
            <div className="text-3xl font-bold text-green-600">{(testData as any).stats?.distance ?? (testData as any).stats?.totalDistance ?? 0} m</div>
          </Card>
          <Card className="p-6 bg-gradient-to-br from-purple-50 to-purple-50/50 border border-purple-200/50">
            <div className="text-sm font-medium text-muted-foreground mb-2">Pasos</div>
            <div className="text-3xl font-bold text-purple-600">{(testData as any).stats?.steps ?? (testData as any).stats?.totalSteps ?? 0}</div>
          </Card>
        </div>

        {/* Observations */}
        <Card className="p-6 mb-6 border border-border/50 bg-gradient-to-br from-card to-card/50 shadow-elevation-2">
          <h2 className="text-lg font-semibold mb-4">Observaciones</h2>
          <textarea
            value={observations}
            onChange={(e) => setObservations(e.target.value)}
            placeholder="Añade observaciones clínicas o notas importantes..."
            className="w-full min-h-32 rounded-lg border border-input bg-background px-4 py-3 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </Card>

        {/* Actions */}
        <div className="grid gap-3 md:grid-cols-4">
          <Button
            onClick={handleSaveObservations}
            disabled={isLoading}
            className="gap-2"
            variant="default"
          >
            <Save className="h-4 w-4" />
            Guardar
          </Button>
          <Button
            onClick={handleDownloadPdf}
            disabled={isLoading}
            className="gap-2"
            variant="outline"
          >
            <Download className="h-4 w-4" />
            PDF
          </Button>
          <Button
            onClick={handleDownloadCsv}
            disabled={isLoading}
            className="gap-2"
            variant="outline"
          >
            <Download className="h-4 w-4" />
            CSV
          </Button>
          <Button
            onClick={handleNewTest}
            className="gap-2"
            variant="outline"
          >
            <RotateCcw className="h-4 w-4" />
            Nueva Prueba
          </Button>
        </div>
      </div>
    </div>
  )
}
