'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { getRecentExpenses } from '@/lib/services/expenses'
import { useAuthSession } from '@/lib/auth/context'
import { useUserFamily } from '@/hooks/use-user-family'
import { Eye, Plus, Receipt, User, MapPin } from 'lucide-react'
import type { ExpenseWithCategory } from '@/lib/types/database'
import { formatCurrency, formatDate } from '@/lib/config/regional'
import { useExpenseCreatedSync } from '@/hooks/use-expense-sync'

interface RecentExpensesProps {
  limit?: number
}

export function RecentExpenses({ limit = 5 }: RecentExpensesProps) {
  const [expenses, setExpenses] = useState<ExpenseWithCategory[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { user } = useAuthSession()
  const { family, loading: familyLoading, error: familyError } = useUserFamily()
  
  // Hook para recargar gastos cuando se crea uno nuevo
  const [refreshTrigger, setRefreshTrigger] = useState(0)
  useExpenseCreatedSync(() => {
    console.log('[RecentExpenses] Refrescando lista por nuevo gasto')
    setRefreshTrigger(prev => prev + 1)
  })

  useEffect(() => {
    const loadExpenses = async () => {
      if (!user || !family || familyLoading) {
        return
      }

      try {
        setLoading(true)
        setError(null)

        // Obtener gastos recientes de la familia
        const { expenses: recentExpenses, error: expensesError } = await getRecentExpenses(family.id, limit)
        
        if (expensesError) {
          console.error('Error loading recent expenses:', expensesError)
          setError('Error al cargar los gastos')
          setExpenses([])
          return
        }

        setExpenses(recentExpenses || [])
      } catch (error) {
        console.error('Unexpected error loading recent expenses:', error)
        setError('Error inesperado al cargar gastos')
        setExpenses([])
      } finally {
        setLoading(false)
      }
    }

    loadExpenses()
  }, [user, family, familyLoading, limit, refreshTrigger])

  // Usamos el formateador regional centralizado
  // const formatCurrency ya está importado desde @/lib/config/regional

  const getCategoryColor = (category: any) => {
    if (!category) return 'bg-gray-500'
    return category.color || '#6b7280'
  }

  if (familyLoading || loading) {
    return (
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <div>
            <CardTitle className="text-xl font-semibold">Gastos Recientes</CardTitle>
            <CardDescription>
              Últimos movimientos de la familia
            </CardDescription>
          </div>
          <Skeleton className="h-9 w-24" />
        </CardHeader>
        <CardContent className="space-y-4">
          {Array.from({ length: limit }).map((_, i) => (
            <div key={i} className="flex items-center justify-between p-3 border rounded-lg">
              <div className="flex items-center space-x-3">
                <Skeleton className="h-10 w-10 rounded-full" />
                <div className="space-y-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-24" />
                </div>
              </div>
              <Skeleton className="h-6 w-16" />
            </div>
          ))}
        </CardContent>
      </Card>
    )
  }

  if (familyError || !family) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-xl font-semibold">Gastos Recientes</CardTitle>
          <CardDescription>
            {familyError || 'Necesitas unirte a una familia para ver los gastos'}
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center py-6">
          <div className="text-muted-foreground mb-4">
            <Receipt className="h-12 w-12 mx-auto mb-2 opacity-50" />
            <p>No tienes acceso a ninguna familia</p>
          </div>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Crear Familia
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <div>
          <CardTitle className="text-xl font-semibold">Gastos Recientes</CardTitle>
          <CardDescription>
            Últimos {limit} movimientos de la familia
          </CardDescription>
        </div>
        <Button variant="outline" size="sm">
          <Eye className="h-4 w-4 mr-2" />
          Ver todos
        </Button>
      </CardHeader>
      <CardContent>
        {expenses.length === 0 ? (
          <div className="text-center py-6">
            <div className="text-muted-foreground mb-4">
              <Receipt className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p>No hay gastos registrados</p>
              <p className="text-sm">Comienza añadiendo tu primer gasto</p>
            </div>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Añadir Gasto
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {expenses.map((expense) => (
              <div
                key={expense.id}
                className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-center space-x-3">
                  {/* Indicador de categoría */}
                  <div 
                    className="h-10 w-10 rounded-full flex items-center justify-center text-white text-xs font-medium"
                    style={{ backgroundColor: getCategoryColor(expense.expense_categories) }}
                  >
                    {expense.expense_categories?.icon ? (
                      <span className="text-lg">
                        {/* Aquí podrías mapear íconos reales */}
                        💰
                      </span>
                    ) : (
                      expense.title.charAt(0).toUpperCase()
                    )}
                  </div>
                  
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <p className="text-sm font-medium leading-none">
                        {expense.title}
                      </p>
                      {expense.expense_categories && (
                        <Badge variant="secondary" className="text-xs">
                          {expense.expense_categories.name}
                        </Badge>
                      )}
                    </div>
                    
                    <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                      <User className="h-3 w-3" />
                      <span>{expense.profiles?.full_name || expense.profiles?.email}</span>
                      
                      <span>•</span>
                      <span>{formatDate(expense.expense_date)}</span>
                      
                      {expense.location && (
                        <>
                          <span>•</span>
                          <MapPin className="h-3 w-3" />
                          <span>{expense.location}</span>
                        </>
                      )}
                    </div>
                    
                    {expense.description && (
                      <p className="text-xs text-muted-foreground">
                        {expense.description}
                      </p>
                    )}
                  </div>
                </div>
                
                <div className="text-right">
                  <p className="text-sm font-medium">
                    {formatCurrency(expense.amount)}
                  </p>
                  {expense.tags && expense.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-1">
                      {expense.tags.slice(0, 2).map((tag, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                      {expense.tags.length > 2 && (
                        <Badge variant="outline" className="text-xs">
                          +{expense.tags.length - 2}
                        </Badge>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

