"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Tooltip,
  Legend,
} from "recharts"

export function ExpenseCharts() {
  const monthlyData = [
    { month: "Ene", gastos: 2400, presupuesto: 2500 },
    { month: "Feb", gastos: 2100, presupuesto: 2500 },
    { month: "Mar", gastos: 2800, presupuesto: 2500 },
    { month: "Abr", gastos: 2300, presupuesto: 2500 },
    { month: "May", gastos: 2600, presupuesto: 2500 },
    { month: "Jun", gastos: 2847, presupuesto: 2500 },
  ]

  const categoryData = [
    { name: "Alimentación", value: 1280, color: "#10b981" },
    { name: "Transporte", value: 640, color: "#3b82f6" },
    { name: "Servicios", value: 480, color: "#8b5cf6" },
    { name: "Entretenimiento", value: 320, color: "#f59e0b" },
    { name: "Otros", value: 127, color: "#6b7280" },
  ]

  const trendData = [
    { day: "1", amount: 45 },
    { day: "2", amount: 78 },
    { day: "3", amount: 120 },
    { day: "4", amount: 89 },
    { day: "5", amount: 156 },
    { day: "6", amount: 67 },
    { day: "7", amount: 134 },
    { day: "8", amount: 98 },
    { day: "9", amount: 187 },
    { day: "10", amount: 76 },
    { day: "11", amount: 145 },
    { day: "12", amount: 203 },
    { day: "13", amount: 89 },
    { day: "14", amount: 167 },
  ]

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Análisis de Gastos</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="monthly" className="space-y-4">
            <TabsList>
              <TabsTrigger value="monthly">Mensual</TabsTrigger>
              <TabsTrigger value="categories">Categorías</TabsTrigger>
              <TabsTrigger value="trends">Tendencias</TabsTrigger>
            </TabsList>

            <TabsContent value="monthly" className="space-y-4">
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="gastos" fill="#10b981" name="Gastos" />
                    <Bar dataKey="presupuesto" fill="#e5e7eb" name="Presupuesto" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </TabsContent>

            <TabsContent value="categories" className="space-y-4">
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {categoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </TabsContent>

            <TabsContent value="trends" className="space-y-4">
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trendData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="day" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="amount" stroke="#3b82f6" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}
