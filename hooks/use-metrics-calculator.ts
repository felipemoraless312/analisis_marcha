"use client"

import { useMemo } from "react"
import type { TimestampedReading, TestStatistics } from "@/types"

export function useMetricsCalculator(readings: TimestampedReading[]): TestStatistics {
  return useMemo(() => {
    if (readings.length === 0) {
      return {
        fcAvg: 0,
        fcMin: 0,
        fcMax: 0,
        spo2Avg: 0,
        spo2Min: 0,
        totalSteps: 0,
        totalDistance: 0,
        duration: 0,
        speedPerMinute: [],
      }
    }

    const fcValues = readings.map((r) => r.fc)
    const spo2Values = readings.map((r) => r.spo2)

    const fcAvg = Math.round(fcValues.reduce((a, b) => a + b, 0) / fcValues.length)
    const fcMin = Math.min(...fcValues)
    const fcMax = Math.max(...fcValues)
    const spo2Avg = Math.round((spo2Values.reduce((a, b) => a + b, 0) / spo2Values.length) * 10) / 10
    const spo2Min = Math.min(...spo2Values)

    const lastReading = readings[readings.length - 1]
    const totalSteps = lastReading.pasos
    const totalDistance = lastReading.distancia
    const duration = lastReading.elapsed

    // Speed per minute
    const speedPerMinute: number[] = []
    const totalMinutes = Math.ceil(duration / 60)
    for (let m = 0; m < totalMinutes; m++) {
      const minuteStart = m * 60
      const minuteEnd = (m + 1) * 60
      const minuteReadings = readings.filter(
        (r) => r.elapsed >= minuteStart && r.elapsed < minuteEnd
      )
      if (minuteReadings.length >= 2) {
        const first = minuteReadings[0]
        const last = minuteReadings[minuteReadings.length - 1]
        const distDiff = last.distancia - first.distancia
        const timeDiff = (last.elapsed - first.elapsed) / 60 // in minutes
        speedPerMinute.push(timeDiff > 0 ? Math.round((distDiff / timeDiff) * 10) / 10 : 0)
      } else if (minuteReadings.length === 1) {
        speedPerMinute.push(0)
      }
    }

    return {
      fcAvg,
      fcMin,
      fcMax,
      spo2Avg,
      spo2Min,
      totalSteps,
      totalDistance,
      duration,
      speedPerMinute,
    }
  }, [readings])
}
