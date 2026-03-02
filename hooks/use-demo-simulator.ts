"use client"

import { useCallback, useRef, useState } from "react"
import type { DeviceReading } from "@/types"

interface UseDemoSimulatorOptions {
  onReading: (reading: DeviceReading) => void
  intervalMs?: number
}

/**
 * Simulates realistic 6MWT sensor data for demo/testing purposes.
 * Models a post-surgical patient walking: FC ramps up in first 2 min,
 * plateaus with slight variability, SpO2 dips slightly under exertion,
 * steps accumulate at ~100 steps/min, distance at ~60-80m/min.
 */
export function useDemoSimulator({ onReading, intervalMs = 1000 }: UseDemoSimulatorOptions) {
  const [isActive, setIsActive] = useState(false)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const tickRef = useRef(0)
  const stepsAccum = useRef(0)
  const distAccum = useRef(0)
  const onReadingRef = useRef(onReading)
  onReadingRef.current = onReading

  // Seeded noise for realism
  const noise = (amplitude: number) => (Math.random() - 0.5) * 2 * amplitude

  const generateReading = useCallback((): DeviceReading => {
    const t = tickRef.current
    const minutes = t / 60

    // FC model: resting ~78, ramps to ~115 over 2 min, slight fatigue increase after min 4
    let baseFc = 78
    if (minutes < 2) {
      baseFc = 78 + (37 * minutes / 2) // ramp from 78 to 115
    } else if (minutes < 4) {
      baseFc = 115
    } else {
      baseFc = 115 + (minutes - 4) * 3 // slight fatigue: rises ~3 BPM/min
    }
    const fc = Math.round(Math.max(60, Math.min(170, baseFc + noise(4))))

    // SpO2 model: starts 97, dips slightly during exertion
    let baseSpo2 = 97
    if (minutes > 1 && minutes < 5) {
      baseSpo2 = 97 - (minutes - 1) * 0.5 // dips to ~95
    } else if (minutes >= 5) {
      baseSpo2 = 95 + (minutes - 5) * 0.3 // slight recovery
    }
    const spo2 = Math.round(Math.max(88, Math.min(100, baseSpo2 + noise(0.8))))

    // Steps: ~95-105 steps/min with some variability
    const stepsThisTick = Math.max(0, Math.round(1.65 + noise(0.3)))
    stepsAccum.current += stepsThisTick

    // Distance: ~0.65m per step average (short stride, post-surgical)
    const distThisTick = stepsThisTick * (0.65 + noise(0.05))
    distAccum.current += Math.max(0, distThisTick)

    tickRef.current++

    return {
      fc,
      spo2,
      pasos: stepsAccum.current,
      distancia: Math.round(distAccum.current * 10) / 10,
      timestamp: Date.now(),
    }
  }, [])

  const start = useCallback(() => {
    if (intervalRef.current) return
    tickRef.current = 0
    stepsAccum.current = 0
    distAccum.current = 0
    setIsActive(true)

    intervalRef.current = setInterval(() => {
      const reading = generateReading()
      onReadingRef.current(reading)
    }, intervalMs)
  }, [generateReading, intervalMs])

  const stop = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
    setIsActive(false)
  }, [])

  const reset = useCallback(() => {
    stop()
    tickRef.current = 0
    stepsAccum.current = 0
    distAccum.current = 0
  }, [stop])

  return { isActive, start, stop, reset }
}
