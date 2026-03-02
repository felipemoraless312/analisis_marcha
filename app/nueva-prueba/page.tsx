"use client"

import { useState, useCallback, useRef, useEffect } from "react"
import { useRouter } from "next/navigation"
import { FlaskConical, Plus } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { WebSocketConnect } from "@/components/websocket-connect"
import { PatientForm } from "@/components/patient-form"
import { useWebSocket } from "@/hooks/use-websocket"
import { useDemoSimulator } from "@/hooks/use-demo-simulator"
import type { PatientData, DeviceReading } from "@/types"

export default function NuebaPruebaPage() {
  const router = useRouter()
  const ws = useWebSocket()
  const [demoReadings, setDemoReadings] = useState<DeviceReading[]>([])
  const [isRunningDemo, setIsRunningDemo] = useState(false)
  
  const demo = useDemoSimulator({
    onReading: (reading) => {
      setDemoReadings((prev) => [...prev, reading])
    },
  })

  const [connectedIp, setConnectedIp] = useState("")

  const handleConnect = useCallback((ip: string) => {
    ws.connect(ip)
    setConnectedIp(ip)
  }, [ws])

  const handleDisconnect = useCallback(() => {
    ws.disconnect()
    setConnectedIp("")
    demo.stop()
    setIsRunningDemo(false)
  }, [ws, demo])

  const handleStartDemo = useCallback(() => {
    // Create a default demo patient
    const demoPatient: PatientData = {
      nombre: "Paciente Demo",
      edad: 45,
      altura: 170,
      tipoCirugia: "Cirugia Cardiaca",
      fechaOperacion: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 7 days ago
    }
    
    // Save patient data to localStorage
    localStorage.setItem("current_patient", JSON.stringify(demoPatient))
    localStorage.setItem("is_demo_mode", "true")
    
    // Start demo
    demo.start()
    setIsRunningDemo(true)
    setConnectedIp("DEMO")
    
    toast.success("Modo Demo iniciado", {
      description: "Navegando a pantalla de monitoreo...",
    })
    
    // Navigate to monitoring page immediately
    router.push("/monitoreo")
  }, [demo, router])

  const handleStartTest = useCallback((patient: PatientData) => {
    // Save patient data to localStorage
    localStorage.setItem("current_patient", JSON.stringify(patient))
    
    // If using demo, save readings and start demo
    if (isRunningDemo) {
      localStorage.setItem("demo_readings", JSON.stringify(demoReadings))
      // Continue collecting demo readings by keeping it running
    }
    
    toast.success("Prueba iniciada", {
      description: `Iniciando prueba para ${patient.nombre}`,
    })
    
    // Navigate to monitoring page
    router.push("/monitoreo")
  }, [router, isRunningDemo, demoReadings])

  return (
    <div className="w-full min-h-screen bg-gradient-to-br from-background via-background to-muted/30 px-4 py-8 lg:px-8">
      <div className="mx-auto max-w-3xl">
        {/* Page header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent text-primary-foreground font-bold">
              <Plus className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-foreground">Nueva Prueba</h1>
              <p className="text-muted-foreground">Configura e inicia una nueva prueba de caminata de 6 minutos</p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="space-y-6">
          {/* Demo CTA Card */}
          <button
            onClick={handleStartDemo}
            className="group relative overflow-hidden rounded-2xl border-2 border-dashed border-primary/40 bg-gradient-to-br from-primary/8 via-primary/5 to-primary/3 p-6 text-left transition-all duration-300 hover:border-primary/60 hover:from-primary/12 hover:via-primary/8 hover:to-primary/5 shadow-elevation-1 hover:shadow-elevation-2 w-full"
          >
            {/* Glow background on hover */}
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 blur-xl transition-opacity duration-300 -z-10 bg-gradient-to-br from-primary/20 to-accent/20" />
            
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/25 to-primary/10 text-primary transition-transform group-hover:scale-110 group-hover:shadow-lg font-bold">
                <FlaskConical className="h-7 w-7" />
              </div>
              <div className="flex-1">
                <p className="text-base font-bold text-foreground">Iniciar Demo</p>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  Simula datos realistas de FC, SpO2, pasos y distancia para probar todas las funciones del sistema.
                </p>
              </div>
            </div>
          </button>

          <div className="flex items-center gap-3">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-border to-transparent" />
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">o conecte un dispositivo</span>
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-border to-transparent" />
          </div>

          {/* Connection panel */}
          <div className="rounded-2xl border border-border/50 bg-gradient-to-br from-card to-card/50 p-6 shadow-elevation-2">
            <WebSocketConnect
              status={ws.status}
              errorMessage={ws.errorMessage}
              onConnect={handleConnect}
              onDisconnect={handleDisconnect}
              connectedIp={connectedIp}
            />
          </div>

          {/* Patient form */}
          <div className="rounded-2xl border border-border/50 bg-gradient-to-br from-card to-card/50 p-6 shadow-elevation-2">
            <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-muted-foreground">
              Datos del Paciente
            </h3>
            <PatientForm isConnected={ws.status === "connected"} onStartTest={handleStartTest} />
          </div>
        </div>
      </div>
    </div>
  )
}
