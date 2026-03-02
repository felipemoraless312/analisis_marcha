// ── Device Data ──────────────────────────────────────────────
export interface DeviceReading {
  fc: number        // Frecuencia cardíaca (BPM)
  spo2: number      // Saturación de oxígeno (%)
  pasos: number     // Pasos totales
  distancia: number // Distancia recorrida (metros)
  timestamp: number // Timestamp del ESP32
}

export interface TimestampedReading extends DeviceReading {
  receivedAt: number // Date.now() del navegador
  elapsed: number    // Segundos transcurridos desde el inicio
}

// ── Connection ──────────────────────────────────────────────
export type ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'error'

export interface ConnectionInfo {
  status: ConnectionStatus
  ip: string
  latency: number | null
  lastMessageAt: number | null
  errorMessage: string | null
}

// ── Patient ─────────────────────────────────────────────────
export interface PatientData {
  nombre: string
  id?: string
  edad: number
  sexo?: string
  altura: number       // cm
  tipoCirugia: string
  fechaOperacion: string
}

// ── Test ────────────────────────────────────────────────────
export type TestStatus = 'idle' | 'running' | 'paused' | 'completed' | 'extended'

export interface TestSession {
  patient: PatientData
  status: TestStatus
  startedAt: number
  elapsedSeconds: number
  readings: TimestampedReading[]
  sixMinuteMark: boolean // true once 360s have passed
  observations: string
}

// ── Statistics ──────────────────────────────────────────────
export interface TestStatistics {
  fcAvg: number
  fcMin: number
  fcMax: number
  spo2Avg: number
  spo2Min: number
  totalSteps: number
  totalDistance: number
  duration: number
  speedPerMinute: number[]
}

// ── Alerts ──────────────────────────────────────────────────
export type AlertSeverity = 'warning' | 'critical'

export interface ClinicalAlert {
  id: string
  type: 'fc_high' | 'fc_very_high' | 'spo2_low' | 'connection_lost' | 'latency_high'
  severity: AlertSeverity
  message: string
  timestamp: number
  dismissed: boolean
}
