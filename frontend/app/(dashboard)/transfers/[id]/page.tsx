import { TransferDetail } from "@/components/operations/transfer-detail"

export default function TransferDetailPage({ params }: { params: { id: string } }) {
  return <TransferDetail id={params.id} />
}
