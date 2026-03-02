"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"

export default function Home() {
  const router = useRouter()

  useEffect(() => {
    // Redirect to nueva-prueba page
    router.push("/nueva-prueba")
  }, [router])

  return (
    <div className="w-full min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-muted/30">
      <div className="text-center">
        <div className="animate-pulse">
          <p className="text-muted-foreground">Cargando...</p>
        </div>
      </div>
    </div>
  )
}
