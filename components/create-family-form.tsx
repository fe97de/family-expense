'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Loader2, Users, ArrowRight } from 'lucide-react'
import { toast } from 'sonner'
import { createClient } from '@/lib/supabase/client'
import { useAuthSession } from '@/lib/auth/context'

export function CreateFamilyForm() {
  const [familyName, setFamilyName] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const { user } = useAuthSession()
  const router = useRouter()
  const supabase = createClient()

  const handleCreateFamily = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!user) {
      toast.error('Debes estar autenticado')
      return
    }

    if (!familyName.trim()) {
      toast.error('El nombre de la familia es obligatorio')
      return
    }

    setLoading(true)

    try {
      // Usar la función de Supabase para crear familia con admin
      const { data, error } = await supabase.rpc('create_family_with_admin', {
        family_name: familyName.trim(),
        family_description: description.trim() || null
      })

      if (error) {
        console.error('Error creating family:', error)
        toast.error('Error al crear la familia: ' + error.message)
        return
      }

      toast.success('¡Familia creada exitosamente!')
      
      // Redirigir al dashboard
      router.push('/dashboard')
      
    } catch (error) {
      console.error('Unexpected error:', error)
      toast.error('Error inesperado al crear la familia')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-900 rounded-full flex items-center justify-center">
              <Users className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />
            </div>
          </div>
          <CardTitle className="text-2xl">Crear tu Familia</CardTitle>
          <CardDescription>
            Para comenzar a usar la aplicación, necesitas crear una familia o unirte a una existente.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleCreateFamily} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="familyName">Nombre de la Familia *</Label>
              <Input
                id="familyName"
                placeholder="ej. Familia García"
                value={familyName}
                onChange={(e) => setFamilyName(e.target.value)}
                disabled={loading}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Descripción (opcional)</Label>
              <Textarea
                id="description"
                placeholder="Breve descripción de tu familia..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                disabled={loading}
                className="min-h-[80px]"
              />
            </div>

            <Button 
              type="submit" 
              className="w-full bg-emerald-600 hover:bg-emerald-700"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creando Familia...
                </>
              ) : (
                <>
                  Crear Familia
                  <ArrowRight className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
          </form>

          <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
            <p className="text-sm text-center text-muted-foreground mb-3">
              ¿Ya tienes un código de invitación?
            </p>
            <Button 
              variant="outline" 
              className="w-full"
              onClick={() => {
                // TODO: Implementar modal para unirse con código
                toast.info('Funcionalidad de código de invitación próximamente')
              }}
            >
              Unirse con Código
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
