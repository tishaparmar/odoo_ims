"use client"

import { Search, QrCode, Bell, Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"

interface AppHeaderProps {
  breadcrumbs?: { label: string; href?: string }[]
  onQRScan?: () => void
  onSearch?: (query: string) => void
}

export function AppHeader({ breadcrumbs = [], onQRScan, onSearch }: AppHeaderProps) {
  const { theme, setTheme } = useTheme()

  return (
    <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b border-border/40 bg-background/80 px-6 backdrop-blur-md transition-all">
      <div className="flex items-center gap-2">
        <SidebarTrigger className="hover:bg-accent/50 hover:text-primary transition-colors" />
        <Separator orientation="vertical" className="h-6 mx-2 bg-border/60" />
        {breadcrumbs.length > 0 && (
          <Breadcrumb>
            <BreadcrumbList className="font-medium">
              {breadcrumbs.map((crumb, index) => (
                <div key={index} className="flex items-center gap-2">
                  <BreadcrumbItem>
                    {crumb.href ? (
                      <BreadcrumbLink href={crumb.href} className="transition-colors hover:text-primary">
                        {crumb.label}
                      </BreadcrumbLink>
                    ) : (
                      <BreadcrumbPage className="text-foreground font-semibold">{crumb.label}</BreadcrumbPage>
                    )}
                  </BreadcrumbItem>
                  {index < breadcrumbs.length - 1 && <BreadcrumbSeparator className="opacity-50" />}
                </div>
              ))}
            </BreadcrumbList>
          </Breadcrumb>
        )}
      </div>

      <div className="ml-auto flex items-center gap-3">
        <div className="relative hidden md:block group">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground group-hover:text-primary transition-colors" />
          <Input
            type="search"
            placeholder="Search inventory..."
            className="w-64 pl-9 h-9 bg-muted/30 border-transparent focus:bg-background focus:border-primary/20 focus:ring-2 focus:ring-primary/10 transition-all rounded-lg"
            onChange={(e) => onSearch?.(e.target.value)}
          />
          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1 pointer-events-none">
            <div className="text-[10px] font-medium text-muted-foreground bg-background/50 px-1.5 py-0.5 rounded border border-border/50">
              ⌘K
            </div>
          </div>
        </div>

        <Button
          variant="outline"
          size="icon"
          onClick={onQRScan}
          className="h-9 w-9 rounded-lg border-border/50 bg-background hover:bg-primary/5 hover:text-primary hover:border-primary/20 transition-all"
        >
          <QrCode className="size-4" />
          <span className="sr-only">Scan QR Code</span>
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="relative h-9 w-9 rounded-lg hover:bg-primary/5 hover:text-primary transition-all"
            >
              <Bell className="size-4" />
              <Badge
                variant="destructive"
                className="absolute -right-0.5 -top-0.5 size-2.5 min-w-0 rounded-full p-0 border-2 border-background"
              />
              <span className="sr-only">Notifications</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80 rounded-xl border-border/50 shadow-xl shadow-primary/5">
            <div className="p-3">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-semibold">Notifications</p>
                <span className="text-[10px] bg-primary/10 text-primary px-1.5 py-0.5 rounded-full font-medium">
                  3 New
                </span>
              </div>
            </div>
            <Separator className="bg-border/50" />
            <DropdownMenuItem className="p-3 focus:bg-primary/5 cursor-pointer m-1 rounded-lg">
              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium">Low stock alert</p>
                  <span className="size-1.5 rounded-full bg-red-500"></span>
                </div>
                <p className="text-xs text-muted-foreground">Product SKU-001 is below reorder level</p>
              </div>
            </DropdownMenuItem>
            <DropdownMenuItem className="p-3 focus:bg-primary/5 cursor-pointer m-1 rounded-lg">
              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium">Receipt pending</p>
                  <span className="size-1.5 rounded-full bg-blue-500"></span>
                </div>
                <p className="text-xs text-muted-foreground">WH/IN/0023 requires validation</p>
              </div>
            </DropdownMenuItem>
            <DropdownMenuItem className="p-3 focus:bg-primary/5 cursor-pointer m-1 rounded-lg">
              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium">Delivery scheduled</p>
                  <span className="size-1.5 rounded-full bg-green-500"></span>
                </div>
                <p className="text-xs text-muted-foreground">WH/OUT/0045 scheduled for tomorrow</p>
              </div>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Button
          variant="ghost"
          size="icon"
          onClick={() => setTheme(theme === "light" ? "dark" : "light")}
          className="h-9 w-9 rounded-lg hover:bg-primary/5 hover:text-primary transition-all"
        >
          <Sun className="size-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
          <Moon className="absolute size-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
          <span className="sr-only">Toggle theme</span>
        </Button>
      </div>
    </header>
  )
}
