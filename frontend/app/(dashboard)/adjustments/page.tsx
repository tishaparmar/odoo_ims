"use client"

import { useState, useEffect } from "react"
import { PageContainer } from "@/components/layout/page-container"
import { PageHeader } from "@/components/layout/page-header"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { TransactionDialog } from "@/components/operations/transaction-dialog"
import { adjustmentsApi, type Adjustment } from "@/lib/api"

export default function AdjustmentsPage() {
  const [dialogOpen, setDialogOpen] = useState(false)
  const [adjustments, setAdjustments] = useState<Adjustment[]>([])
  const [loading, setLoading] = useState(true)

  const loadAdjustments = async () => {
    setLoading(true)
    try {
      const data = await adjustmentsApi.list()
      setAdjustments(data)
    } catch (error) {
      console.error("Failed to load adjustments", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAdjustments()
  }, [])

  return (
    <PageContainer>
      <PageHeader
        title="Adjustments"
        description="Track and manage inventory stock adjustments."
        actions={
          <Button
            onClick={() => setDialogOpen(true)}
            className="h-10 shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all"
          >
            <Plus className="mr-2 h-4 w-4" />
            New Adjustment
          </Button>
        }
      />

      <div className="rounded-xl border border-border/60 bg-card shadow-sm">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent border-border/40">
              <TableHead className="h-11">ID</TableHead>
              <TableHead className="h-11">Date</TableHead>
              <TableHead className="h-11">Reason</TableHead>
              <TableHead className="h-11">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-8">
                  Loading...
                </TableCell>
              </TableRow>
            ) : adjustments.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-8">
                  No adjustments found
                </TableCell>
              </TableRow>
            ) : (
              adjustments.map((adj) => (
                <TableRow key={adj.id} className="hover:bg-muted/30 border-border/40">
                  <TableCell className="font-medium">{adj.adjustmentNumber}</TableCell>
                  <TableCell>{new Date(adj.date).toLocaleDateString()}</TableCell>
                  <TableCell className="capitalize">{adj.reason}</TableCell>
                  <TableCell>
                    <Badge variant={adj.status === "approved" ? "default" : "secondary"}>{adj.status}</Badge>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <TransactionDialog open={dialogOpen} onOpenChange={setDialogOpen} type="adjustment" onSuccess={loadAdjustments} />
    </PageContainer>
  )
}
