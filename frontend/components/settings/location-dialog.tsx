"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { locationsApi, type Location, warehousesApi, type Warehouse } from "@/lib/api"
import { toast } from "sonner"

interface LocationDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  location?: Location | null
  onSuccess: () => void
}

export function LocationDialog({ open, onOpenChange, location, onSuccess }: LocationDialogProps) {
  const [loading, setLoading] = useState(false)
  const [warehouses, setWarehouses] = useState<Warehouse[]>([])
  const [formData, setFormData] = useState<Partial<Location>>({
    warehouseId: "",
    name: "",
    code: "",
    zone: "",
    aisle: "",
    rack: "",
    bin: "",
    capacity: 0,
    status: "available",
  })

  useEffect(() => {
    if (open) {
      loadWarehouses()
      if (location) {
        setFormData(location)
      } else {
        setFormData({
          warehouseId: "",
          name: "",
          code: "",
          zone: "",
          aisle: "",
          rack: "",
          bin: "",
          capacity: 0,
          status: "available",
        })
      }
    }
  }, [open, location])

  const loadWarehouses = async () => {
    try {
      const data = await warehousesApi.list()
      setWarehouses(data)
    } catch (error) {
      console.error("Failed to load warehouses", error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      // Auto-generate code if components are present but code is empty
      if (!formData.code && formData.zone && formData.aisle) {
        formData.code = `${formData.zone}${formData.aisle}-${formData.rack}-${formData.bin}`
      }

      if (location) {
        await locationsApi.update(location.id, formData)
        toast.success("Location updated successfully")
      } else {
        await locationsApi.create(formData as any)
        toast.success("Location created successfully")
      }
      onSuccess()
      onOpenChange(false)
    } catch (error) {
      toast.error("Failed to save location")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{location ? "Edit Location" : "Add New Location"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="warehouse">Warehouse</Label>
            <Select
              value={formData.warehouseId}
              onValueChange={(value) => setFormData({ ...formData, warehouseId: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select warehouse" />
              </SelectTrigger>
              <SelectContent>
                {warehouses.map((warehouse) => (
                  <SelectItem key={warehouse.id} value={warehouse.id}>
                    {warehouse.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Zone A - Aisle 1"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="code">Code</Label>
              <Input
                id="code"
                required
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                placeholder="e.g. A1-R1-B1"
              />
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2">
            <div className="space-y-2">
              <Label htmlFor="zone">Zone</Label>
              <Input
                id="zone"
                required
                value={formData.zone}
                onChange={(e) => setFormData({ ...formData, zone: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="aisle">Aisle</Label>
              <Input
                id="aisle"
                required
                value={formData.aisle}
                onChange={(e) => setFormData({ ...formData, aisle: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="rack">Rack</Label>
              <Input
                id="rack"
                required
                value={formData.rack}
                onChange={(e) => setFormData({ ...formData, rack: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="bin">Bin</Label>
              <Input
                id="bin"
                required
                value={formData.bin}
                onChange={(e) => setFormData({ ...formData, bin: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="capacity">Capacity</Label>
            <Input
              id="capacity"
              type="number"
              min="0"
              required
              value={formData.capacity}
              onChange={(e) => setFormData({ ...formData, capacity: Number.parseInt(e.target.value) })}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Saving..." : location ? "Update Location" : "Create Location"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
