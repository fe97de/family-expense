'use client'

import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { createClient } from '@/lib/supabase/client'
import { CheckCircle, XCircle, Mail, Loader2, RefreshCw } from 'lucide-react'
import { toast } from 'sonner'

type VerificationState = 'loading' | 'success' | 'error' | 'expired' | 'already_verified'

export function VerifyEmailContent() {
  const [state, setState] = useState<VerificationState>('loading')
  const [message, setMessage] = useState('')
  const [isResending, setIsResending] = useState(false)
  const router = useRouter()
  const searchParams = useSearchParams()
  const supabase = createClient()

  const token = searchParams.get('token')
  const type = searchParams.get('type')
  const email = searchParams.get('email')

  useEffect(() => {
    const verifyEmail = async () => {
      if (!token || !type) {
        setState('error')
        setMessage('Enlace de verificación inválido o expirado')
        return
      }

      try {
        let result

        if (type === 'signup' || type === 'email_confirmation') {
          // Verificar email para registro
          result = await supabase.auth.verifyOtp({
            token_hash: token,
            type: 'email'
          })
        } else if (type === 'email_change') {
          // Confirmar cambio de email
          result = await supabase.auth.verifyOtp({
            token_hash: token,
            type: 'email_change'
          })
        } else {
          setState('error')
          setMessage('Tipo de verificación no válido')
          return
        }

        if (result.error) {
          console.error('Email verification error:', result.error)
          
          if (result.error.message.includes('expired')) {
            setState('expired')
            setMessage('El enlace de verificación ha expirado')
          } else if (result.error.message.includes('already verified')) {
            setState('already_verified')
            setMessage('Este email ya ha sido verificado')
          } else {
            setState('error')
            setMessage(result.error.message || 'Error al verificar el email')
          }
          return
        }

        // Verificación exitosa
        setState('success')
        setMessage('¡Email verificado exitosamente!')
        
        toast.success('¡Bienvenido! Tu email ha sido verificado correctamente.')
        
        // Redireccionar al dashboard después de unos segundos
        setTimeout(() => {
          router.push('/dashboard')
        }, 3000)

      } catch (error) {
        console.error('Unexpected error during email verification:', error)
        setState('error')
        setMessage('Error inesperado durante la verificación')
      }
    }

    verifyEmail()
  }, [token, type, supabase.auth, router])

  const resendVerificationEmail = async () => {
    if (!email) {
      toast.error('No se puede reenviar el email de verificación')
      return
    }

    setIsResending(true)
    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: email,
      })

      if (error) {
        toast.error(error.message || 'Error al reenviar el email')
      } else {
        toast.success('Email de verificación reenviado. Revisa tu bandeja de entrada.')
      }
    } catch (error) {
      toast.error('Error inesperado al reenviar el email')
    } finally {
      setIsResending(false)
    }
  }

  const getIcon = () => {
    switch (state) {
      case 'loading':
        return <Loader2 className="w-8 h-8 text-emerald-600 animate-spin" />
      case 'success':
      case 'already_verified':
        return <CheckCircle className="w-8 h-8 text-green-600" />
      case 'error':
      case 'expired':
        return <XCircle className="w-8 h-8 text-red-600" />
      default:
        return <Mail className="w-8 h-8 text-emerald-600" />
    }
  }

  const getTitle = () => {
    switch (state) {
      case 'loading':
        return 'Verificando email...'
      case 'success':
        return '¡Verificación exitosa!'
      case 'already_verified':
        return 'Email ya verificado'
      case 'expired':
        return 'Enlace expirado'
      case 'error':
        return 'Error de verificación'
      default:
        return 'Verificando email...'
    }
  }

  const getDescription = () => {
    switch (state) {
      case 'loading':
        return 'Estamos verificando tu dirección de email. Por favor, espera un momento...'
      case 'success':
        return 'Tu email ha sido verificado correctamente. Serás redirigido al dashboard en unos momentos.'
      case 'already_verified':
        return 'Tu email ya había sido verificado anteriormente. Puedes continuar usando la aplicación.'
      case 'expired':
        return 'El enlace de verificación ha expirado. Puedes solicitar uno nuevo.'
      case 'error':
        return 'Ha ocurrido un error durante la verificación. Por favor, intenta de nuevo.'
      default:
        return ''
    }
  }

  return (
    <Card className="border-emerald-200 dark:border-emerald-800">
      <CardHeader className="text-center space-y-4">
        <div className="mx-auto w-16 h-16 bg-emerald-100 dark:bg-emerald-900 rounded-2xl flex items-center justify-center">
          {getIcon()}
        </div>
        <div>
          <CardTitle className="text-2xl text-emerald-900 dark:text-emerald-100">
            {getTitle()}
          </CardTitle>
          <CardDescription className="text-emerald-600 dark:text-emerald-400 mt-2">
            {getDescription()}
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {message && (
          <div className={`p-3 rounded-lg text-sm ${
            state === 'success' || state === 'already_verified'
              ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
              : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
          }`}>
            {message}
          </div>
        )}

        <div className="space-y-3">
          {state === 'success' && (
            <Button 
              className="w-full bg-emerald-600 hover:bg-emerald-700"
              onClick={() => router.push('/dashboard')}
            >
              Ir al Dashboard
            </Button>
          )}

          {state === 'already_verified' && (
            <Button 
              className="w-full bg-emerald-600 hover:bg-emerald-700"
              onClick={() => router.push('/dashboard')}
            >
              Continuar al Dashboard
            </Button>
          )}

          {(state === 'expired' || state === 'error') && email && (
            <Button 
              className="w-full bg-emerald-600 hover:bg-emerald-700"
              onClick={resendVerificationEmail}
              disabled={isResending}
            >
              {isResending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Reenviando...
                </>
              ) : (
                <>
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Reenviar verificación
                </>
              )}
            </Button>
          )}

          <Button 
            variant="outline" 
            className="w-full"
            onClick={() => router.push('/')}
          >
            Volver al inicio
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
