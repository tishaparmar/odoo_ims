import { PageContainer } from "@/components/layout/page-container"
import { PageHeader } from "@/components/layout/page-header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import { Filter } from "lucide-react"

export default function StockViewPage() {
  return (
    <PageContainer>
      <PageHeader
        title="Stock View"
        description="Visual overview of stock levels across all locations."
        actions={
          <Button variant="outline" className="h-10 border-border/60 bg-transparent">
            <Filter className="mr-2 h-4 w-4" />
            Filter View
          </Button>
        }
      />

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Demo stock cards */}
        {["Main Warehouse", "Retail Store A", "Retail Store B"].map((location) => (
          <Card key={location} className="border-border/60 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg">{location}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Capacity Usage</span>
                  <span className="font-medium">78%</span>
                </div>
                <Progress value={78} className="h-2" />
              </div>
              <div className="grid grid-cols-2 gap-4 pt-2">
                <div className="rounded-lg bg-muted/30 p-3">
                  <div className="text-xs text-muted-foreground uppercase font-semibold">Total Items</div>
                  <div className="text-2xl font-bold mt-1">1,240</div>
                </div>
                <div className="rounded-lg bg-muted/30 p-3">
                  <div className="text-xs text-muted-foreground uppercase font-semibold">Low Stock</div>
                  <div className="text-2xl font-bold mt-1 text-yellow-600">12</div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </PageContainer>
  )
}
