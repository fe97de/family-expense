'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { DashboardHeader } from "@/components/dashboard-header"
import { ExpenseOverview } from "@/components/expense-overview"
import { QuickActions } from "@/components/quick-actions"
import { RecentExpenses } from "@/components/recent-expenses"
import { useUserFamily } from "@/hooks/use-user-family"
import { Skeleton } from '@/components/ui/skeleton'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Users, Plus } from 'lucide-react'

export function DashboardWrapper() {
  const { family, loading: familyLoading, error: familyError } = useUserFamily()
  const router = useRouter()

  // Si hay error (no tiene familia), redirigir a crear familia
  useEffect(() => {
    if (!familyLoading && familyError) {
      router.push('/create-family')
    }
  }, [familyLoading, familyError, router])

  // Mostrar loading mientras verifica la familia
  if (familyLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
        <DashboardHeader />
        <main className="container mx-auto px-4 py-6 space-y-6">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardContent className="p-6">
                <Skeleton className="h-6 w-48 mb-4" />
                <Skeleton className="h-32 w-full" />
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <Skeleton className="h-6 w-32 mb-4" />
                <Skeleton className="h-20 w-full" />
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    )
  }

  // Si no tiene familia, mostrar mensaje de crear familia (aunque debería redirigir)
  if (familyError || !family) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
        <DashboardHeader />
        <main className="container mx-auto px-4 py-6">
          <div className="max-w-md mx-auto mt-20">
            <Card>
              <CardContent className="p-6 text-center space-y-4">
                <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-900 rounded-full flex items-center justify-center mx-auto">
                  <Users className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold">Necesitas una familia</h3>
                  <p className="text-muted-foreground">
                    Para usar la aplicación, primero debes crear una familia
                  </p>
                </div>
                <Button 
                  onClick={() => router.push('/create-family')}
                  className="bg-emerald-600 hover:bg-emerald-700"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Crear Familia
                </Button>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    )
  }

  // Si todo está bien, mostrar el dashboard normal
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
