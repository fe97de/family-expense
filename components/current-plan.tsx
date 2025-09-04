"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Crown, Calendar, Zap } from "lucide-react"

interface UserSubscription {
  plan: "free" | "premium" | "family"
  status: "active" | "cancelled" | "expired"
  expiresAt?: string
  scansUsed: number
  scansLimit: number
}

export function CurrentPlan() {
  const [subscription, setSubscription] = useState<UserSubscription>({
    plan: "free",
    status: "active",
    scansUsed: 8,
    scansLimit: 10,
  })

  const planNames = {
    free: "Plan Gratuito",
    premium: "Plan Premium",
    family: "Plan Familiar",
  }

  const planColors = {
    free: "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200",
    premium: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200",
    family: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
  }

  const usagePercentage = (subscription.scansUsed / subscription.scansLimit) * 100

  return (
    <Card className="border-2 border-emerald-200 dark:border-emerald-800">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Crown className="w-5 h-5 text-emerald-600" />
            Tu Plan Actual
          </div>
          <Badge className={planColors[subscription.plan]}>{planNames[subscription.plan]}</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-blue-600" />
              <span className="text-sm font-medium">Escaneos AI</span>
            </div>
            <div className="space-y-1">
              <div className="flex justify-between text-sm">
                <span>{subscription.scansUsed} usados</span>
                <span>{subscription.scansLimit} límite</span>
              </div>
              <Progress value={usagePercentage} className="h-2" />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-purple-600" />
              <span className="text-sm font-medium">Estado</span>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {subscription.plan === "free" ? "Plan gratuito activo" : "Renovación automática"}
            </p>
          </div>

          <div className="space-y-2">
            <span className="text-sm font-medium">Funciones Disponibles</span>
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs">
                <div className="w-2 h-2 bg-green-500 rounded-full" />
                <span>Dashboard básico</span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <div
                  className={`w-2 h-2 rounded-full ${subscription.plan !== "free" ? "bg-green-500" : "bg-gray-300"}`}
                />
                <span>Reportes avanzados</span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <div
                  className={`w-2 h-2 rounded-full ${subscription.plan === "family" ? "bg-green-500" : "bg-gray-300"}`}
                />
                <span>Múltiples usuarios</span>
              </div>
            </div>
          </div>
        </div>

        {subscription.plan === "free" && (
          <div className="bg-gradient-to-r from-emerald-50 to-blue-50 dark:from-emerald-950 dark:to-blue-950 p-4 rounded-lg">
            <p className="text-sm text-center text-emerald-700 dark:text-emerald-300">
              Actualiza a Premium para escaneos ilimitados y reportes avanzados
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
