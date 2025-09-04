"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"

export function ExpenseOverview() {
  // Mock data - replace with real data from database later
  const monthlyBudget = 2500
  const currentSpent = 1850
  const percentageSpent = (currentSpent / monthlyBudget) * 100

  const categories = [
    { name: "Alimentación", spent: 650, budget: 800, color: "bg-emerald-500" },
    { name: "Transporte", spent: 320, budget: 400, color: "bg-blue-500" },
    { name: "Servicios", spent: 480, budget: 500, color: "bg-purple-500" },
    { name: "Entretenimiento", spent: 200, budget: 300, color: "bg-orange-500" },
    { name: "Otros", spent: 200, budget: 500, color: "bg-gray-500" },
  ]

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {/* Monthly Overview */}
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <div className="w-8 h-8 bg-emerald-100 dark:bg-emerald-900 rounded-lg flex items-center justify-center">
              <svg
                className="w-4 h-4 text-emerald-600 dark:text-emerald-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                />
              </svg>
            </div>
            Resumen del Mes
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">${currentSpent.toLocaleString()}</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                de ${monthlyBudget.toLocaleString()} presupuestado
              </p>
            </div>
            <div className="text-right">
              <p className="text-lg font-semibold text-emerald-600 dark:text-emerald-400">
                ${(monthlyBudget - currentSpent).toLocaleString()}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">restante</p>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Progreso del mes</span>
              <span>{percentageSpent.toFixed(1)}%</span>
            </div>
            <Progress value={percentageSpent} className="h-2" />
          </div>
        </CardContent>
      </Card>

      {/* Quick Stats */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Estadísticas</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">Gastos hoy</span>
              <span className="font-semibold">$125</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">Esta semana</span>
              <span className="font-semibold">$420</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">Promedio diario</span>
              <span className="font-semibold">$62</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Categories Breakdown */}
      <Card className="lg:col-span-3">
        <CardHeader>
          <CardTitle>Gastos por Categoría</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
            {categories.map((category) => {
              const percentage = (category.spent / category.budget) * 100
              return (
                <div key={category.name} className="space-y-2">
                  <div className="flex items-center gap-2">
                    <div className={`w-3 h-3 rounded-full ${category.color}`} />
                    <span className="text-sm font-medium">{category.name}</span>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span>${category.spent}</span>
                      <span className="text-gray-500">/${category.budget}</span>
                    </div>
                    <Progress value={percentage} className="h-1.5" />
                  </div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
