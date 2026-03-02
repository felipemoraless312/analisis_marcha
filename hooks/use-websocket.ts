"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import type { ConnectionStatus, DeviceReading } from "@/types"

interface UseWebSocketOptions {
  onMessage?: (data: DeviceReading) => void
  onStatusChange?: (status: ConnectionStatus) => void
  maxReconnectAttempts?: number
}

interface UseWebSocketReturn {
  status: ConnectionStatus
  latency: number | null
  lastMessageAt: number | null
  errorMessage: string | null
  connect: (ip: string) => void
  disconnect: () => void
}

export function useWebSocket(options: UseWebSocketOptions = {}): UseWebSocketReturn {
  const { onMessage, onStatusChange, maxReconnectAttempts = 10 } = options

  const [status, setStatus] = useState<ConnectionStatus>("disconnected")
  const [latency, setLatency] = useState<number | null>(null)
  const [lastMessageAt, setLastMessageAt] = useState<number | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const wsRef = useRef<WebSocket | null>(null)
  const ipRef = useRef<string>("")
  const reconnectAttemptsRef = useRef(0)
  const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const heartbeatIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const lastPingSentRef = useRef<number>(0)
  const intentionalCloseRef = useRef(false)
  const gapTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Stable refs for callbacks
  const onMessageRef = useRef(onMessage)
  onMessageRef.current = onMessage
  const onStatusChangeRef = useRef(onStatusChange)
  onStatusChangeRef.current = onStatusChange

  const updateStatus = useCallback((newStatus: ConnectionStatus) => {
    setStatus(newStatus)
    onStatusChangeRef.current?.(newStatus)
  }, [])

  const clearTimers = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current)
      reconnectTimeoutRef.current = null
    }
    if (heartbeatIntervalRef.current) {
      clearInterval(heartbeatIntervalRef.current)
      heartbeatIntervalRef.current = null
    }
    if (gapTimeoutRef.current) {
      clearTimeout(gapTimeoutRef.current)
      gapTimeoutRef.current = null
    }
  }, [])

  const startHeartbeat = useCallback(() => {
    heartbeatIntervalRef.current = setInterval(() => {
      if (wsRef.current?.readyState === WebSocket.OPEN) {
        lastPingSentRef.current = Date.now()
        try {
          wsRef.current.send(JSON.stringify({ type: "ping" }))
        } catch {
          // ignore send errors
        }
      }
    }, 30000)
  }, [])

  const resetGapDetector = useCallback(() => {
    if (gapTimeoutRef.current) clearTimeout(gapTimeoutRef.current)
    gapTimeoutRef.current = setTimeout(() => {
      // No data for 3+ seconds while connected
      if (status === "connected") {
        setLatency(null)
      }
    }, 3000)
  }, [status])

  const attemptReconnect = useCallback(() => {
    if (intentionalCloseRef.current) return
    if (reconnectAttemptsRef.current >= maxReconnectAttempts) {
      updateStatus("error")
      setErrorMessage("Se excedio el limite de reconexiones. Verifique el dispositivo.")
      return
    }

    const delay = Math.min(1000 * Math.pow(2, reconnectAttemptsRef.current), 30000)
    reconnectAttemptsRef.current++

    reconnectTimeoutRef.current = setTimeout(() => {
      if (ipRef.current) {
        connectToDevice(ipRef.current, true)
      }
    }, delay)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [maxReconnectAttempts, updateStatus])

  const connectToDevice = useCallback((ip: string, isReconnect = false) => {
    // Close existing
    if (wsRef.current) {
      intentionalCloseRef.current = true
      wsRef.current.close()
      intentionalCloseRef.current = false
    }
    clearTimers()

    ipRef.current = ip
    if (!isReconnect) {
      reconnectAttemptsRef.current = 0
    }

    updateStatus("connecting")
    setErrorMessage(null)

    const connectionTimeout = setTimeout(() => {
      if (wsRef.current?.readyState !== WebSocket.OPEN) {
        wsRef.current?.close()
        updateStatus("error")
        setErrorMessage(`No se pudo conectar al dispositivo en ${ip}`)
      }
    }, 10000)

    try {
      const ws = new WebSocket(`ws://${ip}:81/ws`)
      wsRef.current = ws

      ws.onopen = () => {
        clearTimeout(connectionTimeout)
        reconnectAttemptsRef.current = 0
        updateStatus("connected")
        setErrorMessage(null)
        startHeartbeat()

        // Save last used IP
        try {
          localStorage.setItem("last_esp32_ip", ip)
        } catch { /* ignore */ }
      }

      ws.onmessage = (event) => {
        const now = Date.now()
        setLastMessageAt(now)
        resetGapDetector()

        // Measure latency from ping-pong
        if (lastPingSentRef.current > 0) {
          setLatency(now - lastPingSentRef.current)
          lastPingSentRef.current = 0
        }

        try {
          const data = JSON.parse(event.data) as DeviceReading

          // Validate data
          if (
            typeof data.fc === "number" &&
            typeof data.spo2 === "number" &&
            typeof data.pasos === "number" &&
            typeof data.distancia === "number" &&
            data.fc >= 30 && data.fc <= 220 &&
            data.spo2 >= 50 && data.spo2 <= 100
          ) {
            onMessageRef.current?.(data)
          }
        } catch {
          // Malformed JSON, ignore
        }
      }

      ws.onerror = () => {
        clearTimeout(connectionTimeout)
        updateStatus("error")
        setErrorMessage(`Error de conexion con ${ip}`)
      }

      ws.onclose = () => {
        clearTimeout(connectionTimeout)
        clearTimers()

        if (!intentionalCloseRef.current) {
          updateStatus("disconnected")
          attemptReconnect()
        }
      }
    } catch {
      clearTimeout(connectionTimeout)
      updateStatus("error")
      setErrorMessage(`No se pudo crear la conexion WebSocket con ${ip}`)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clearTimers, updateStatus, startHeartbeat, resetGapDetector, attemptReconnect])

  const disconnect = useCallback(() => {
    intentionalCloseRef.current = true
    clearTimers()
    if (wsRef.current) {
      wsRef.current.close()
      wsRef.current = null
    }
    updateStatus("disconnected")
    setLatency(null)
    setLastMessageAt(null)
    setErrorMessage(null)
    ipRef.current = ""
    reconnectAttemptsRef.current = 0
    intentionalCloseRef.current = false
  }, [clearTimers, updateStatus])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      intentionalCloseRef.current = true
      clearTimers()
      wsRef.current?.close()
    }
  }, [clearTimers])

  return {
    status,
    latency,
    lastMessageAt,
    errorMessage,
    connect: (ip: string) => connectToDevice(ip),
    disconnect,
  }
}
