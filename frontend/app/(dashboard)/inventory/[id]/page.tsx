import { InventoryDetail } from "@/components/inventory/inventory-detail"

export default async function InventoryDetailPage({ params }: { params: { id: string } }) {
  // In a real app, we would fetch the product data here
  // const product = await getProduct(params.id)

  return <InventoryDetail id={params.id} />
}
