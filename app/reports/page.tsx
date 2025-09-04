import { DashboardHeader } from "@/components/dashboard-header"
import { ReportsOverview } from "@/components/reports-overview"
import { ExpenseCharts } from "@/components/expense-charts"
import { AIInsights } from "@/components/ai-insights"
import { ReportFilters } from "@/components/report-filters"

export default function ReportsPage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <DashboardHeader />

      <main className="container mx-auto px-4 py-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Análisis y Reportes</h1>
            <p className="text-gray-600 dark:text-gray-400">Insights inteligentes sobre tus patrones de gasto</p>
          </div>
          <ReportFilters />
        </div>

        <ReportsOverview />
        <ExpenseCharts />
        <AIInsights />
      </main>
    </div>
  )
}
