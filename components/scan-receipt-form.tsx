"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { ArrowLeft, CheckCircle, Loader2, Save } from "lucide-react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

import { AIReceiptScanner } from "./ai-receipt-scanner"
import { createExpense } from "@/lib/services/expenses"
import { useAuthSession } from '@/lib/auth/context'
import { useUserFamily } from '@/hooks/use-user-family'

interface ExtractedData {
  amount: number | null
  currency: string
  date: string | null
  merchant: string | null
  category: string | null
  items: any[]
  confidence: {
    overall: number
    amount: number
    date: number
    merchant: number
    category: number
  }
  isReliable: boolean
  formatted: {
    summary: string
    details: string[]
    warnings: string[]
  }
  metadata: {
    processingTime: number
    imageSize: number
    model: string
  }
}

export function ScanReceiptForm() {
  const [step, setStep] = useState<"scan" | "review">("scan")
  const [extractedData, setExtractedData] = useState<ExtractedData | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const router = useRouter()
  const { user } = useAuthSession()
  const { family, loading: familyLoading, error: familyError } = useUserFamily()

  const categories = [
    "alimentacion",
    "transporte",
    "servicios",
    "entretenimiento",
    "salud",
    "educacion",
    "ropa",
    "hogar",
    "otros",
  ]

  // Manejar datos extraídos del AI Scanner
  const handleDataExtracted = (data: ExtractedData) => {
    setExtractedData(data)
    setStep("review")
  }

  // Volver al escáner
  const handleBackToScan = () => {
    setStep("scan")
    setExtractedData(null)
  }

  const handleSaveExpense = async () => {
    if (!extractedData || !user || !family) {
      toast.error('Faltan datos necesarios para guardar el gasto')
      return
    }

    setIsSaving(true)
    
    try {
      // Preparar datos para la base de datos
      const expenseData = {
        family_id: family.id,
        user_id: user.id,
        title: `Gasto en ${extractedData.merchant || 'Comercio desconocido'}`,
        description: extractedData.items.length > 0 ? `Artículos: ${extractedData.items.map(item => typeof item === 'string' ? item : item.name || item.description).join(', ')}` : null,
        amount: extractedData.amount || 0,
        currency: extractedData.currency || 'USD',
        expense_date: extractedData.date ? new Date(extractedData.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
        location: extractedData.merchant,
        category: extractedData.category || 'otros',
      }

      await createExpense(expenseData)
      
      toast.success('¡Gasto guardado exitosamente!')
      
      // Pequeño retraso para asegurar la sincronización
      setTimeout(() => {
        router.push('/dashboard')
      }, 500)
      
    } catch (error) {
      console.error('Error saving expense:', error)
      toast.error('Error al guardar el gasto. Inténtalo de nuevo.')
    } finally {
      setIsSaving(false)
    }
  }

  const resetForm = () => {
    setStep("scan")
    setExtractedData(null)
  }

  // Mostrar loading mientras se obtiene la familia
  if (familyLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <Loader2 className="w-6 h-6 animate-spin mr-2" />
          <span>Cargando información...</span>
        </CardContent>
      </Card>
    )
  }

  // Mostrar error si no hay familia
  if (familyError || !family) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center space-y-4">
            <div className="text-red-600">
              {familyError || 'No se pudo obtener información de la familia'}
            </div>
            <Button onClick={() => router.push('/dashboard')}>Volver al Dashboard</Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  // Renderizar paso de revisión
  if (step === "review" && extractedData) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-emerald-600" />
              <span>Revisar y Confirmar Gasto</span>
            </div>
            <Button variant="outline" size="sm" onClick={handleBackToScan}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Volver
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Resumen de confianza */}
          {!extractedData.isReliable && (
            <div className="p-3 bg-yellow-50 dark:bg-yellow-950 border border-yellow-200 dark:border-yellow-800 rounded-lg">
              <p className="text-sm text-yellow-800 dark:text-yellow-200">
                ⚠️ La confianza en los datos extraídos es baja. Por favor, revisa y corrige los campos necesarios.
              </p>
            </div>
          )}

          {/* Formulario editable */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="merchant">Comercio</Label>
              <Input
                id="merchant"
                value={extractedData.merchant || ''}
                onChange={(e) => setExtractedData({ ...extractedData, merchant: e.target.value })}
                placeholder="Nombre del comercio"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="amount">Monto ({extractedData.currency})</Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                value={extractedData.amount || ''}
                onChange={(e) => setExtractedData({ ...extractedData, amount: parseFloat(e.target.value) || null })}
                placeholder="0.00"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="date">Fecha</Label>
              <Input
                id="date"
                type="date"
                value={extractedData.date ? new Date(extractedData.date).toISOString().split('T')[0] : ''}
                onChange={(e) => setExtractedData({ ...extractedData, date: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="category">Categoría</Label>
              <Select
                value={extractedData.category || ''}
                onValueChange={(value) => setExtractedData({ ...extractedData, category: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar categoría" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category.charAt(0).toUpperCase() + category.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Artículos */}
          {extractedData.items.length > 0 && (
            <div className="space-y-2">
              <Label htmlFor="items">Artículos detectados</Label>
              <Textarea
                id="items"
                placeholder="Lista de artículos..."
                value={extractedData.items.map(item => typeof item === 'string' ? item : item.name || item.description).join(', ')}
                onChange={(e) => {
                  const itemStrings = e.target.value.split(',').map(s => s.trim()).filter(s => s)
                  setExtractedData({ ...extractedData, items: itemStrings })
                }}
                className="min-h-[100px]"
              />
            </div>
          )}

          {/* Metadatos */}
          <div className="text-xs text-muted-foreground space-y-1">
            <p>Confianza general: {(extractedData.confidence.overall * 100).toFixed(0)}%</p>
            <p>Procesado en {extractedData.metadata.processingTime}ms usando {extractedData.metadata.model}</p>
          </div>

          {/* Botones de acción */}
          <div className="flex gap-3">
            <Button 
              onClick={handleSaveExpense} 
              disabled={isSaving || !extractedData.amount}
              className="flex-1 bg-emerald-600 hover:bg-emerald-700"
            >
              {isSaving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Guardando...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Guardar Gasto
                </>
              )}
            </Button>
            
            <Button variant="outline" onClick={resetForm}>
              Nueva Factura
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  // Renderizar escáner AI
  return (
    <AIReceiptScanner
      onDataExtracted={handleDataExtracted}
      onCancel={() => router.push('/dashboard')}
    />
  )
}
