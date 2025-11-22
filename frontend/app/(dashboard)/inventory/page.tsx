import { InventoryList } from "@/components/inventory/inventory-list"
import { Button } from "@/components/ui/button"
import { Plus, Download, Upload } from "lucide-react"

export default function InventoryPage() {
  return (
    <div className="flex flex-col gap-8 max-w-[1600px] mx-auto animate-in fade-in duration-500 slide-in-from-bottom-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Inventory</h1>
          <p className="text-muted-foreground text-lg mt-1">Manage your products and stock levels.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button
            variant="outline"
            className="h-10 shadow-sm border-border/60 bg-card hover:bg-accent hover:text-accent-foreground"
          >
            <Upload className="mr-2 h-4 w-4" />
            Import
          </Button>
          <Button
            variant="outline"
            className="h-10 shadow-sm border-border/60 bg-card hover:bg-accent hover:text-accent-foreground"
          >
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
          <Button className="h-10 shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all">
            <Plus className="mr-2 h-4 w-4" />
            Add Product
          </Button>
        </div>
      </div>

      <div className="rounded-xl border border-border/60 bg-card shadow-sm">
        <InventoryList />
      </div>
    </div>
  )
}
