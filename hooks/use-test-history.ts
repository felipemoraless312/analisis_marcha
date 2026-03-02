"use client"

import { useState, useCallback, useEffect } from "react"
import type { PatientData, TimestampedReading, TestStatistics } from "@/types"

export interface TestRecord {
  id: string
  patient: PatientData
  stats: TestStatistics
  readings: TimestampedReading[]
  observations: string
  completedAt: number
  isDemo: boolean
}

const STORAGE_KEY = "6mwt_history"
const MAX_RECORDS = 50

function loadRecords(): TestRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    return JSON.parse(raw) as TestRecord[]
  } catch {
    return []
  }
}

function persistRecords(records: TestRecord[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records.slice(0, MAX_RECORDS)))
  } catch { /* quota exceeded fallback */ }
}

export function useTestHistory() {
  const [records, setRecords] = useState<TestRecord[]>([])
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    setRecords(loadRecords())
    setLoaded(true)
  }, [])

  const saveTest = useCallback(
    (
      patient: PatientData,
      stats: TestStatistics,
      readings: TimestampedReading[],
      observations: string,
      isDemo: boolean
    ): string => {
      const id = `test-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
      const record: TestRecord = {
        id,
        patient,
        stats,
        // Store a downsampled set of readings to save space
        readings: downsample(readings, 360),
        observations,
        completedAt: Date.now(),
        isDemo,
      }
      setRecords((prev) => {
        const next = [record, ...prev].slice(0, MAX_RECORDS)
        persistRecords(next)
        return next
      })
      return id
    },
    []
  )

  const deleteTest = useCallback((id: string) => {
    setRecords((prev) => {
      const next = prev.filter((r) => r.id !== id)
      persistRecords(next)
      return next
    })
  }, [])

  const clearAll = useCallback(() => {
    setRecords([])
    try { localStorage.removeItem(STORAGE_KEY) } catch { /* */ }
  }, [])

  const getRecord = useCallback(
    (id: string): TestRecord | undefined => records.find((r) => r.id === id),
    [records]
  )

  const getPatientRecords = useCallback(
    (nombre: string): TestRecord[] =>
      records.filter((r) => r.patient.nombre.toLowerCase() === nombre.toLowerCase()),
    [records]
  )

  return { records, loaded, saveTest, deleteTest, clearAll, getRecord, getPatientRecords }
}

/** Keep at most `maxPoints` evenly distributed samples from readings */
function downsample(readings: TimestampedReading[], maxPoints: number): TimestampedReading[] {
  if (readings.length <= maxPoints) return readings
  const step = readings.length / maxPoints
  const result: TimestampedReading[] = []
  for (let i = 0; i < maxPoints; i++) {
    result.push(readings[Math.floor(i * step)])
  }
  // Always include the last reading
  if (result[result.length - 1] !== readings[readings.length - 1]) {
    result.push(readings[readings.length - 1])
  }
  return result
}
