"use client"

import { useState } from "react"
import { ReceiptsList } from "@/components/operations/receipts-list"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { PageContainer } from "@/components/layout/page-container"
import { PageHeader } from "@/components/layout/page-header"
import { TransactionDialog } from "@/components/operations/transaction-dialog"

export default function ReceiptsPage() {
  const [dialogOpen, setDialogOpen] = useState(false)
  const [key, setKey] = useState(0) // Force refresh list

  return (
    <PageContainer>
      <PageHeader
        title="Receipts"
        description="Manage incoming inventory and supplier deliveries."
        actions={
          <Button
            onClick={() => setDialogOpen(true)}
            className="h-10 shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all"
          >
            <Plus className="mr-2 h-4 w-4" />
            New Receipt
          </Button>
        }
      />
      <div className="rounded-xl border border-border/60 bg-card shadow-sm">
        <ReceiptsList key={key} />
      </div>

      <TransactionDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        type="receipt"
        onSuccess={() => setKey((k) => k + 1)}
      />
    </PageContainer>
  )
}
