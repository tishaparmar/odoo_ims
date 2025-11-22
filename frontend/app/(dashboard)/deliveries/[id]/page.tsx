import { DeliveryDetail } from "@/components/operations/delivery-detail"

export default function DeliveryDetailPage({ params }: { params: { id: string } }) {
  return <DeliveryDetail id={params.id} />
}
