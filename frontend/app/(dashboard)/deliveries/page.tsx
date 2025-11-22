"use client"

import { useState } from "react"
import { DeliveriesList } from "@/components/operations/deliveries-list"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { PageContainer } from "@/components/layout/page-container"
import { PageHeader } from "@/components/layout/page-header"
import { TransactionDialog } from "@/components/operations/transaction-dialog"

export default function DeliveriesPage() {
  const [dialogOpen, setDialogOpen] = useState(false)
  const [key, setKey] = useState(0)

  return (
    <PageContainer>
      <PageHeader
        title="Deliveries"
        description="Manage outgoing orders and customer shipments."
        actions={
          <Button
            onClick={() => setDialogOpen(true)}
            className="h-10 shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all"
          >
            <Plus className="mr-2 h-4 w-4" />
            New Delivery
          </Button>
        }
      />
      <div className="rounded-xl border border-border/60 bg-card shadow-sm">
        <DeliveriesList key={key} />
      </div>

      <TransactionDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        type="delivery"
        onSuccess={() => setKey((k) => k + 1)}
      />
    </PageContainer>
  )
}
