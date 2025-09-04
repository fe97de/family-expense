"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Check, Crown, Users, Zap } from "lucide-react"

interface Plan {
  id: string
  name: string
  price: number
  period: string
  description: string
  features: string[]
  popular?: boolean
  icon: React.ReactNode
  color: string
}

export function SubscriptionPlans() {
  const [isProcessing, setIsProcessing] = useState<string | null>(null)

  const plans: Plan[] = [
    {
      id: "free",
      name: "Gratuito",
      price: 0,
      period: "siempre",
      description: "Perfecto para comenzar a controlar tus gastos",
      icon: <Zap className="w-6 h-6" />,
      color: "text-gray-600",
      features: [
        "10 escaneos AI por mes",
        "Dashboard básico",
        "Categorización manual",
        "Exportar datos básicos",
        "Soporte por email",
      ],
    },
    {
      id: "premium",
      name: "Premium",
      price: 9.99,
      period: "mes",
      description: "Para usuarios que quieren el control total",
      icon: <Crown className="w-6 h-6" />,
      color: "text-emerald-600",
      popular: true,
      features: [
        "Escaneos AI ilimitados",
        "Reportes avanzados con IA",
        "Categorización automática",
        "Alertas de presupuesto",
        "Exportar a Excel/PDF",
        "Análisis predictivo",
        "Soporte prioritario",
      ],
    },
    {
      id: "family",
      name: "Familiar",
      price: 19.99,
      period: "mes",
      description: "Ideal para familias que comparten gastos",
      icon: <Users className="w-6 h-6" />,
      color: "text-purple-600",
      features: [
        "Todo lo de Premium",
        "Hasta 6 usuarios",
        "Gastos compartidos",
        "Presupuestos familiares",
        "Dashboard colaborativo",
        "Notificaciones familiares",
        "Gestión de permisos",
        "Soporte telefónico",
      ],
    },
  ]

  const handleSubscribe = async (planId: string) => {
    setIsProcessing(planId)

    // Simulate payment processing
    setTimeout(() => {
      console.log("[v0] Processing subscription for plan:", planId)

      if (planId === "free") {
        alert("Ya tienes el plan gratuito activo")
      } else {
        // Here you would integrate with Stripe or another payment processor
        alert(`Redirigiendo a pago para plan ${planId}...`)
      }

      setIsProcessing(null)
    }, 2000)
  }

  return (
    <div className="grid gap-6 md:grid-cols-3">
      {plans.map((plan) => (
        <Card
          key={plan.id}
          className={`relative ${plan.popular ? "border-2 border-emerald-500 shadow-lg scale-105" : "border border-gray-200 dark:border-gray-800"}`}
        >
          {plan.popular && (
            <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
              <Badge className="bg-emerald-500 text-white px-3 py-1">Más Popular</Badge>
            </div>
          )}

          <CardHeader className="text-center space-y-4">
            <div
              className={`w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900 flex items-center justify-center ${plan.color}`}
            >
              {plan.icon}
            </div>

            <div>
              <CardTitle className="text-xl mb-2">{plan.name}</CardTitle>
              <div className="space-y-1">
                <div className="flex items-baseline justify-center gap-1">
                  <span className="text-3xl font-bold">${plan.price}</span>
                  <span className="text-gray-600 dark:text-gray-400">/{plan.period}</span>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400">{plan.description}</p>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-6">
            <ul className="space-y-3">
              {plan.features.map((feature, index) => (
                <li key={index} className="flex items-start gap-3">
                  <Check className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                  <span className="text-sm text-gray-700 dark:text-gray-300">{feature}</span>
                </li>
              ))}
            </ul>

            <Button
              onClick={() => handleSubscribe(plan.id)}
              disabled={isProcessing === plan.id}
              className={`w-full ${
                plan.popular
                  ? "bg-emerald-600 hover:bg-emerald-700"
                  : "bg-gray-900 hover:bg-gray-800 dark:bg-gray-100 dark:text-gray-900 dark:hover:bg-gray-200"
              }`}
            >
              {isProcessing === plan.id ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Procesando...
                </div>
              ) : plan.id === "free" ? (
                "Plan Actual"
              ) : (
                `Suscribirse a ${plan.name}`
              )}
            </Button>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
