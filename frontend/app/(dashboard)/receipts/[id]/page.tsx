import { ReceiptDetail } from "@/components/operations/receipt-detail"

export default function ReceiptDetailPage({ params }: { params: { id: string } }) {
  return <ReceiptDetail id={params.id} />
}
