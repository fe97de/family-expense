import { createClientForMiddleware } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'
import { 
  setSecurityHeaders, 
  checkRateLimit, 
  isSuspiciousActivity, 
  logSecurityEvent,
  validateCSRF,
  getClientIP,
  RATE_LIMIT_CONFIGS
} from '@/lib/security'

export async function middleware(request: NextRequest) {
  const { supabase, response } = createClientForMiddleware(request)
  let enhancedResponse = response

  // Aplicar headers de seguridad a todas las respuestas
  enhancedResponse = setSecurityHeaders(enhancedResponse)

  // Rutas protegidas que requieren autenticación
  const protectedRoutes = ['/dashboard', '/reports', '/scan', '/subscription']
  
  // Rutas públicas que no requieren autenticación
  const publicRoutes = ['/', '/auth']
  
  // Rutas de API que necesitan rate limiting especial
  const apiRoutes = ['/api']
  
  // Rutas de autenticación que necesitan rate limiting estricto
  const authRoutes = ['/auth/callback', '/auth/verify', '/auth/reset-password']

  const path = request.nextUrl.pathname
  const method = request.method
  const ip = getClientIP(request)

  // =============================================================================
  // VERIFICACIONES DE SEGURIDAD GENERALES
  // =============================================================================
  
  // 1. Verificar actividad sospechosa
  if (isSuspiciousActivity(request)) {
    logSecurityEvent({
      type: 'suspicious_activity',
      ip,
      userAgent: request.headers.get('user-agent') || 'unknown',
      timestamp: new Date(),
      details: { path, method }
    })
    
    // Bloquear actividad muy sospechosa
    const userAgent = request.headers.get('user-agent') || ''
    if (/nmap|nikto|sqlmap/.test(userAgent)) {
      return new NextResponse('Blocked', { status: 403 })
    }
  }

  // 2. Rate limiting por tipo de ruta
  if (authRoutes.some(route => path.startsWith(route))) {
    const { limit, window } = RATE_LIMIT_CONFIGS.auth
    const allowed = await checkRateLimit(request, 'auth', limit, window)
    
    if (!allowed) {
      logSecurityEvent({
        type: 'rate_limit_exceeded',
        ip,
        userAgent: request.headers.get('user-agent') || 'unknown',
        timestamp: new Date(),
        details: { path, method, category: 'auth' }
      })
      
      return new NextResponse(
        JSON.stringify({ error: 'Too many requests. Please try again later.' }), 
        { 
          status: 429, 
          headers: { 'Content-Type': 'application/json' } 
        }
      )
    }
  }
  
  if (apiRoutes.some(route => path.startsWith(route))) {
    const { limit, window } = RATE_LIMIT_CONFIGS.api
    const allowed = await checkRateLimit(request, 'api', limit, window)
    
    if (!allowed) {
      logSecurityEvent({
        type: 'rate_limit_exceeded',
        ip,
        userAgent: request.headers.get('user-agent') || 'unknown',
        timestamp: new Date(),
        details: { path, method, category: 'api' }
      })
      
      return new NextResponse(
        JSON.stringify({ error: 'Rate limit exceeded' }), 
        { 
          status: 429, 
          headers: { 'Content-Type': 'application/json' } 
        }
      )
    }
  }

  // 3. Validación CSRF para métodos que modifican datos (desactivado para desarrollo)
  const isDevelopment = process.env.NODE_ENV !== 'production'
  if (['POST', 'PUT', 'DELETE', 'PATCH'].includes(method) 
      && !path.startsWith('/api/auth') 
      && !path.startsWith('/api/')
      && !isDevelopment) {
    if (!validateCSRF(request)) {
      logSecurityEvent({
        type: 'csrf_violation',
        ip,
        userAgent: request.headers.get('user-agent') || 'unknown',
        timestamp: new Date(),
        details: { path, method }
      })
      
      return new NextResponse(
        JSON.stringify({ error: 'Invalid CSRF token' }), 
        { 
          status: 403, 
          headers: { 'Content-Type': 'application/json' } 
        }
      )
    }
  }

  // =============================================================================
  // LÓGICA DE AUTENTICACIÓN Y AUTORIZACIÓN
  // =============================================================================

  // Verificar si la ruta actual está protegida
  const isProtectedRoute = protectedRoutes.some(route => path.startsWith(route))
  const isPublicRoute = publicRoutes.some(route => path === route || path.startsWith(route))

  if (isProtectedRoute) {
    // Verificar si el usuario está autenticado
    const { data: { session }, error } = await supabase.auth.getSession()

    if (error || !session) {
      // Usuario no autenticado, redirigir al login
      const redirectUrl = new URL('/', request.url)
      redirectUrl.searchParams.set('redirectTo', path)
      return NextResponse.redirect(redirectUrl)
    }

    // Verificar si el token está cerca de expirar (menos de 5 minutos)
    const now = Math.floor(Date.now() / 1000)
    const expiresAt = session.expires_at || 0
    const timeUntilExpiry = expiresAt - now
    
    if (timeUntilExpiry < 300) { // menos de 5 minutos
      // El cliente debería manejar el refresh automáticamente
      console.log('Token near expiry, client should refresh')
    }

    // Usuario autenticado, verificar/crear perfil
    if (session.user) {
      try {
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('id')
          .eq('id', session.user.id)
          .single()

        // Si no tiene perfil, crearlo
        if (profileError && profileError.code === 'PGRST116') {
          const { error: insertError } = await supabase
            .from('profiles')
            .insert([{
              id: session.user.id,
              email: session.user.email!,
              full_name: session.user.user_metadata?.full_name || session.user.user_metadata?.name || '',
              avatar_url: session.user.user_metadata?.avatar_url || session.user.user_metadata?.picture || null,
              phone: session.user.user_metadata?.phone || null,
            }])

          if (insertError) {
            console.error('Error creating user profile in middleware:', insertError.message)
          }
        }
      } catch (error) {
        console.error('Error checking user profile:', error)
      }
    }
  }

  if (isPublicRoute) {
    // Si el usuario ya está autenticado y trata de acceder a rutas públicas, redirigir al dashboard
    const { data: { session } } = await supabase.auth.getSession()
    
    if (session && path === '/') {
      return NextResponse.redirect(new URL('/dashboard', request.url))
    }
  }

  // =============================================================================
  // HEADERS ADICIONALES DE SEGURIDAD
  // =============================================================================
  
  // Añadir headers de información de rate limiting para APIs
  if (apiRoutes.some(route => path.startsWith(route))) {
    enhancedResponse.headers.set('X-RateLimit-Limit', RATE_LIMIT_CONFIGS.api.limit.toString())
    enhancedResponse.headers.set('X-RateLimit-Window', RATE_LIMIT_CONFIGS.api.window.toString())
  }
  
  // Generar y establecer token CSRF para formularios
  if (method === 'GET' && !path.startsWith('/api')) {
    const csrfToken = crypto.randomUUID()
    enhancedResponse.cookies.set('csrf-token', csrfToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 60 * 60 * 24 // 24 horas
    })
  }

  return enhancedResponse
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
