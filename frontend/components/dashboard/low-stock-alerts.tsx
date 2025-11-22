"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { AlertTriangle } from "lucide-react"
import Link from "next/link"

const alerts = [
  {
    sku: "FURN-001",
    name: "Office Chair Black",
    onHand: 2,
    min: 5,
  },
  {
    sku: "DESK-WOOD",
    name: "Wooden Desk 120cm",
    onHand: 0,
    min: 3,
  },
  {
    sku: "LAMP-LED",
    name: "LED Desk Lamp",
    onHand: 4,
    min: 10,
  },
]

export function LowStockAlerts() {
  return (
    <Card className="border-red-100 bg-red-50/50 dark:border-red-900/50 dark:bg-red-900/10">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-red-700 dark:text-red-400">
          <AlertTriangle className="h-5 w-5" />
          Low Stock Alerts
        </CardTitle>
        <CardDescription>Items below reorder level requiring attention.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        {alerts.map((item) => (
          <div
            key={item.sku}
            className="flex items-center justify-between rounded-lg border bg-background p-3 shadow-sm"
          >
            <div className="space-y-1">
              <p className="text-sm font-medium leading-none">{item.name}</p>
              <p className="text-xs text-muted-foreground">SKU: {item.sku}</p>
            </div>
            <div className="text-right">
              <div className="text-sm font-bold text-red-600">
                {item.onHand} / {item.min}
              </div>
              <p className="text-[10px] text-muted-foreground">Stock / Min</p>
            </div>
          </div>
        ))}
        <Button
          variant="outline"
          className="w-full border-red-200 text-red-700 hover:bg-red-50 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-900/20 bg-transparent"
          asChild
        >
          <Link href="/stock?filter=low">View All Alerts</Link>
        </Button>
      </CardContent>
    </Card>
  )
}
