"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Play } from "lucide-react"
import type { PatientData } from "@/types"

interface PatientFormProps {
  isConnected: boolean
  onStartTest: (patient: PatientData) => void
}

const surgeryTypes = [
  "Cirugia Cardiaca",
  "Cirugia Toracica",
  "Cirugia Abdominal",
  "Cirugia Ortopedica",
  "Trasplante Pulmonar",
  "Trasplante Cardiaco",
  "Otra",
]

export function PatientForm({ isConnected, onStartTest }: PatientFormProps) {
  const [form, setForm] = useState<PatientData>({
    nombre: "",
    edad: 0,
    altura: 0,
    tipoCirugia: "",
    fechaOperacion: "",
  })
  const [errors, setErrors] = useState<Partial<Record<keyof PatientData, string>>>({})

  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof PatientData, string>> = {}

    if (!form.nombre.trim()) newErrors.nombre = "Nombre requerido"
    if (!form.edad || form.edad < 1 || form.edad > 120) newErrors.edad = "Edad valida requerida (1-120)"
    if (!form.altura || form.altura < 50 || form.altura > 250) newErrors.altura = "Altura valida requerida (50-250 cm)"
    if (!form.tipoCirugia) newErrors.tipoCirugia = "Seleccione el tipo de cirugia"
    if (!form.fechaOperacion) newErrors.fechaOperacion = "Fecha de operacion requerida"

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (validate()) {
      onStartTest(form)
    }
  }

  const updateField = <K extends keyof PatientData>(key: K, value: PatientData[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Label htmlFor="nombre" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Nombre completo del paciente
        </Label>
        <Input
          id="nombre"
          value={form.nombre}
          onChange={(e) => updateField("nombre", e.target.value)}
          placeholder="Juan Perez Garcia"
          className="border-border/50 text-base"
        />
        {errors.nombre && <p className="text-xs font-semibold text-destructive">{errors.nombre}</p>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <Label htmlFor="edad" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Edad (años)
          </Label>
          <Input
            id="edad"
            type="number"
            min={1}
            max={120}
            value={form.edad || ""}
            onChange={(e) => updateField("edad", parseInt(e.target.value) || 0)}
            placeholder="65"
            className="border-border/50"
          />
          {errors.edad && <p className="text-xs font-semibold text-destructive">{errors.edad}</p>}
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="altura" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Altura (cm)
          </Label>
          <Input
            id="altura"
            type="number"
            min={50}
            max={250}
            value={form.altura || ""}
            onChange={(e) => updateField("altura", parseInt(e.target.value) || 0)}
            placeholder="170"
            className="border-border/50"
          />
          {errors.altura && <p className="text-xs font-semibold text-destructive">{errors.altura}</p>}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Tipo de cirugía</Label>
        <Select value={form.tipoCirugia} onValueChange={(v) => updateField("tipoCirugia", v)}>
          <SelectTrigger className="border-border/50">
            <SelectValue placeholder="Seleccionar tipo de cirugía" />
          </SelectTrigger>
          <SelectContent>
            {surgeryTypes.map((type) => (
              <SelectItem key={type} value={type}>
                {type}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {errors.tipoCirugia && <p className="text-xs font-semibold text-destructive">{errors.tipoCirugia}</p>}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="fechaOperacion" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Fecha de operación
        </Label>
        <Input
          id="fechaOperacion"
          type="date"
          value={form.fechaOperacion}
          onChange={(e) => updateField("fechaOperacion", e.target.value)}
          className="border-border/50"
        />
        {errors.fechaOperacion && <p className="text-xs font-semibold text-destructive">{errors.fechaOperacion}</p>}
      </div>

      <Button 
        type="submit" 
        disabled={!isConnected} 
        className="mt-2 gap-2 h-11 text-base font-semibold bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 shadow-lg" 
        size="lg"
      >
        <Play className="h-5 w-5" />
        Iniciar Prueba de Caminata 6 Min
      </Button>

      {!isConnected && (
        <p className="text-center text-sm font-medium text-muted-foreground bg-muted/30 rounded-lg py-2.5">
          Conecte al dispositivo ESP32 antes de iniciar la prueba
        </p>
      )}
    </form>
  )
}
