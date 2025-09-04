"use client"

import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar, Filter } from "lucide-react"

export function ReportFilters() {
  return (
    <div className="flex items-center gap-3">
      <Select defaultValue="last-30">
        <SelectTrigger className="w-40">
          <Calendar className="w-4 h-4 mr-2" />
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="last-7">Últimos 7 días</SelectItem>
          <SelectItem value="last-30">Últimos 30 días</SelectItem>
          <SelectItem value="last-90">Últimos 3 meses</SelectItem>
          <SelectItem value="last-365">Último año</SelectItem>
          <SelectItem value="custom">Personalizado</SelectItem>
        </SelectContent>
      </Select>

      <Select defaultValue="all">
        <SelectTrigger className="w-40">
          <Filter className="w-4 h-4 mr-2" />
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todas las categorías</SelectItem>
          <SelectItem value="food">Alimentación</SelectItem>
          <SelectItem value="transport">Transporte</SelectItem>
          <SelectItem value="utilities">Servicios</SelectItem>
          <SelectItem value="entertainment">Entretenimiento</SelectItem>
          <SelectItem value="other">Otros</SelectItem>
        </SelectContent>
      </Select>

      <Button variant="outline" size="sm">
        Aplicar Filtros
      </Button>
    </div>
  )
}
