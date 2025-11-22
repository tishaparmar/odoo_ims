"use client"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { ArrowDownToLine, ArrowUpFromLine, ArrowRightLeft, CheckCircle2 } from "lucide-react"

const operations = [
  {
    id: "WH/IN/0001",
    type: "receipt",
    contact: "Azure Interior",
    status: "done",
    date: "Today, 10:23 AM",
    items: 12,
  },
  {
    id: "WH/OUT/0005",
    type: "delivery",
    contact: "Deco Addict",
    status: "ready",
    date: "Today, 09:15 AM",
    items: 4,
  },
  {
    id: "WH/INT/0002",
    type: "transfer",
    contact: "Internal",
    status: "done",
    date: "Yesterday, 4:30 PM",
    items: 8,
  },
  {
    id: "WH/IN/0002",
    type: "receipt",
    contact: "Gemini Furniture",
    status: "done",
    date: "Yesterday, 2:15 PM",
    items: 25,
  },
  {
    id: "WH/OUT/0004",
    type: "delivery",
    contact: "Lumber Inc",
    status: "done",
    date: "Yesterday, 11:00 AM",
    items: 15,
  },
]

export function RecentOperations() {
  return (
    <Card className="col-span-4">
      <CardHeader>
        <CardTitle>Recent Operations</CardTitle>
        <CardDescription>Latest inventory movements and transactions.</CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[350px] pr-4">
          <div className="space-y-6">
            {operations.map((op) => (
              <div key={op.id} className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-full border ${
                      op.type === "receipt"
                        ? "bg-blue-100 border-blue-200 text-blue-700"
                        : op.type === "delivery"
                          ? "bg-green-100 border-green-200 text-green-700"
                          : "bg-orange-100 border-orange-200 text-orange-700"
                    }`}
                  >
                    {op.type === "receipt" && <ArrowDownToLine className="h-4 w-4" />}
                    {op.type === "delivery" && <ArrowUpFromLine className="h-4 w-4" />}
                    {op.type === "transfer" && <ArrowRightLeft className="h-4 w-4" />}
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-medium leading-none">{op.id}</p>
                    <p className="text-xs text-muted-foreground">
                      {op.contact} • {op.items} items
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-sm font-medium">{op.status === "done" ? "Completed" : "Ready"}</p>
                    <p className="text-xs text-muted-foreground">{op.date}</p>
                  </div>
                  {op.status === "done" && <CheckCircle2 className="h-4 w-4 text-green-500" />}
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
