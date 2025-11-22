"use client"

import { ArrowDownToLine, ArrowUpFromLine, ArrowRightLeft, QrCode, Box } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export function QuickActions() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Quick Actions</CardTitle>
        <CardDescription>Common tasks and operations</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className="grid grid-cols-2 gap-4">
          <Button asChild className="h-24 flex-col gap-2 bg-transparent" variant="outline">
            <Link href="/receipts/new">
              <ArrowDownToLine className="h-6 w-6" />
              <span>New Receipt</span>
            </Link>
          </Button>
          <Button asChild className="h-24 flex-col gap-2 bg-transparent" variant="outline">
            <Link href="/deliveries/new">
              <ArrowUpFromLine className="h-6 w-6" />
              <span>New Delivery</span>
            </Link>
          </Button>
          <Button asChild className="h-24 flex-col gap-2 bg-transparent" variant="outline">
            <Link href="/transfers/new">
              <ArrowRightLeft className="h-6 w-6" />
              <span>New Transfer</span>
            </Link>
          </Button>
          <Button
            asChild
            className="h-24 flex-col gap-2 bg-primary/5 hover:bg-primary/10 border-primary/20"
            variant="outline"
          >
            <Link href="/scan">
              <QrCode className="h-6 w-6 text-primary" />
              <span className="text-primary font-medium">Scan QR</span>
            </Link>
          </Button>
        </div>
        <Button asChild className="w-full" variant="secondary">
          <Link href="/stock">
            <Box className="mr-2 h-4 w-4" />
            View Current Stock
          </Link>
        </Button>
      </CardContent>
    </Card>
  )
}
