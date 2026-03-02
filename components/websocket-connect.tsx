"use client"

import { useState, useEffect } from "react"
import { Wifi, WifiOff, Loader2, RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"
import type { ConnectionStatus } from "@/types"

interface WebSocketConnectProps {
  status: ConnectionStatus
  errorMessage: string | null
  onConnect: (ip: string) => void
  onDisconnect: () => void
  connectedIp: string
}

function isValidIPv4(ip: string): boolean {
  const pattern = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/
  const match = ip.match(pattern)
  if (!match) return false
  return match.slice(1).every((octet) => {
    const n = parseInt(octet, 10)
    return n >= 0 && n <= 255
  })
}

export function WebSocketConnect({
  status,
  errorMessage,
  onConnect,
  onDisconnect,
  connectedIp,
}: WebSocketConnectProps) {
  const [ip, setIp] = useState("")
  const [ipError, setIpError] = useState<string | null>(null)

  useEffect(() => {
    try {
      const savedIp = localStorage.getItem("last_esp32_ip")
      if (savedIp) setIp(savedIp)
    } catch { /* ignore */ }
  }, [])

  const handleConnect = () => {
    const trimmedIp = ip.trim()
    if (!trimmedIp) {
      setIpError("Ingrese una direccion IP")
      return
    }
    if (!isValidIPv4(trimmedIp)) {
      setIpError("Formato de IP invalido (ej: 192.168.1.100)")
      return
    }
    setIpError(null)
    onConnect(trimmedIp)
  }

  const isConnected = status === "connected"
  const isConnecting = status === "connecting"

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-3">
        <div
          className={cn(
            "flex h-12 w-12 items-center justify-center rounded-xl font-semibold shadow-md transition-all",
            isConnected ? "bg-gradient-to-br from-success/25 to-success/15 text-success" : "bg-muted/50 text-muted-foreground"
          )}
        >
          {isConnected ? <Wifi className="h-6 w-6" /> : <WifiOff className="h-6 w-6" />}
        </div>
        <div>
          <h3 className="text-base font-bold text-card-foreground">Conexión Wi-Fi / WebSocket</h3>
          <p className="text-sm text-muted-foreground">
            {isConnected
              ? `Conectado a ${connectedIp}`
              : "Conecte al dispositivo ESP32 para iniciar"}
          </p>
        </div>
      </div>

      {!isConnected && (
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="device-ip" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Dirección IP del ESP32
            </Label>
            <div className="flex gap-2">
              <Input
                id="device-ip"
                type="text"
                placeholder="192.168.1.100"
                value={ip}
                onChange={(e) => {
                  setIp(e.target.value)
                  setIpError(null)
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleConnect()
                }}
                disabled={isConnecting}
                className="font-mono text-sm border-border/50"
              />
              <Button
                onClick={handleConnect}
                disabled={isConnecting || !ip.trim()}
                className="shrink-0 gap-2 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 shadow-lg"
              >
                {isConnecting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Wifi className="h-4 w-4" />
                )}
                {isConnecting ? "Conectando..." : "Conectar"}
              </Button>
            </div>
            {ipError && <p className="text-xs text-destructive font-semibold">{ipError}</p>}
          </div>
        </div>
      )}

      {isConnected && (
        <Button variant="outline" onClick={onDisconnect} className="gap-2 self-start border-border/50">
          <WifiOff className="h-4 w-4" />
          Desconectar
        </Button>
      )}

      {status === "error" && errorMessage && (
        <div className="rounded-xl border border-destructive/30 bg-gradient-to-br from-destructive/10 to-destructive/5 p-4 shadow-elevation-1">
          <p className="text-sm font-semibold text-destructive">{errorMessage}</p>
          <ul className="mt-3 flex flex-col gap-1.5 text-xs text-muted-foreground">
            <li className="flex items-center gap-2">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-destructive/50"></span>
              {"Verifique que el dispositivo este encendido"}
            </li>
            <li className="flex items-center gap-2">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-destructive/50"></span>
              {"Verifique que ambos esten en la misma red Wi-Fi"}
            </li>
            <li className="flex items-center gap-2">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-destructive/50"></span>
              {"Verifique que la IP sea correcta"}
            </li>
          </ul>
          <Button
            variant="outline"
            size="sm"
            className="mt-4 gap-2 border-destructive/40"
            onClick={handleConnect}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reintentar
          </Button>
        </div>
      )}
    </div>
  )
}
