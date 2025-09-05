"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Plus, Camera, Upload, PieChart } from "lucide-react"
import { useRouter } from "next/navigation"

export function QuickActions() {
  const router = useRouter()

  const actions = [
    {
      icon: Plus,
      label: "Agregar Gasto",
      description: "Registra un nuevo gasto manualmente",
      color: "bg-emerald-500 hover:bg-emerald-600",
      onClick: () => {
        console.log('Navegando a /add-expense')
        router.push("/add-expense")
      },
    },
    {
      icon: Camera,
      label: "Escaneo Inteligente",
      description: "Extrae datos automáticamente con AI",
      color: "bg-blue-500 hover:bg-blue-600",
      onClick: () => {
        console.log('Navegando a /scan')
        router.push("/scan")
      },
    },
    {
      icon: Upload,
      label: "Importar Datos",
      description: "Sube archivos CSV o conecta bancos",
      color: "bg-purple-500 hover:bg-purple-600",
      onClick: () => {
        // TODO: Implementar importación de datos
        alert('Funcionalidad de importación próximamente')
      },
    },
    {
      icon: PieChart,
      label: "Ver Reportes",
      description: "Análisis detallado de gastos",
      color: "bg-orange-500 hover:bg-orange-600",
      onClick: () => {
        console.log('Navegando a /reports')
        router.push("/reports")
      },
    },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center">
            <svg
              className="w-4 h-4 text-blue-600 dark:text-blue-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          Acciones Rápidas
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {actions.map((action) => {
            const IconComponent = action.icon
            return (
              <Button
                key={action.label}
                variant="outline"
                className="h-auto p-4 flex flex-col items-center gap-3 hover:shadow-md transition-shadow bg-transparent"
                onClick={action.onClick}
              >
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${action.color}`}>
                  <IconComponent className="w-6 h-6 text-white" />
                </div>
                <div className="text-center">
                  <p className="font-semibold text-sm">{action.label}</p>
                  <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">{action.description}</p>
                </div>
              </Button>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
