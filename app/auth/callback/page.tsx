import { createClient } from '@/lib/supabase/server'
import { NextRequest } from 'next/server'
import { redirect } from 'next/navigation'

export default async function AuthCallback({
  searchParams,
}: {
  searchParams: { code?: string; error?: string }
}) {
  if (searchParams.error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-blue-50 dark:from-emerald-950 dark:to-blue-950">
        <div className="container mx-auto px-4 py-8">
          <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center">
            <div className="w-full max-w-md space-y-6 text-center">
              <div className="mx-auto w-16 h-16 bg-red-600 rounded-2xl flex items-center justify-center mb-4">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </div>
              <h1 className="text-2xl font-bold text-red-900 dark:text-red-100">Error de Autenticación</h1>
              <p className="text-red-700 dark:text-red-300">
                Ocurrió un error durante el proceso de autenticación. Por favor, intenta de nuevo.
              </p>
              <p className="text-sm text-red-600 dark:text-red-400">
                {searchParams.error}
              </p>
              <a 
                href="/"
                className="inline-block bg-emerald-600 text-white px-6 py-3 rounded-lg hover:bg-emerald-700 transition-colors"
              >
                Volver al Inicio
              </a>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (searchParams.code) {
    const supabase = createClient()
    
    try {
      const { error } = await supabase.auth.exchangeCodeForSession(searchParams.code)
      
      if (error) {
        console.error('Error exchanging code for session:', error.message)
        redirect('/?error=auth_callback_error')
      }

      // Redireccionar al dashboard después de una autenticación exitosa
      redirect('/dashboard')
    } catch (error) {
      console.error('Unexpected error in auth callback:', error)
      redirect('/?error=unexpected_error')
    }
  }

  // Si no hay código ni error, mostrar estado de carga
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-blue-50 dark:from-emerald-950 dark:to-blue-950">
      <div className="container mx-auto px-4 py-8">
        <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center">
          <div className="w-full max-w-md space-y-6 text-center">
            <div className="mx-auto w-16 h-16 bg-emerald-600 rounded-2xl flex items-center justify-center mb-4 animate-spin">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-emerald-900 dark:text-emerald-100">Procesando...</h1>
            <p className="text-emerald-700 dark:text-emerald-300">
              Completando tu autenticación. Te redirigiremos en un momento.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
