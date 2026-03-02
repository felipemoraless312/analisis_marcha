import type { Metadata, Viewport } from 'next'
import { Inter, JetBrains_Mono } from 'next/font/google'
import { ThemeProvider } from '@/components/theme-provider'
import { Sidebar } from '@/components/sidebar'
import { Toaster } from 'sonner'

import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const jetbrains = JetBrains_Mono({ subsets: ['latin'], variable: '--font-jetbrains' })

export const metadata: Metadata = {
  title: 'Monitor Clínico 6MWT',
  description: 'Monitoreo en tiempo real de pruebas de caminata de 6 minutos para pacientes post-quirúrgicos via Wi-Fi / WebSocket',
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#1e40af' },
    { media: '(prefers-color-scheme: dark)', color: '#1e3a5f' },
  ],
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body className={`${inter.variable} ${jetbrains.variable} font-sans antialiased`}>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
          <div className="flex min-h-screen flex-col bg-background">
            {/* Header */}
            <header className="sticky top-0 z-50 border-b border-border/40 bg-gradient-to-b from-card/80 to-card/40 backdrop-blur-2xl shadow-elevation-1">
              <div className="mx-auto flex h-16 max-w-screen-2xl items-center justify-between px-4 lg:px-8">
                {/* Left: Logo + App name */}
                <div className="flex items-center gap-3.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent text-primary-foreground font-bold shadow-lg">
                    <svg
                      className="h-5 w-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M13 10V3L4 14h7v7l9-11h-7z"
                      />
                    </svg>
                  </div>
                  <div className="hidden sm:block">
                    <h1 className="text-base font-bold leading-tight tracking-tight text-foreground">Monitor Clínico 6MWT</h1>
                    <p className="text-[11px] font-medium text-muted-foreground">Prueba de Caminata de 6 Minutos</p>
                  </div>
                </div>

                {/* Right: Theme toggle (placeholder for future) */}
                <div className="flex items-center gap-2.5">
                  <div className="h-8 w-8" />
                </div>
              </div>
            </header>

            <div className="flex flex-1">
              {/* Sidebar */}
              <Sidebar />

              {/* Main content */}
              <main className="flex-1 md:ml-64 bg-background">
                {children}
              </main>
            </div>
          </div>
          <Toaster richColors position="top-right" />
        </ThemeProvider>
      </body>
    </html>
  )
}
