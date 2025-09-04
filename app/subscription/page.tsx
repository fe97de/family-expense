import { DashboardHeader } from "@/components/dashboard-header"
import { SubscriptionPlans } from "@/components/subscription-plans"
import { CurrentPlan } from "@/components/current-plan"

export default function SubscriptionPage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <DashboardHeader />

      <main className="container mx-auto px-4 py-6 space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Planes de Suscripción</h1>
          <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            Desbloquea todas las funcionalidades premium de FamilyExpense para un control total de tus finanzas
          </p>
        </div>

        <CurrentPlan />
        <SubscriptionPlans />
      </main>
    </div>
  )
}
