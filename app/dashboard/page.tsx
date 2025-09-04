import { DashboardHeader } from "@/components/dashboard-header"
import { ExpenseOverview } from "@/components/expense-overview"
import { QuickActions } from "@/components/quick-actions"
import { RecentExpenses } from "@/components/recent-expenses"

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <DashboardHeader />

      <main className="container mx-auto px-4 py-6 space-y-6">
        <ExpenseOverview />
        <QuickActions />
        <RecentExpenses />
      </main>
    </div>
  )
}
