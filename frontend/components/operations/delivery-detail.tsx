"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { StatusBadge } from "@/components/status-badge"
import { ArrowLeft, Printer, Check, CheckCircle2 } from "lucide-react"
import Link from "next/link"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"

interface DeliveryDetailProps {
  id: string
}

const deliveryData = {
  id: "WH/OUT/0001",
  contact: "Deco Addict",
  scheduleDate: "2023-11-22",
  sourceDocument: "SO0023",
  source: "WH/Stock",
  status: "ready" as const,
  lines: [
    { id: 1, product: "Office Chair Black", sku: "FURN-001", demand: 2, reserved: 2, done: 0, uom: "Units" },
    { id: 2, product: "Wooden Desk", sku: "FURN-005", demand: 1, reserved: 1, done: 0, uom: "Units" },
  ],
}

export function DeliveryDetail({ id }: DeliveryDetailProps) {
  const [status, setStatus] = useState<"draft" | "ready" | "done" | "cancelled" | "pending">(deliveryData.status)

  const handleValidate = () => {
    setStatus("done")
  }

  const handleCheckAvailability = () => {
    setStatus("ready")
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/deliveries">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight">{decodeURIComponent(id)}</h1>
            <StatusBadge status={status} />
          </div>
          <p className="text-muted-foreground text-sm">Delivery to {deliveryData.contact}</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon">
            <Printer className="h-4 w-4" />
          </Button>
          {status === "pending" && (
            <Button onClick={handleCheckAvailability} variant="secondary">
              <CheckCircle2 className="mr-2 h-4 w-4" />
              Check Availability
            </Button>
          )}
          {status === "ready" && (
            <Button onClick={handleValidate} className="bg-green-600 hover:bg-green-700">
              <Check className="mr-2 h-4 w-4" />
              Validate
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-2 flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Operations</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead>Demand</TableHead>
                    <TableHead>Reserved</TableHead>
                    <TableHead>Done</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {deliveryData.lines.map((line) => (
                    <TableRow key={line.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{line.product}</p>
                          <p className="text-xs text-muted-foreground">{line.sku}</p>
                        </div>
                      </TableCell>
                      <TableCell>{line.demand}</TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className="bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800"
                        >
                          {status === "done" ? 0 : line.reserved}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span>{status === "done" ? line.demand : line.done}</span>
                          {status === "done" && <Check className="h-3 w-3 text-green-600" />}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Details</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 text-sm">
              <div className="grid gap-1">
                <span className="text-muted-foreground">Deliver To</span>
                <span className="font-medium">{deliveryData.contact}</span>
              </div>
              <Separator />
              <div className="grid gap-1">
                <span className="text-muted-foreground">Source Location</span>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="rounded-sm font-normal">
                    {deliveryData.source}
                  </Badge>
                </div>
              </div>
              <Separator />
              <div className="grid gap-1">
                <span className="text-muted-foreground">Scheduled Date</span>
                <span>{deliveryData.scheduleDate}</span>
              </div>
              <Separator />
              <div className="grid gap-1">
                <span className="text-muted-foreground">Source Document</span>
                <span>{deliveryData.sourceDocument}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
