"use client"

import type React from "react"

import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/app-sidebar"
import { AppHeader } from "@/components/app-header"
import { CommandPalette } from "@/components/command-palette"
import { useRouter } from "next/navigation"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className="bg-muted/10">
        <AppHeader onQRScan={() => router.push("/scan")} />
        <main className="flex-1 p-6 md:p-8">{children}</main>
      </SidebarInset>
      <CommandPalette />
    </SidebarProvider>
  )
}
