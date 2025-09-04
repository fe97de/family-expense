"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Brain, TrendingUp, AlertTriangle, Lightbulb, Download } from "lucide-react"

export function AIInsights() {
  const insights = [
    {
      type: "warning",
      title: "Gasto Elevado Detectado",
      description: "Tus gastos en entretenimiento han aumentado 45% este mes comparado con el promedio.",
      action: "Revisar gastos de entretenimiento",
      icon: AlertTriangle,
      color: "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200",
    },
    {
      type: "opportunity",
      title: "Oportunidad de Ahorro",
      description: "Podrías ahorrar $120/mes cambiando a un plan de telefonía más económico.",
      action: "Ver alternativas",
      icon: Lightbulb,
      color: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
    },
    {
      type: "trend",
      title: "Patrón Identificado",
      description: "Gastas 30% más los fines de semana. Considera planificar un presupuesto específico.",
      action: "Crear presupuesto de fin de semana",
      icon: TrendingUp,
      color: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
    },
  ]

  const predictions = [
    {
      month: "Julio",
      predicted: 2650,
      confidence: 87,
      factors: ["Vacaciones de verano", "Gastos escolares"],
    },
    {
      month: "Agosto",
      predicted: 2450,
      confidence: 82,
      factors: ["Regreso a rutina", "Menos gastos de entretenimiento"],
    },
  ]

  const handleExportReport = () => {
    console.log("[v0] Exporting AI report...")
    // Here you would generate and download the report
    alert("Generando reporte PDF...")
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Card className="lg:col-span-2">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Brain className="w-5 h-5 text-purple-600" />
            Insights de IA
          </CardTitle>
          <Button variant="outline" size="sm" onClick={handleExportReport}>
            <Download className="w-4 h-4 mr-2" />
            Exportar
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          {insights.map((insight, index) => {
            const IconComponent = insight.icon
            return (
              <div
                key={index}
                className="flex items-start gap-4 p-4 rounded-lg border border-gray-200 dark:border-gray-800"
              >
                <div className="w-10 h-10 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                  <IconComponent className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                </div>
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-2">
                    <h4 className="font-semibold text-gray-900 dark:text-gray-100">{insight.title}</h4>
                    <Badge className={insight.color}>{insight.type}</Badge>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{insight.description}</p>
                  <Button variant="link" size="sm" className="p-0 h-auto text-blue-600">
                    {insight.action} →
                  </Button>
                </div>
              </div>
            )
          })}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Predicciones</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {predictions.map((prediction, index) => (
            <div key={index} className="space-y-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-900">
              <div className="flex items-center justify-between">
                <span className="font-medium text-gray-900 dark:text-gray-100">{prediction.month}</span>
                <Badge variant="secondary">{prediction.confidence}% confianza</Badge>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                  ${prediction.predicted.toLocaleString()}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Gasto estimado</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-medium text-gray-700 dark:text-gray-300">Factores:</p>
                {prediction.factors.map((factor, i) => (
                  <p key={i} className="text-xs text-gray-600 dark:text-gray-400">
                    • {factor}
                  </p>
                ))}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}
