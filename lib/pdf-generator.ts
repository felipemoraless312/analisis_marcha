import type { PatientData, TestStatistics, TimestampedReading } from "@/types"

function formatDuration(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60)
  const s = totalSeconds % 60
  return `${m} min ${s} seg`
}

export async function generatePdf(
  patient: PatientData,
  stats: TestStatistics,
  readings: TimestampedReading[],
  observations: string
) {
  const { jsPDF } = await import("jspdf")
  const doc = new jsPDF()

  const pageWidth = doc.internal.pageSize.getWidth()
  let y = 20

  // Header
  doc.setFillColor(30, 64, 175) // primary blue
  doc.rect(0, 0, pageWidth, 32, "F")
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(18)
  doc.setFont("helvetica", "bold")
  doc.text("Reporte de Prueba de Caminata 6 Minutos", 14, 16)
  doc.setFontSize(9)
  doc.setFont("helvetica", "normal")
  doc.text(`Generado: ${new Date().toLocaleDateString("es-MX", { year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit" })}`, 14, 24)

  y = 44

  // Patient Info
  doc.setTextColor(30, 64, 175)
  doc.setFontSize(12)
  doc.setFont("helvetica", "bold")
  doc.text("Datos del Paciente", 14, y)
  y += 8

  doc.setTextColor(60, 60, 60)
  doc.setFontSize(10)
  doc.setFont("helvetica", "normal")

  const patientInfo = [
    ["Nombre:", patient.nombre],
    ["Edad:", `${patient.edad} anos`],
    ["Altura:", `${patient.altura} cm`],
    ["Tipo de Cirugia:", patient.tipoCirugia],
    ["Fecha de Operacion:", patient.fechaOperacion],
  ]

  for (const [label, value] of patientInfo) {
    doc.setFont("helvetica", "bold")
    doc.text(label, 14, y)
    doc.setFont("helvetica", "normal")
    doc.text(value, 55, y)
    y += 6
  }

  y += 6

  // Results summary
  doc.setTextColor(30, 64, 175)
  doc.setFontSize(12)
  doc.setFont("helvetica", "bold")
  doc.text("Resultados de la Prueba", 14, y)
  y += 8

  doc.setTextColor(60, 60, 60)
  doc.setFontSize(10)

  const results = [
    ["Duracion:", formatDuration(stats.duration)],
    ["Distancia Total:", `${stats.totalDistance.toFixed(1)} metros`],
    ["Pasos Totales:", `${stats.totalSteps}`],
    ["FC Promedio:", `${stats.fcAvg} BPM`],
    ["FC Minima:", `${stats.fcMin} BPM`],
    ["FC Maxima:", `${stats.fcMax} BPM`],
    ["SpO2 Promedio:", `${stats.spo2Avg}%`],
    ["SpO2 Minima:", `${stats.spo2Min}%`],
  ]

  // VO2 max estimate
  if (stats.totalDistance > 0 && patient.edad > 0) {
    const vo2 = (0.03 * stats.totalDistance + 3.98).toFixed(1)
    results.push(["VO2 max est.:", `${vo2} mL/kg/min`])
  }

  // FC target
  const fcTarget70 = Math.round((220 - patient.edad) * 0.7)
  const fcTargetMax = Math.round((220 - patient.edad) * 0.85)
  results.push(["Zona FC objetivo (70-85%):", `${fcTarget70}-${fcTargetMax} BPM`])

  for (const [label, value] of results) {
    doc.setFont("helvetica", "bold")
    doc.text(label, 14, y)
    doc.setFont("helvetica", "normal")
    doc.text(value, 65, y)
    y += 6
  }

  y += 6

  // Speed per minute
  if (stats.speedPerMinute.length > 0) {
    doc.setTextColor(30, 64, 175)
    doc.setFontSize(12)
    doc.setFont("helvetica", "bold")
    doc.text("Velocidad por Minuto (m/min)", 14, y)
    y += 8

    doc.setTextColor(60, 60, 60)
    doc.setFontSize(10)
    doc.setFont("helvetica", "normal")

    stats.speedPerMinute.forEach((speed, i) => {
      doc.text(`Minuto ${i + 1}: ${speed.toFixed(1)} m/min`, 14, y)
      y += 5
    })

    y += 4
  }

  // Observations
  if (observations.trim()) {
    if (y > 240) {
      doc.addPage()
      y = 20
    }
    doc.setTextColor(30, 64, 175)
    doc.setFontSize(12)
    doc.setFont("helvetica", "bold")
    doc.text("Observaciones Clinicas", 14, y)
    y += 8

    doc.setTextColor(60, 60, 60)
    doc.setFontSize(10)
    doc.setFont("helvetica", "normal")

    const lines = doc.splitTextToSize(observations, pageWidth - 28)
    doc.text(lines, 14, y)
  }

  // Footer
  const pageCount = doc.getNumberOfPages()
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i)
    doc.setFontSize(8)
    doc.setTextColor(150, 150, 150)
    doc.text(
      `Monitor Clinico 6MWT - Pagina ${i}/${pageCount}`,
      pageWidth / 2,
      doc.internal.pageSize.getHeight() - 10,
      { align: "center" }
    )
  }

  doc.save(`6MWT_${patient.nombre.replace(/\s/g, "_")}_${new Date().toISOString().split("T")[0]}.pdf`)
}

export function generateCsv(readings: TimestampedReading[], patient: PatientData) {
  const header = "Tiempo(s),FC(BPM),SpO2(%),Pasos,Distancia(m)"
  const rows = readings.map(
    (r) => `${r.elapsed},${r.fc},${r.spo2},${r.pasos},${r.distancia}`
  )

  const csv = [
    `# Prueba 6MWT - ${patient.nombre}`,
    `# Fecha: ${new Date().toISOString()}`,
    "",
    header,
    ...rows,
  ].join("\n")

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = `6MWT_${patient.nombre.replace(/\s/g, "_")}_${new Date().toISOString().split("T")[0]}.csv`
  a.click()
  URL.revokeObjectURL(url)
}
