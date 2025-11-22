"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  Package,
  ArrowDownToLine,
  ArrowUpFromLine,
  ArrowRightLeft,
  ListChecks,
  Boxes,
  History,
  Warehouse,
  MapPin,
  FolderTree,
} from "lucide-react"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { ChevronDown } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

const mainNav = [{ icon: LayoutDashboard, label: "Dashboard", href: "/" }]

const operationsNav = [
  { icon: ArrowDownToLine, label: "Receipts", href: "/receipts" },
  { icon: ArrowUpFromLine, label: "Deliveries", href: "/deliveries" },
  { icon: ArrowRightLeft, label: "Transfers", href: "/transfers" },
  { icon: ListChecks, label: "Adjustments", href: "/adjustments" },
]

const inventoryNav = [
  { icon: Package, label: "Products", href: "/products" },
  { icon: Boxes, label: "Stock View", href: "/stock" },
  { icon: History, label: "Move History", href: "/move-history" },
]

const settingsNav = [
  { icon: Warehouse, label: "Warehouses", href: "/settings/warehouses" },
  { icon: MapPin, label: "Locations", href: "/settings/locations" },
  { icon: FolderTree, label: "Categories", href: "/settings/categories" },
]

export function AppSidebar() {
  const pathname = usePathname()

  return (
    <Sidebar
      collapsible="icon"
      className="border-r border-border/40 bg-card/50 backdrop-blur-xl transition-all duration-300"
    >
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-3 px-2">
          <div className="flex size-10 items-center justify-center rounded-xl bg-primary shadow-lg shadow-primary/25 text-primary-foreground transition-transform hover:scale-105">
            <Package className="size-5" />
          </div>
          <div className="flex flex-col group-data-[collapsible=icon]:hidden">
            <span className="text-base font-bold tracking-tight text-foreground">Inventory MS</span>
            <span className="text-xs text-muted-foreground font-medium">PRO Edition</span>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent className="px-2">
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {mainNav.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname === item.href}
                    tooltip={item.label}
                    className="h-10 transition-all hover:translate-x-1"
                  >
                    <Link href={item.href}>
                      <item.icon className="size-4" />
                      <span className="font-medium">{item.label}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel className="text-xs font-semibold uppercase tracking-wider text-muted-foreground/70 px-2 mb-2">
            Operations
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {operationsNav.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname.startsWith(item.href)}
                    tooltip={item.label}
                    className="h-10 transition-all hover:translate-x-1"
                  >
                    <Link href={item.href}>
                      <item.icon className="size-4" />
                      <span className="font-medium">{item.label}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel className="text-xs font-semibold uppercase tracking-wider text-muted-foreground/70 px-2 mb-2">
            Inventory
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {inventoryNav.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname.startsWith(item.href)}
                    tooltip={item.label}
                    className="h-10 transition-all hover:translate-x-1"
                  >
                    <Link href={item.href}>
                      <item.icon className="size-4" />
                      <span className="font-medium">{item.label}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup className="mt-auto">
          <Collapsible defaultOpen className="group/collapsible">
            <SidebarGroupLabel asChild className="px-2 mb-2 cursor-pointer hover:text-primary transition-colors">
              <CollapsibleTrigger className="w-full flex items-center text-xs font-semibold uppercase tracking-wider text-muted-foreground/70">
                Settings
                <ChevronDown className="ml-auto size-3 transition-transform group-data-[state=open]/collapsible:rotate-180" />
              </CollapsibleTrigger>
            </SidebarGroupLabel>
            <CollapsibleContent>
              <SidebarGroupContent>
                <SidebarMenuSub>
                  {settingsNav.map((item) => (
                    <SidebarMenuSubItem key={item.href}>
                      <SidebarMenuSubButton
                        asChild
                        isActive={pathname === item.href}
                        className="h-9 transition-all hover:translate-x-1"
                      >
                        <Link href={item.href}>
                          <item.icon className="size-3.5 opacity-70" />
                          <span className="font-medium">{item.label}</span>
                        </Link>
                      </SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                  ))}
                </SidebarMenuSub>
              </SidebarGroupContent>
            </CollapsibleContent>
          </Collapsible>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              className="w-full rounded-xl border border-border/50 bg-card hover:bg-accent/50 hover:border-primary/20 transition-all group"
            >
              <Avatar className="size-9 rounded-lg border border-border">
                <AvatarImage src="/placeholder-user.jpg" alt="User" />
                <AvatarFallback className="rounded-lg bg-primary/10 text-primary font-bold">AD</AvatarFallback>
              </Avatar>
              <div className="flex flex-col items-start text-sm group-data-[collapsible=icon]:hidden ml-1">
                <span className="font-semibold text-foreground group-hover:text-primary transition-colors">
                  Admin User
                </span>
                <span className="text-xs text-muted-foreground">admin@company.com</span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}
