'use client'

import { useEffect, useState, useCallback } from 'react'
import { User, Session } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

interface AuthState {
  user: User | null
  session: Session | null
  loading: boolean
  initialized: boolean
}

interface AuthActions {
  signOut: () => Promise<void>
  refreshSession: () => Promise<void>
  clearAuth: () => void
}

const REFRESH_BUFFER_TIME = 60 * 1000 // 1 minuto antes de expiración
const SESSION_CHECK_INTERVAL = 30 * 1000 // Verificar cada 30 segundos

export function useAuthSession(): AuthState & AuthActions {
  const [state, setState] = useState<AuthState>({
    user: null,
    session: null,
    loading: true,
    initialized: false,
  })
  
  const router = useRouter()
  const supabase = createClient()

  // Función para actualizar el estado de autenticación
  const updateAuthState = useCallback((session: Session | null, loading = false) => {
    setState(prev => ({
      ...prev,
      user: session?.user ?? null,
      session,
      loading,
      initialized: true,
    }))
  }, [])

  // Función para refrescar la sesión
  const refreshSession = useCallback(async () => {
    try {
      const { data: { session }, error } = await supabase.auth.refreshSession()
      
      if (error) {
        console.error('Error refreshing session:', error.message)
        updateAuthState(null)
        return
      }
      
      if (session) {
        updateAuthState(session)
        console.log('Session refreshed successfully')
      }
    } catch (error) {
      console.error('Unexpected error refreshing session:', error)
      updateAuthState(null)
    }
  }, [supabase.auth, updateAuthState])

  // Función para verificar si la sesión necesita refresh
  const checkSessionExpiry = useCallback(async () => {
    const { data: { session } } = await supabase.auth.getSession()
    
    if (!session) return

    const now = Math.round(Date.now() / 1000)
    const expiresAt = session.expires_at || 0
    
    // Si la sesión expira en menos del tiempo buffer, refreshear
    if (expiresAt - now < REFRESH_BUFFER_TIME / 1000) {
      console.log('Session near expiry, refreshing...')
      await refreshSession()
    }
  }, [supabase.auth, refreshSession])

  // Función para cerrar sesión
  const signOut = useCallback(async () => {
    try {
      setState(prev => ({ ...prev, loading: true }))
      
      const { error } = await supabase.auth.signOut()
      
      if (error) {
        console.error('Error signing out:', error.message)
        return
      }
      
      // Limpiar datos locales
      localStorage.removeItem('sb-' + process.env.NEXT_PUBLIC_SUPABASE_URL?.split('//')[1] + '-auth-token')
      
      updateAuthState(null, false)
      router.push('/')
    } catch (error) {
      console.error('Unexpected error signing out:', error)
    }
  }, [supabase.auth, updateAuthState, router])

  // Función para limpiar autenticación (sin llamar a la API)
  const clearAuth = useCallback(() => {
    updateAuthState(null, false)
    localStorage.removeItem('sb-' + process.env.NEXT_PUBLIC_SUPABASE_URL?.split('//')[1] + '-auth-token')
  }, [updateAuthState])

  // Configurar listener de cambios de autenticación
  useEffect(() => {
    let mounted = true
    let refreshInterval: NodeJS.Timeout

    const setupAuth = async () => {
      try {
        // Obtener sesión inicial
        const { data: { session }, error } = await supabase.auth.getSession()
        
        if (error) {
          console.error('Error getting initial session:', error.message)
          if (mounted) updateAuthState(null, false)
          return
        }
        
        if (mounted) {
          updateAuthState(session, false)
        }

        // Configurar listener de cambios
        const { data: { subscription } } = supabase.auth.onAuthStateChange(
          async (event, session) => {
            if (!mounted) return
            
            console.log('Auth state changed:', event, session?.user?.email)
            
            switch (event) {
              case 'SIGNED_IN':
                updateAuthState(session, false)
                
                // Redireccionar después de sign in
                const redirectTo = sessionStorage.getItem('auth_redirect_to')
                if (redirectTo) {
                  sessionStorage.removeItem('auth_redirect_to')
                  router.push(redirectTo)
                } else {
                  router.push('/dashboard')
                }
                break
                
              case 'SIGNED_OUT':
                updateAuthState(null, false)
                router.push('/')
                break
                
              case 'TOKEN_REFRESHED':
                updateAuthState(session, false)
                break
                
              case 'USER_UPDATED':
                updateAuthState(session, false)
                break
                
              default:
                updateAuthState(session, false)
            }
          }
        )

        // Configurar verificación periódica de expiración
        if (session) {
          refreshInterval = setInterval(checkSessionExpiry, SESSION_CHECK_INTERVAL)
        }

        return () => {
          subscription.unsubscribe()
          if (refreshInterval) {
            clearInterval(refreshInterval)
          }
        }
      } catch (error) {
        console.error('Error setting up auth:', error)
        if (mounted) updateAuthState(null, false)
      }
    }

    const cleanup = setupAuth()

    return () => {
      mounted = false
      cleanup?.then(cleanupFn => cleanupFn?.())
      if (refreshInterval) {
        clearInterval(refreshInterval)
      }
    }
  }, [supabase.auth, updateAuthState, checkSessionExpiry, router])

  return {
    ...state,
    signOut,
    refreshSession,
    clearAuth,
  }
}

// Hook para verificar si el usuario está autenticado
export function useRequireAuth() {
  const { user, session, loading, initialized } = useAuthSession()
  const router = useRouter()

  useEffect(() => {
    if (initialized && !loading && !user) {
      // Guardar la ruta actual para redireccionar después del login
      sessionStorage.setItem('auth_redirect_to', window.location.pathname)
      router.push('/')
    }
  }, [user, loading, initialized, router])

  return { user, session, loading: loading || !initialized }
}

// Hook para obtener datos del perfil del usuario
export function useUserProfile() {
  const { user } = useAuthSession()
  const [profile, setProfile] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    const fetchProfile = async () => {
      if (!user) {
        setProfile(null)
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single()

        if (error && error.code !== 'PGRST116') {
          console.error('Error fetching user profile:', error.message)
          setProfile(null)
          return
        }

        setProfile(data)
      } catch (error) {
        console.error('Unexpected error fetching user profile:', error)
        setProfile(null)
      } finally {
        setLoading(false)
      }
    }

    fetchProfile()
  }, [user, supabase])

  return { profile, loading }
}
