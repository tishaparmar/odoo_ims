"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Plus, Trash } from "lucide-react"
import {
  productsApi,
  type Product,
  warehousesApi,
  type Warehouse,
  locationsApi,
  type Location,
  receiptsApi,
  deliveriesApi,
  transfersApi,
  adjustmentsApi,
} from "@/lib/api"
import { toast } from "sonner"

type TransactionType = "receipt" | "delivery" | "transfer" | "adjustment"

interface TransactionDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  type: TransactionType
  onSuccess: () => void
}

export function TransactionDialog({ open, onOpenChange, type, onSuccess }: TransactionDialogProps) {
  const [loading, setLoading] = useState(false)
  const [warehouses, setWarehouses] = useState<Warehouse[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [locations, setLocations] = useState<Location[]>([])
  const [toLocations, setToLocations] = useState<Location[]>([]) // For transfers

  const [headerData, setHeaderData] = useState({
    warehouseId: "",
    toWarehouseId: "", // for transfers
    supplierId: "", // for receipts
    customerId: "", // for deliveries
    date: new Date().toISOString().split("T")[0],
    notes: "",
  })

  const [lineItems, setLineItems] = useState<any[]>([])

  useEffect(() => {
    if (open) {
      loadData()
      setLineItems([])
      setHeaderData({
        warehouseId: "",
        toWarehouseId: "",
        supplierId: "",
        customerId: "",
        date: new Date().toISOString().split("T")[0],
        notes: "",
      })
    }
  }, [open])

  const loadData = async () => {
    try {
      const [wData, pData] = await Promise.all([warehousesApi.list(), productsApi.list()])
      setWarehouses(wData)
      setProducts(pData)
    } catch (error) {
      console.error("Failed to load data", error)
    }
  }

  useEffect(() => {
    if (headerData.warehouseId) {
      loadLocations(headerData.warehouseId)
    }
  }, [headerData.warehouseId])

  useEffect(() => {
    if (type === "transfer" && headerData.toWarehouseId) {
      loadToLocations(headerData.toWarehouseId)
    } else {
      setToLocations([])
    }
  }, [headerData.toWarehouseId, type])

  const loadLocations = async (warehouseId: string) => {
    try {
      const data = await locationsApi.list(warehouseId)
      setLocations(data)
    } catch (error) {
      console.error("Failed to load locations", error)
    }
  }

  const loadToLocations = async (warehouseId: string) => {
    try {
      const data = await locationsApi.list(warehouseId)
      setToLocations(data)
    } catch (error) {
      console.error("Failed to load destination locations", error)
    }
  }

  const addLineItem = () => {
    setLineItems([...lineItems, { productId: "", quantity: 1, locationId: "", toLocationId: "" }])
  }

  const removeLineItem = (index: number) => {
    const newItems = [...lineItems]
    newItems.splice(index, 1)
    setLineItems(newItems)
  }

  const updateLineItem = (index: number, field: string, value: any) => {
    const newItems = [...lineItems]
    newItems[index] = { ...newItems[index], [field]: value }
    setLineItems(newItems)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      // Validate required fields
      if (!headerData.warehouseId) {
        toast.error("Please select a warehouse")
        setLoading(false)
        return
      }

      if (type === "transfer" && !headerData.toWarehouseId) {
        toast.error("Please select a destination warehouse")
        setLoading(false)
        return
      }

      if (lineItems.length === 0) {
        toast.error("Please add at least one line item")
        setLoading(false)
        return
      }

      // Map line items based on type
      const mappedLineItems = lineItems.map((item) => {
        const product = products.find((p) => p.id === item.productId)
        if (!product) {
          throw new Error(`Product not found: ${item.productId}`)
        }

        if (type === "receipt") {
          return {
            productId: item.productId,
            expectedQty: item.quantity,
            receivedQty: item.quantity,
            locationId: item.locationId || undefined,
            cost: product.cost || 0,
          }
        } else if (type === "delivery") {
          return {
            productId: item.productId,
            requestedQty: item.quantity,
            deliveredQty: item.quantity,
            locationId: item.locationId || undefined,
            price: product.price || 0,
          }
        } else if (type === "transfer") {
          if (!item.locationId || !item.toLocationId) {
            throw new Error("Both from and to locations are required for transfers")
          }
          return {
            productId: item.productId,
            quantity: item.quantity,
            fromLocationId: item.locationId,
            toLocationId: item.toLocationId,
          }
        } else {
          // adjustment
          return {
            productId: item.productId,
            currentQty: 0,
            adjustedQty: item.quantity,
            locationId: item.locationId || undefined,
          }
        }
      })

      // Call specific API based on type
      if (type === "receipt") {
        await receiptsApi.create({
          warehouseId: headerData.warehouseId,
          supplierId: headerData.supplierId || "supp-generic",
          status: "draft",
          expectedDate: headerData.date,
          notes: headerData.notes || "",
          lineItems: mappedLineItems as any,
        })
      } else if (type === "delivery") {
        await deliveriesApi.create({
          warehouseId: headerData.warehouseId,
          customerId: headerData.customerId || "cust-generic",
          status: "draft",
          scheduledDate: headerData.date,
          notes: headerData.notes || "",
          lineItems: mappedLineItems as any,
        })
      } else if (type === "transfer") {
        await transfersApi.create({
          fromWarehouseId: headerData.warehouseId,
          toWarehouseId: headerData.toWarehouseId,
          status: "draft",
          scheduledDate: headerData.date,
          notes: headerData.notes || "",
          lineItems: mappedLineItems as any,
        })
      } else if (type === "adjustment") {
        await adjustmentsApi.create({
          warehouseId: headerData.warehouseId,
          reason: "correction",
          status: "draft",
          date: headerData.date,
          notes: headerData.notes || "",
          lineItems: mappedLineItems as any,
        })
      }

      toast.success(`${type.charAt(0).toUpperCase() + type.slice(1)} created successfully`)
      onSuccess()
      onOpenChange(false)
    } catch (error: any) {
      console.error("Failed to create transaction", error)
      toast.error(error.message || "Failed to create transaction")
    } finally {
      setLoading(false)
    }
  }

  const getTitle = () => {
    switch (type) {
      case "receipt":
        return "New Receipt (Inbound)"
      case "delivery":
        return "New Delivery (Outbound)"
      case "transfer":
        return "New Transfer (Internal)"
      case "adjustment":
        return "New Adjustment"
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[800px]">
        <DialogHeader>
          <DialogTitle>{getTitle()}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Warehouse</Label>
              <Select
                value={headerData.warehouseId}
                onValueChange={(val) => setHeaderData({ ...headerData, warehouseId: val })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select warehouse" />
                </SelectTrigger>
                <SelectContent>
                  {warehouses.map((w) => (
                    <SelectItem key={w.id} value={w.id}>
                      {w.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Date</Label>
              <Input
                type="date"
                value={headerData.date}
                onChange={(e) => setHeaderData({ ...headerData, date: e.target.value })}
              />
            </div>

            {type === "transfer" && (
              <div className="space-y-2">
                <Label>To Warehouse</Label>
                <Select
                  value={headerData.toWarehouseId}
                  onValueChange={(val) => setHeaderData({ ...headerData, toWarehouseId: val })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select destination" />
                  </SelectTrigger>
                  <SelectContent>
                    {warehouses
                      .filter((w) => w.id !== headerData.warehouseId)
                      .map((w) => (
                        <SelectItem key={w.id} value={w.id}>
                          {w.name}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <Label>Line Items</Label>
              <Button type="button" variant="outline" size="sm" onClick={addLineItem}>
                <Plus className="mr-2 h-4 w-4" /> Add Item
              </Button>
            </div>

            <div className="border rounded-md">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead>Quantity</TableHead>
                    <TableHead>{type === "transfer" ? "From Location" : "Location"}</TableHead>
                    {type === "transfer" && <TableHead>To Location</TableHead>}
                    <TableHead className="w-[50px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {lineItems.map((item, index) => (
                    <TableRow key={index}>
                      <TableCell>
                        <Select value={item.productId} onValueChange={(val) => updateLineItem(index, "productId", val)}>
                          <SelectTrigger className="w-[200px]">
                            <SelectValue placeholder="Product" />
                          </SelectTrigger>
                          <SelectContent>
                            {products.map((p) => (
                              <SelectItem key={p.id} value={p.id}>
                                {p.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell>
                        <Input
                          type="number"
                          min="1"
                          className="w-24"
                          value={item.quantity}
                          onChange={(e) => updateLineItem(index, "quantity", Number.parseInt(e.target.value))}
                        />
                      </TableCell>
                      <TableCell>
                        <Select
                          value={item.locationId}
                          onValueChange={(val) => updateLineItem(index, "locationId", val)}
                        >
                          <SelectTrigger className="w-[150px]">
                            <SelectValue placeholder="Location" />
                          </SelectTrigger>
                          <SelectContent>
                            {locations.map((l) => (
                              <SelectItem key={l.id} value={l.id}>
                                {l.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </TableCell>
                      {type === "transfer" && (
                        <TableCell>
                          <Select
                            value={item.toLocationId || ""}
                            onValueChange={(val) => updateLineItem(index, "toLocationId", val)}
                          >
                            <SelectTrigger className="w-[150px]">
                              <SelectValue placeholder="To Location" />
                            </SelectTrigger>
                            <SelectContent>
                              {toLocations.map((l) => (
                                <SelectItem key={l.id} value={l.id}>
                                  {l.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </TableCell>
                      )}
                      <TableCell>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="text-destructive"
                          onClick={() => removeLineItem(index)}
                        >
                          <Trash className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                  {lineItems.length === 0 && (
                    <TableRow>
                      <TableCell
                        colSpan={type === "transfer" ? 5 : 4}
                        className="text-center text-muted-foreground py-4"
                      >
                        No items added. Click "Add Item" to start.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Notes</Label>
            <Textarea
              value={headerData.notes}
              onChange={(e) => setHeaderData({ ...headerData, notes: e.target.value })}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading || lineItems.length === 0 || !headerData.warehouseId}>
              {loading ? "Processing..." : `Create ${type}`}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
