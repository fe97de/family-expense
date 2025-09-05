"use client"

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"
import { getExpenseStats } from '@/lib/services/expenses'
import { useAuthSession } from '@/lib/auth/context'
import { useUserFamily } from '@/hooks/use-user-family'
import { useExpenseCreatedSync } from '@/hooks/use-expense-sync'

export function ExpenseOverview() {
  const [stats, setStats] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { user } = useAuthSession()
  const { family, loading: familyLoading, error: familyError } = useUserFamily()
  
  // Hook para recargar stats cuando se crea un gasto
  const [refreshTrigger, setRefreshTrigger] = useState(0)
  useExpenseCreatedSync(() => {
    console.log('[ExpenseOverview] Refrescando stats por nuevo gasto')
    setRefreshTrigger(prev => prev + 1)
  })

  useEffect(() => {
    const loadStats = async () => {
      if (!user || !family || familyLoading) {
        return
      }

      try {
        setLoading(true)
        setError(null)

        // Obtener estadísticas del mes actual
        const currentDate = new Date()
        const startDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).toISOString().split('T')[0]
        const endDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).toISOString().split('T')[0]

        const { stats: expenseStats, error: statsError } = await getExpenseStats(family.id, {
          startDate,
          endDate
        })

        if (statsError) {
          console.error('Error loading expense stats:', statsError)
          setError('Error al cargar estadísticas')
          return
        }

        setStats(expenseStats)
      } catch (error) {
        console.error('Unexpected error loading stats:', error)
        setError('Error inesperado')
      } finally {
        setLoading(false)
      }
    }

    loadStats()
  }, [user, family, familyLoading, refreshTrigger])

  if (familyLoading || loading) {
    return (
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <Skeleton className="h-6 w-48" />
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <Skeleton className="h-8 w-32 mb-2" />
                <Skeleton className="h-4 w-48" />
              </div>
              <div className="text-right">
                <Skeleton className="h-6 w-20 mb-1" />
                <Skeleton className="h-4 w-16" />
              </div>
            </div>
            <Skeleton className="h-2 w-full" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <Skeleton className="h-5 w-24" />
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex justify-between">
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-4 w-12" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (familyError || error || !family) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center text-muted-foreground">
            <p>{familyError || error || 'No se pudo cargar la información'}</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  const monthlyBudget = 2500 // TODO: Obtener de presupuestos reales
  const currentSpent = stats?.total || 0
  const percentageSpent = monthlyBudget > 0 ? (currentSpent / monthlyBudget) * 100 : 0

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
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                ${currentSpent.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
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
              <span className="text-sm text-gray-600 dark:text-gray-400">Total gastos</span>
              <span className="font-semibold">{stats?.count || 0}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">Promedio</span>
              <span className="font-semibold">
                ${(stats?.average || 0).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">Familia</span>
              <span className="font-semibold text-emerald-600">{family?.name || 'Mi Familia'}</span>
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
          {stats?.byCategory && Object.keys(stats.byCategory).length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
              {Object.entries(stats.byCategory).map(([categoryId, amount]: [string, any]) => (
                <div key={categoryId} className="space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-emerald-500" />
                    <span className="text-sm font-medium capitalize">{categoryId.replace('-', ' ')}</span>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span>${(amount || 0).toLocaleString('es-ES', { minimumFractionDigits: 2 })}</span>
                    </div>
                    <Progress value={((amount || 0) / (stats.total || 1)) * 100} className="h-1.5" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-6 text-muted-foreground">
              <p>No hay gastos registrados en este mes</p>
              <p className="text-sm">Comienza agregando tu primer gasto</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
