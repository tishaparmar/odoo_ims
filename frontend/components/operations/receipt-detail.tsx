"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { StatusBadge } from "@/components/status-badge"
import { ArrowLeft, Printer, QrCode, Check, Plus } from "lucide-react"
import Link from "next/link"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"

interface ReceiptDetailProps {
  id: string
}

// Mock data structure
const receiptData = {
  id: "WH/IN/0001",
  contact: "Azure Interior",
  scheduleDate: "2023-11-22",
  sourceDocument: "PO0012",
  destination: "WH/Stock",
  status: "draft" as const,
  lines: [
    { id: 1, product: "Office Chair Black", sku: "FURN-001", demand: 10, done: 0, uom: "Units" },
    { id: 2, product: "Corner Desk Right", sku: "FURN-002", demand: 5, done: 0, uom: "Units" },
    { id: 3, product: "Conference Table", sku: "FURN-003", demand: 1, done: 0, uom: "Units" },
  ],
}

export function ReceiptDetail({ id }: ReceiptDetailProps) {
  const [status, setStatus] = useState<"draft" | "ready" | "done" | "cancelled">(receiptData.status)

  const handleValidate = () => {
    setStatus("done")
  }

  const handleMarkTodo = () => {
    setStatus("ready")
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/receipts">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight">{decodeURIComponent(id)}</h1>
            <StatusBadge status={status} />
          </div>
          <p className="text-muted-foreground text-sm">Receipt from {receiptData.contact}</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon">
            <Printer className="h-4 w-4" />
          </Button>
          <Button variant="outline">
            <QrCode className="mr-2 h-4 w-4" />
            Scan Items
          </Button>
          {status === "draft" && <Button onClick={handleMarkTodo}>Mark as Todo</Button>}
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
                    <TableHead>Done</TableHead>
                    <TableHead>UOM</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {receiptData.lines.map((line) => (
                    <TableRow key={line.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{line.product}</p>
                          <p className="text-xs text-muted-foreground">{line.sku}</p>
                        </div>
                      </TableCell>
                      <TableCell>{line.demand}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span>{status === "done" ? line.demand : line.done}</span>
                          {status === "done" && <Check className="h-3 w-3 text-green-600" />}
                        </div>
                      </TableCell>
                      <TableCell>{line.uom}</TableCell>
                    </TableRow>
                  ))}
                  <TableRow>
                    <TableCell colSpan={4} className="p-2">
                      <Button variant="ghost" size="sm" className="w-full justify-start text-muted-foreground">
                        <Plus className="mr-2 h-3 w-3" />
                        Add a line
                      </Button>
                    </TableCell>
                  </TableRow>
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
                <span className="text-muted-foreground">Receive From</span>
                <span className="font-medium">{receiptData.contact}</span>
              </div>
              <Separator />
              <div className="grid gap-1">
                <span className="text-muted-foreground">Destination Location</span>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="rounded-sm font-normal">
                    {receiptData.destination}
                  </Badge>
                </div>
              </div>
              <Separator />
              <div className="grid gap-1">
                <span className="text-muted-foreground">Scheduled Date</span>
                <span>{receiptData.scheduleDate}</span>
              </div>
              <Separator />
              <div className="grid gap-1">
                <span className="text-muted-foreground">Source Document</span>
                <span>{receiptData.sourceDocument}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
