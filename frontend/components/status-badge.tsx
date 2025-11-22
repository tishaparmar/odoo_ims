import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

type StatusType = "draft" | "ready" | "done" | "cancelled" | "pending" | "late" | "in_transit"

const statusConfig: Record<
  StatusType,
  { label: string; variant: "default" | "secondary" | "destructive" | "outline"; className: string }
> = {
  draft: {
    label: "Draft",
    variant: "outline",
    className: "border-gray-300 text-gray-700 dark:border-gray-600 dark:text-gray-300",
  },
  ready: {
    label: "Ready",
    variant: "default",
    className: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  },
  done: {
    label: "Done",
    variant: "default",
    className: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  },
  cancelled: {
    label: "Cancelled",
    variant: "destructive",
    className: "",
  },
  pending: {
    label: "Pending",
    variant: "secondary",
    className: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  },
  late: {
    label: "Late",
    variant: "destructive",
    className: "",
  },
  in_transit: {
    label: "In Transit",
    variant: "secondary",
    className: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
  },
}

interface StatusBadgeProps {
  status: StatusType
  className?: string
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  // Normalize status to handle variations
  const normalizedStatus = status?.toLowerCase().replace(" ", "_") as StatusType
  const config = statusConfig[normalizedStatus] || statusConfig.draft

  return (
    <Badge variant={config.variant} className={cn(config.className, className)}>
      {config.label}
    </Badge>
  )
}
