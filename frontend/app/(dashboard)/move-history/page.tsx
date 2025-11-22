import { PageContainer } from "@/components/layout/page-container"
import { PageHeader } from "@/components/layout/page-header"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"

const moves = [
  {
    id: "MOV-001",
    date: "2023-10-26 14:30",
    product: "Modern Sofa",
    from: "Receiving",
    to: "Main Warehouse",
    qty: 10,
    user: "John D.",
  },
  {
    id: "MOV-002",
    date: "2023-10-26 10:15",
    product: "Office Chair",
    from: "Main Warehouse",
    to: "Shipping",
    qty: 4,
    user: "Sarah M.",
  },
  {
    id: "MOV-003",
    date: "2023-10-25 09:00",
    product: "LED Lamp",
    from: "Main Warehouse",
    to: "Retail Store A",
    qty: 50,
    user: "Mike T.",
  },
]

export default function MoveHistoryPage() {
  return (
    <PageContainer>
      <PageHeader title="Move History" description="Audit log of all inventory movements." />

      <div className="rounded-xl border border-border/60 bg-card shadow-sm">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent border-border/40">
              <TableHead>Reference</TableHead>
              <TableHead>Date & Time</TableHead>
              <TableHead>Product</TableHead>
              <TableHead>From Location</TableHead>
              <TableHead>To Location</TableHead>
              <TableHead>Quantity</TableHead>
              <TableHead>User</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {moves.map((move) => (
              <TableRow key={move.id} className="hover:bg-muted/30 border-border/40">
                <TableCell className="font-medium">{move.id}</TableCell>
                <TableCell>{move.date}</TableCell>
                <TableCell>{move.product}</TableCell>
                <TableCell>
                  <Badge variant="outline" className="bg-background">
                    {move.from}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className="bg-background">
                    {move.to}
                  </Badge>
                </TableCell>
                <TableCell>{move.qty}</TableCell>
                <TableCell className="text-muted-foreground">{move.user}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </PageContainer>
  )
}
