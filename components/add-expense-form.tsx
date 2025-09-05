'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { ArrowLeft, Save, Loader2, DollarSign, Calendar, Tag, Store, FileText } from 'lucide-react'
import { toast } from 'sonner'

import { createExpense } from '@/lib/services/expenses'
import { useAuthSession } from '@/lib/auth/context'
import { useUserFamily } from '@/hooks/use-user-family'
import { CURRENCY, CURRENCY_SYMBOL, formatCurrency } from '@/lib/config/regional'

export function AddExpenseForm() {
  const [formData, setFormData] = useState({
    amount: '',
    description: '',
    category: '',
    date: new Date().toISOString().split('T')[0],
    merchant: '',
    notes: ''
  })
  const [isSaving, setIsSaving] = useState(false)
  const router = useRouter()
  const { user } = useAuthSession()
  const { family, loading: familyLoading, error: familyError } = useUserFamily()

  const categories = [
    { value: 'alimentacion', label: 'Alimentación' },
    { value: 'transporte', label: 'Transporte' },
    { value: 'servicios', label: 'Servicios' },
    { value: 'entretenimiento', label: 'Entretenimiento' },
    { value: 'salud', label: 'Salud' },
    { value: 'educacion', label: 'Educación' },
    { value: 'ropa', label: 'Ropa' },
    { value: 'hogar', label: 'Hogar' },
    { value: 'otros', label: 'Otros' },
  ]

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!user) {
      toast.error('Debes estar autenticado para agregar gastos')
      return
    }

    if (!family) {
      toast.error('Necesitas pertenecer a una familia para agregar gastos')
      return
    }

    // Validaciones básicas
    if (!formData.amount || !formData.description || !formData.category) {
      toast.error('Por favor completa todos los campos obligatorios')
      return
    }

    const amount = parseFloat(formData.amount)
    if (isNaN(amount) || amount <= 0) {
      toast.error('El monto debe ser un número válido mayor a 0')
      return
    }

    setIsSaving(true)

    try {
      const expenseData = {
        family_id: family.id,
        user_id: user.id,
        title: formData.description,
        description: formData.notes || null,
        amount,
        currency: CURRENCY, // UYU para Uruguay (MVP)
        expense_date: formData.date,
        location: formData.merchant || null,
        category: formData.category || 'otros',
      }

      await createExpense(expenseData)
      
      toast.success('¡Gasto agregado exitosamente!')
      router.push('/dashboard')
      
    } catch (error) {
      console.error('Error saving expense:', error)
      toast.error('Error al guardar el gasto. Inténtalo de nuevo.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleCancel = () => {
    router.push('/dashboard')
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

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-emerald-600" />
            <span>Nuevo Gasto</span>
          </div>
          <Button variant="outline" size="sm" onClick={handleCancel}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Volver
          </Button>
        </CardTitle>
        <CardDescription>
          Completa los detalles del gasto que deseas registrar
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Campos principales */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="amount" className="flex items-center gap-1">
                <DollarSign className="w-4 h-4" />
                <span>Monto ({CURRENCY_SYMBOL}) *</span>
              </Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                placeholder="0,00"
                value={formData.amount}
                onChange={(e) => handleInputChange('amount', e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="date" className="flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                <span>Fecha *</span>
              </Label>
              <Input
                id="date"
                type="date"
                value={formData.date}
                onChange={(e) => handleInputChange('date', e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="category" className="flex items-center gap-1">
                <Tag className="w-4 h-4" />
                <span>Categoría *</span>
              </Label>
              <Select
                value={formData.category}
                onValueChange={(value) => handleInputChange('category', value)}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar categoría" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category.value} value={category.value}>
                      {category.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="merchant" className="flex items-center gap-1">
                <Store className="w-4 h-4" />
                <span>Comercio</span>
              </Label>
              <Input
                id="merchant"
                placeholder="Nombre del comercio (opcional)"
                value={formData.merchant}
                onChange={(e) => handleInputChange('merchant', e.target.value)}
              />
            </div>
          </div>

          {/* Descripción */}
          <div className="space-y-2">
            <Label htmlFor="description" className="flex items-center gap-1">
              <FileText className="w-4 h-4" />
              <span>Descripción *</span>
            </Label>
            <Input
              id="description"
              placeholder="Breve descripción del gasto"
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              required
            />
          </div>

          {/* Notas adicionales */}
          <div className="space-y-2">
            <Label htmlFor="notes">Notas adicionales</Label>
            <Textarea
              id="notes"
              placeholder="Información adicional sobre el gasto (opcional)"
              value={formData.notes}
              onChange={(e) => handleInputChange('notes', e.target.value)}
              className="min-h-[80px]"
            />
          </div>

          {/* Botones de acción */}
          <div className="flex gap-3 pt-4">
            <Button 
              type="submit" 
              disabled={isSaving}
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
            
            <Button 
              type="button" 
              variant="outline" 
              onClick={handleCancel}
              disabled={isSaving}
            >
              Cancelar
            </Button>
          </div>

          {/* Información adicional */}
          <div className="text-sm text-muted-foreground pt-2">
            <p>* Campos obligatorios</p>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
