import type React from "react"
import { Package } from "lucide-react"
import Link from "next/link"

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center bg-muted/30 p-6 md:p-10 relative overflow-hidden">
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-primary/5 rounded-full blur-3xl opacity-50 animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-blue-500/5 rounded-full blur-3xl opacity-30" />
      </div>

      <div className="flex w-full max-w-sm md:max-w-3xl flex-col items-center gap-6">
        <Link href="/" className="flex items-center gap-2 self-center transition-transform hover:scale-105">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-lg shadow-primary/20">
            <Package className="size-6" />
          </div>
          <span className="text-xl font-bold tracking-tight">Inventory MS</span>
        </Link>
        <div className="w-full rounded-2xl border bg-card shadow-xl shadow-primary/5 ring-1 ring-border/50 backdrop-blur-sm animate-in fade-in zoom-in-95 duration-500">
          {children}
        </div>
      </div>
    </div>
  )
}
