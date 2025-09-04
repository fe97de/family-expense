"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { TrendingUp, TrendingDown, DollarSign, Calendar } from "lucide-react"

export function ReportsOverview() {
  const stats = [
    {
      title: "Gasto Total",
      value: "$2,847.50",
      change: "+12.5%",
      trend: "up",
      icon: DollarSign,
      description: "vs mes anterior",
    },
    {
      title: "Promedio Diario",
      value: "$94.92",
      change: "-5.2%",
      trend: "down",
      icon: Calendar,
      description: "últimos 30 días",
    },
    {
      title: "Categoría Principal",
      value: "Alimentación",
      change: "45.2%",
      trend: "neutral",
      icon: TrendingUp,
      description: "del presupuesto",
    },
    {
      title: "Ahorro Potencial",
      value: "$324.80",
      change: "Identificado",
      trend: "up",
      icon: TrendingDown,
      description: "por IA",
    },
  ]

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => {
        const IconComponent = stat.icon
        return (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">{stat.title}</CardTitle>
              <IconComponent className="w-4 h-4 text-gray-600 dark:text-gray-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-1">{stat.value}</div>
              <div className="flex items-center gap-2">
                <Badge
                  variant="secondary"
                  className={
                    stat.trend === "up"
                      ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                      : stat.trend === "down"
                        ? "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
                        : "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200"
                  }
                >
                  {stat.change}
                </Badge>
                <span className="text-xs text-gray-600 dark:text-gray-400">{stat.description}</span>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
