"use client"

import * as React from "react"
import { ArrowLeft, Package, Pencil } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { StockAdjustmentDialog } from "@/components/inventory/stock-adjustment-dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

// Mock data for the detail view
const productData = {
  id: "PROD-001",
  name: "Modern Sofa",
  sku: "FURN-SOFA-001",
  category: "Furniture",
  description: "A comfortable and stylish modern sofa for your living room.",
  quantity: 45,
  unit: "Units",
  cost: 450.0,
  price: 899.0,
  status: "in_stock",
  dimensions: "200x90x85 cm",
  weight: "45 kg",
  supplier: "Azure Interior",
}

const movementHistory = [
  { id: "MOV-001", date: "2023-11-26", type: "Receipt", reference: "WH/IN/0005", quantity: 10, balance: 45 },
  { id: "MOV-002", date: "2023-11-24", type: "Delivery", reference: "WH/OUT/0012", quantity: -2, balance: 35 },
  { id: "MOV-003", date: "2023-11-20", type: "Receipt", reference: "WH/IN/0001", quantity: 20, balance: 37 },
  { id: "MOV-004", date: "2023-11-15", type: "Adjustment", reference: "INV-ADJ-001", quantity: -3, balance: 17 },
]

export function InventoryDetail({ id }: { id: string }) {
  const [showAdjustmentDialog, setShowAdjustmentDialog] = React.useState(false)

  return (
    <div className="flex flex-col gap-6 p-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" asChild>
          <Link href="/inventory">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight">{productData.name}</h1>
            <Badge variant="outline" className="border-emerald-500 text-emerald-600 bg-emerald-50">
              In Stock
            </Badge>
          </div>
          <p className="text-muted-foreground">{productData.sku}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setShowAdjustmentDialog(true)}>
            Adjust Stock
          </Button>
          <Button>
            <Pencil className="mr-2 h-4 w-4" />
            Edit
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Main Content */}
        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Product Information</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-6 sm:grid-cols-2">
              <div className="grid gap-3">
                <div className="text-sm text-muted-foreground">Category</div>
                <div className="font-medium">{productData.category}</div>
              </div>
              <div className="grid gap-3">
                <div className="text-sm text-muted-foreground">Unit of Measure</div>
                <div className="font-medium">{productData.unit}</div>
              </div>
              <div className="grid gap-3">
                <div className="text-sm text-muted-foreground">Sales Price</div>
                <div className="font-medium">${productData.price.toFixed(2)}</div>
              </div>
              <div className="grid gap-3">
                <div className="text-sm text-muted-foreground">Cost</div>
                <div className="font-medium">${productData.cost.toFixed(2)}</div>
              </div>
              <div className="col-span-2 grid gap-3">
                <div className="text-sm text-muted-foreground">Description</div>
                <div className="text-sm">{productData.description}</div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Stock History</CardTitle>
              <CardDescription>Recent stock movements for this product.</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Reference</TableHead>
                    <TableHead className="text-right">Quantity</TableHead>
                    <TableHead className="text-right">Balance</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {movementHistory.map((move) => (
                    <TableRow key={move.id}>
                      <TableCell>{move.date}</TableCell>
                      <TableCell>{move.type}</TableCell>
                      <TableCell className="font-medium">{move.reference}</TableCell>
                      <TableCell className={`text-right ${move.quantity > 0 ? "text-emerald-600" : "text-red-600"}`}>
                        {move.quantity > 0 ? "+" : ""}
                        {move.quantity}
                      </TableCell>
                      <TableCell className="text-right">{move.balance}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card className="bg-slate-50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                Stock Level
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold">{productData.quantity}</div>
              <p className="text-sm text-muted-foreground mb-4">Units On Hand</p>
              <Separator className="my-4" />
              <div className="grid gap-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Incoming</span>
                  <span className="font-medium text-blue-600">15</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Outgoing</span>
                  <span className="font-medium text-orange-600">5</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium">Logistics</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Dimensions</span>
                <span>{productData.dimensions}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Weight</span>
                <span>{productData.weight}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Supplier</span>
                <span className="font-medium text-primary">{productData.supplier}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <StockAdjustmentDialog
        open={showAdjustmentDialog}
        onOpenChange={setShowAdjustmentDialog}
        product={{ ...productData, status: "in_stock" }}
      />
    </div>
  )
}
