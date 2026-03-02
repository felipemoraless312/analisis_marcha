"use client"

import { usePathname } from "next/navigation"
import Link from "next/link"
import { cn } from "@/lib/utils"
import 
{
  Activity,
  Plus,
  History,
  Monitor,
  FileText,
  Settings,
  LogOut,
  Menu,
  X,
}
from "lucide-react"
import { Button } from "@/components/ui/button"
import { useState } from "react"

export function Sidebar() {
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)

  const navItems = [
    {
      href: "/nueva-prueba",
      label: "Nueva Prueba",
      icon: Plus,
      description: "Iniciar una nueva prueba",
    },
    {
      href: "/monitoreo",
      label: "Monitoreo",
      icon: Monitor,
      description: "Prueba en progreso",
    },
    {
      href: "/reporte",
      label: "Reporte",
      icon: FileText,
      description: "Ver últimos resultados",
    },
    {
      href: "/historial",
      label: "Historial",
      icon: History,
      description: "Ver pruebas anteriores",
    },
  ]

  const isActive = (href: string) => {
    return pathname === href
  }

  return (
    <>
      {/* Mobile toggle */}
      <div className="fixed top-16 left-4 z-40 md:hidden">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setIsOpen(!isOpen)}
          className="bg-background/80 backdrop-blur-sm border border-border/50"
        >
          {isOpen ? (
            <X className="h-5 w-5" />
          ) : (
            <Menu className="h-5 w-5" />
          )}
        </Button>
      </div>

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed left-0 top-16 h-[calc(100vh-4rem)] w-64 border-r border-border/40 bg-card/50 backdrop-blur-xl transition-all duration-300 z-30",
          "hidden md:flex flex-col",
          isOpen && "flex"
        )}
      >
        {/* Logo section */}
        <div className="border-b border-border/20 px-6 py-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent text-primary-foreground font-bold">
              <Activity className="h-5 w-5" />
            </div>
            <div className="hidden md:block">
              <h2 className="text-sm font-bold text-foreground">6MWT Monitor</h2>
              <p className="text-xs text-muted-foreground">v1.0</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-2 overflow-y-auto px-3 py-4">
          {navItems.map((item) => {
            const Icon = item.icon
            const active = isActive(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "w-full flex items-start gap-3 rounded-lg px-4 py-3 text-left transition-all duration-200",
                  active
                    ? "bg-gradient-to-r from-primary/20 to-primary/10 border border-primary/30 shadow-md"
                    : "hover:bg-muted/50 border border-transparent"
                )}
                onClick={() => setIsOpen(false)}
              >
                <Icon
                  className={cn(
                    "h-5 w-5 mt-0.5 shrink-0 transition-colors",
                    active ? "text-primary" : "text-muted-foreground"
                  )}
                />
                <div className="min-w-0 flex-1">
                  <p
                    className={cn(
                      "text-sm font-semibold transition-colors",
                      active ? "text-primary" : "text-foreground"
                    )}
                  >
                    {item.label}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {item.description}
                  </p>
                </div>
              </Link>
            )
          })}
        </nav>

        {/* Footer */}
        <div className="border-t border-border/20 space-y-2 px-3 py-4">
          <button className="w-full flex items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-all">
            <Settings className="h-4 w-4" />
            Configuración
          </button>
        </div>
      </aside>

      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 top-16 z-20 bg-background/40 backdrop-blur-sm md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}
    </>
  )
}