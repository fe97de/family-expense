'use client'

import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { createClient } from '@/lib/supabase/client'
import { CheckCircle, XCircle, Key, Loader2, Eye, EyeOff } from 'lucide-react'
import { toast } from 'sonner'

const resetPasswordSchema = z.object({
  password: z.string()
    .min(6, 'La contraseña debe tener al menos 6 caracteres')
    .max(128, 'La contraseña es demasiado larga'),
  confirmPassword: z.string()
}).refine((data) => data.password === data.confirmPassword, {
  message: "Las contraseñas no coinciden",
  path: ["confirmPassword"]
})

type ResetPasswordForm = z.infer<typeof resetPasswordSchema>

type ResetState = 'loading' | 'form' | 'success' | 'error'

export function ResetPasswordContent() {
  const [state, setState] = useState<ResetState>('loading')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const router = useRouter()
  const searchParams = useSearchParams()
  const supabase = createClient()

  const accessToken = searchParams.get('access_token')
  const refreshToken = searchParams.get('refresh_token')
  const type = searchParams.get('type')

  const form = useForm<ResetPasswordForm>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      password: '',
      confirmPassword: ''
    }
  })

  useEffect(() => {
    const validateResetToken = async () => {
      if (!accessToken || !refreshToken || type !== 'recovery') {
        setState('error')
        toast.error('Enlace de recuperación inválido o expirado')
        return
      }

      try {
        // Establecer la sesión con los tokens de recuperación
        const { error } = await supabase.auth.setSession({
          access_token: accessToken,
          refresh_token: refreshToken
        })

        if (error) {
          console.error('Error setting session:', error)
          setState('error')
          toast.error('El enlace de recuperación ha expirado o es inválido')
          return
        }

        setState('form')
      } catch (error) {
        console.error('Unexpected error validating reset token:', error)
        setState('error')
        toast.error('Error inesperado al validar el enlace')
      }
    }

    validateResetToken()
  }, [accessToken, refreshToken, type, supabase.auth])

  const onSubmit = async (data: ResetPasswordForm) => {
    setIsSubmitting(true)
    try {
      const { error } = await supabase.auth.updateUser({
        password: data.password
      })

      if (error) {
        console.error('Error updating password:', error)
        toast.error(error.message || 'Error al actualizar la contraseña')
        return
      }

      setState('success')
      toast.success('¡Contraseña actualizada exitosamente!')
      
      // Redireccionar al dashboard después de unos segundos
      setTimeout(() => {
        router.push('/dashboard')
      }, 3000)

    } catch (error) {
      console.error('Unexpected error updating password:', error)
      toast.error('Error inesperado al actualizar la contraseña')
    } finally {
      setIsSubmitting(false)
    }
  }

  const getContent = () => {
    switch (state) {
      case 'loading':
        return (
          <div className="text-center space-y-4">
            <div className="mx-auto w-16 h-16 bg-emerald-100 dark:bg-emerald-900 rounded-2xl flex items-center justify-center">
              <Loader2 className="w-8 h-8 text-emerald-600 animate-spin" />
            </div>
            <div>
              <CardTitle className="text-2xl text-emerald-900 dark:text-emerald-100">
                Validando enlace...
              </CardTitle>
              <CardDescription className="text-emerald-600 dark:text-emerald-400 mt-2">
                Verificando tu enlace de recuperación
              </CardDescription>
            </div>
          </div>
        )

      case 'error':
        return (
          <div className="text-center space-y-4">
            <div className="mx-auto w-16 h-16 bg-red-100 dark:bg-red-900 rounded-2xl flex items-center justify-center">
              <XCircle className="w-8 h-8 text-red-600" />
            </div>
            <div>
              <CardTitle className="text-2xl text-red-900 dark:text-red-100">
                Enlace inválido
              </CardTitle>
              <CardDescription className="text-red-600 dark:text-red-400 mt-2">
                El enlace de recuperación ha expirado o es inválido
              </CardDescription>
            </div>
            <div className="space-y-3 pt-4">
              <Button 
                variant="outline" 
                className="w-full"
                onClick={() => router.push('/')}
              >
                Volver al inicio
              </Button>
            </div>
          </div>
        )

      case 'success':
        return (
          <div className="text-center space-y-4">
            <div className="mx-auto w-16 h-16 bg-green-100 dark:bg-green-900 rounded-2xl flex items-center justify-center">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <div>
              <CardTitle className="text-2xl text-green-900 dark:text-green-100">
                ¡Contraseña actualizada!
              </CardTitle>
              <CardDescription className="text-green-600 dark:text-green-400 mt-2">
                Tu contraseña ha sido actualizada exitosamente. Serás redirigido al dashboard.
              </CardDescription>
            </div>
            <div className="space-y-3 pt-4">
              <Button 
                className="w-full bg-emerald-600 hover:bg-emerald-700"
                onClick={() => router.push('/dashboard')}
              >
                Ir al Dashboard
              </Button>
            </div>
          </div>
        )

      case 'form':
        return (
          <>
            <CardHeader className="text-center space-y-4">
              <div className="mx-auto w-16 h-16 bg-emerald-100 dark:bg-emerald-900 rounded-2xl flex items-center justify-center">
                <Key className="w-8 h-8 text-emerald-600" />
              </div>
              <div>
                <CardTitle className="text-2xl text-emerald-900 dark:text-emerald-100">
                  Nueva contraseña
                </CardTitle>
                <CardDescription className="text-emerald-600 dark:text-emerald-400 mt-2">
                  Introduce tu nueva contraseña para completar el proceso
                </CardDescription>
              </div>
            </CardHeader>

            <CardContent>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="password">Nueva contraseña</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Mínimo 6 caracteres"
                      {...form.register('password')}
                      className={form.formState.errors.password ? 'border-red-500' : ''}
                    />
                    <button
                      type="button"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  {form.formState.errors.password && (
                    <p className="text-sm text-red-500">
                      {form.formState.errors.password.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirmar contraseña</Label>
                  <div className="relative">
                    <Input
                      id="confirmPassword"
                      type={showConfirmPassword ? 'text' : 'password'}
                      placeholder="Repite tu nueva contraseña"
                      {...form.register('confirmPassword')}
                      className={form.formState.errors.confirmPassword ? 'border-red-500' : ''}
                    />
                    <button
                      type="button"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  {form.formState.errors.confirmPassword && (
                    <p className="text-sm text-red-500">
                      {form.formState.errors.confirmPassword.message}
                    </p>
                  )}
                </div>

                <div className="space-y-3 pt-4">
                  <Button 
                    type="submit" 
                    className="w-full bg-emerald-600 hover:bg-emerald-700"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Actualizando...
                      </>
                    ) : (
                      'Actualizar contraseña'
                    )}
                  </Button>

                  <Button 
                    type="button"
                    variant="outline" 
                    className="w-full"
                    onClick={() => router.push('/')}
                  >
                    Cancelar
                  </Button>
                </div>
              </form>

              {/* Requisitos de contraseña */}
              <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-950 rounded-lg">
                <h4 className="text-sm font-medium text-blue-900 dark:text-blue-100 mb-2">
                  Requisitos de contraseña:
                </h4>
                <ul className="text-sm text-blue-700 dark:text-blue-300 space-y-1">
                  <li className="flex items-center">
                    <span className={`mr-2 ${
                      form.watch('password')?.length >= 6 ? 'text-green-600' : 'text-gray-400'
                    }`}>
                      {form.watch('password')?.length >= 6 ? '✓' : '•'}
                    </span>
                    Mínimo 6 caracteres
                  </li>
                  <li className="flex items-center">
                    <span className={`mr-2 ${
                      form.watch('password') && form.watch('confirmPassword') && 
                      form.watch('password') === form.watch('confirmPassword') ? 'text-green-600' : 'text-gray-400'
                    }`}>
                      {form.watch('password') && form.watch('confirmPassword') && 
                       form.watch('password') === form.watch('confirmPassword') ? '✓' : '•'}
                    </span>
                    Las contraseñas deben coincidir
                  </li>
                </ul>
              </div>
            </CardContent>
          </>
        )
    }
  }

  return (
    <Card className="border-emerald-200 dark:border-emerald-800">
      {getContent()}
    </Card>
  )
}
