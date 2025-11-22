import { DashboardStats } from "@/components/dashboard/dashboard-stats"
import { QuickActions } from "@/components/dashboard/quick-actions"
import { RecentOperations } from "@/components/dashboard/recent-operations"
import { LowStockAlerts } from "@/components/dashboard/low-stock-alerts"
import { DashboardCharts } from "@/components/dashboard/dashboard-charts"
import { PageContainer } from "@/components/layout/page-container"
import { PageHeader } from "@/components/layout/page-header"

export default function DashboardPage() {
  return (
    <PageContainer>
      <PageHeader title="Dashboard" description="Overview of your inventory and daily operations." />

      <DashboardStats />

      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-7">
        <div className="col-span-4 flex flex-col gap-8">
          <DashboardCharts />
          <RecentOperations />
        </div>
        <div className="col-span-3 flex flex-col gap-8">
          <QuickActions />
          <LowStockAlerts />
        </div>
      </div>
    </PageContainer>
  )
}
