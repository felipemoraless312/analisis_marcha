"use client"

import { useCallback, useState } from "react"
import { History } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { PatientHistory } from "@/components/patient-history"
import { RecordDetail } from "@/components/record-detail"
import { useTestHistory, type TestRecord } from "@/hooks/use-test-history"

export default function HistorialPage() {
  const history = useTestHistory()
  const [selectedRecord, setSelectedRecord] = useState<TestRecord | null>(null)

  const handleViewRecord = useCallback((record: TestRecord) => {
    setSelectedRecord(record)
  }, [])

  const handleDeleteRecord = useCallback(
    (id: string) => {
      history.deleteTest(id)
    },
    [history]
  )

  const handleClearAll = useCallback(() => {
    history.clearAll()
  }, [history])

  const handleBack = useCallback(() => {
    setSelectedRecord(null)
  }, [])

  return (
    <div className="w-full min-h-screen bg-gradient-to-br from-background via-background to-muted/30 px-4 py-8 lg:px-8">
      <div className="mx-auto max-w-5xl">
        {selectedRecord ? (
          <>
            {/* Back button */}
            <div className="mb-6">
              <Button variant="outline" onClick={handleBack} className="gap-2 border-border/50">
                ← Volver al Historial
              </Button>
            </div>

            {/* Record detail */}
            <RecordDetail
              record={selectedRecord}
              onBack={handleBack}
              onDownloadPdf={() => {
                toast.success("PDF descargado")
              }}
              onDownloadCsv={() => {
                toast.success("CSV descargado")
              }}
            />
          </>
        ) : (
          <>
            {/* Page header */}
            <div className="mb-8">
              <div className="flex items-center gap-3 mb-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-secondary to-secondary/80 text-secondary-foreground font-bold">
                  <History className="h-5 w-5" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold tracking-tight text-foreground">Historial de Pruebas</h1>
                  <p className="text-muted-foreground">Revisa y gestiona todas tus pruebas anteriores</p>
                </div>
              </div>
            </div>

            {/* History content */}
            <PatientHistory
              records={history.records}
              onViewRecord={handleViewRecord}
              onDeleteRecord={handleDeleteRecord}
              onClearAll={handleClearAll}
            />
          </>
        )}
      </div>
    </div>
  )
}
