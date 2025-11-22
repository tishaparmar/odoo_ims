"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import {
  Calculator,
  Settings,
  Package,
  ArrowDownToLine,
  ArrowUpFromLine,
  ArrowRightLeft,
  Boxes,
  QrCode,
} from "lucide-react"

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command"

export function CommandPalette() {
  const [open, setOpen] = React.useState(false)
  const router = useRouter()

  React.useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setOpen((open) => !open)
      }
    }
    document.addEventListener("keydown", down)
    return () => document.removeEventListener("keydown", down)
  }, [])

  const runCommand = React.useCallback((command: () => void) => {
    setOpen(false)
    command()
  }, [])

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput placeholder="Type a command or search..." />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>
        <CommandGroup heading="Navigation">
          <CommandItem onSelect={() => runCommand(() => router.push("/"))}>
            <Calculator className="mr-2 size-4" />
            <span>Dashboard</span>
          </CommandItem>
          <CommandItem onSelect={() => runCommand(() => router.push("/receipts"))}>
            <ArrowDownToLine className="mr-2 size-4" />
            <span>Receipts</span>
          </CommandItem>
          <CommandItem onSelect={() => runCommand(() => router.push("/deliveries"))}>
            <ArrowUpFromLine className="mr-2 size-4" />
            <span>Deliveries</span>
          </CommandItem>
          <CommandItem onSelect={() => runCommand(() => router.push("/transfers"))}>
            <ArrowRightLeft className="mr-2 size-4" />
            <span>Transfers</span>
          </CommandItem>
          <CommandItem onSelect={() => runCommand(() => router.push("/products"))}>
            <Package className="mr-2 size-4" />
            <span>Products</span>
          </CommandItem>
          <CommandItem onSelect={() => runCommand(() => router.push("/stock"))}>
            <Boxes className="mr-2 size-4" />
            <span>Stock View</span>
          </CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Quick Actions">
          <CommandItem onSelect={() => runCommand(() => router.push("/receipts/new"))}>
            <ArrowDownToLine className="mr-2 size-4" />
            <span>New Receipt</span>
          </CommandItem>
          <CommandItem onSelect={() => runCommand(() => router.push("/deliveries/new"))}>
            <ArrowUpFromLine className="mr-2 size-4" />
            <span>New Delivery</span>
          </CommandItem>
          <CommandItem onSelect={() => runCommand(() => router.push("/transfers/new"))}>
            <ArrowRightLeft className="mr-2 size-4" />
            <span>New Transfer</span>
          </CommandItem>
          <CommandItem>
            <QrCode className="mr-2 size-4" />
            <span>Scan QR Code</span>
          </CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Settings">
          <CommandItem onSelect={() => runCommand(() => router.push("/settings/warehouses"))}>
            <Settings className="mr-2 size-4" />
            <span>Warehouses</span>
          </CommandItem>
          <CommandItem onSelect={() => runCommand(() => router.push("/settings/locations"))}>
            <Settings className="mr-2 size-4" />
            <span>Locations</span>
          </CommandItem>
          <CommandItem onSelect={() => runCommand(() => router.push("/settings/categories"))}>
            <Settings className="mr-2 size-4" />
            <span>Categories</span>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  )
}
