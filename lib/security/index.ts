import { NextRequest, NextResponse } from 'next/server'
import { rateLimit } from './rate-limit'

// =============================================================================
// PROTECCIÓN CSRF
// =============================================================================

/**
 * Genera un token CSRF seguro
 */
export function generateCSRFToken(): string {
  const array = new Uint8Array(32)
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(array)
  } else {
    // Fallback para entornos que no soportan crypto.getRandomValues
    for (let i = 0; i < array.length; i++) {
      array[i] = Math.floor(Math.random() * 256)
    }
  }
  return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('')
}

/**
 * Valida un token CSRF
 */
export function validateCSRFToken(token: string, expected: string): boolean {
  if (!token || !expected) return false
  return token === expected
}

/**
 * Middleware para validación CSRF en formularios
 */
export function validateCSRF(request: NextRequest): boolean {
  // Solo validar CSRF para métodos que modifican datos
  if (!['POST', 'PUT', 'DELETE', 'PATCH'].includes(request.method)) {
    return true
  }

  const csrfToken = request.headers.get('x-csrf-token')
  const cookieToken = request.cookies.get('csrf-token')?.value

  if (!csrfToken || !cookieToken) {
    return false
  }

  return validateCSRFToken(csrfToken, cookieToken)
}

// =============================================================================
// PROTECCIÓN XSS
// =============================================================================

/**
 * Sanitiza entrada de texto para prevenir XSS
 */
export function sanitizeInput(input: string): string {
  if (typeof input !== 'string') return ''
  
  return input
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;')
    .trim()
}

/**
 * Sanitiza objeto completo recursivamente
 */
export function sanitizeObject<T extends Record<string, any>>(obj: T): T {
  const sanitized = { ...obj }
  
  for (const key in sanitized) {
    if (typeof sanitized[key] === 'string') {
      sanitized[key] = sanitizeInput(sanitized[key]) as any
    } else if (typeof sanitized[key] === 'object' && sanitized[key] !== null) {
      if (Array.isArray(sanitized[key])) {
        sanitized[key] = (sanitized[key] as any[]).map(item => 
          typeof item === 'string' ? sanitizeInput(item) : 
          typeof item === 'object' ? sanitizeObject(item) : item
        ) as any
      } else {
        sanitized[key] = sanitizeObject(sanitized[key]) as any
      }
    }
  }
  
  return sanitized
}

/**
 * Valida que el input no contenga scripts peligrosos
 */
export function containsDangerousContent(input: string): boolean {
  const dangerousPatterns = [
    /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
    /javascript:/gi,
    /vbscript:/gi,
    /onload\s*=/gi,
    /onerror\s*=/gi,
    /onclick\s*=/gi,
    /onmouseover\s*=/gi,
    /<iframe\b[^>]*>/gi,
    /<object\b[^>]*>/gi,
    /<embed\b[^>]*>/gi,
    /<form\b[^>]*>/gi
  ]
  
  return dangerousPatterns.some(pattern => pattern.test(input))
}

// =============================================================================
// HEADERS DE SEGURIDAD
// =============================================================================

/**
 * Configura headers de seguridad en las respuestas
 */
export function setSecurityHeaders(response: NextResponse): NextResponse {
  // Content Security Policy (CSP) - Relajado para desarrollo
  const isProduction = process.env.NODE_ENV === 'production'
  const csp = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://va.vercel-scripts.com",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: https: blob:",
    "font-src 'self' https://fonts.gstatic.com",
    "connect-src 'self' https://*.supabase.co wss://*.supabase.co https://va.vercel-scripts.com",
    isProduction ? "frame-src 'none'" : "frame-src 'self'",
    isProduction ? "object-src 'none'" : "object-src 'self' data:",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    ...(isProduction ? ["upgrade-insecure-requests"] : [])
  ].filter(Boolean).join('; ')

  response.headers.set('Content-Security-Policy', csp)
  
  // Otros headers de seguridad
  response.headers.set('X-Frame-Options', 'DENY')
  response.headers.set('X-Content-Type-Options', 'nosniff')
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  response.headers.set('X-XSS-Protection', '1; mode=block')
  response.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains')
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()')
  
  return response
}

// =============================================================================
// VALIDACIÓN DE ENTRADA
// =============================================================================

/**
 * Valida formato de email
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

/**
 * Valida que una URL sea segura
 */
export function isValidURL(url: string): boolean {
  try {
    const parsedUrl = new URL(url)
    return ['http:', 'https:'].includes(parsedUrl.protocol)
  } catch {
    return false
  }
}

/**
 * Valida que un string no exceda longitud máxima
 */
export function isValidLength(input: string, maxLength: number): boolean {
  return typeof input === 'string' && input.length <= maxLength
}

/**
 * Valida formato de UUID
 */
export function isValidUUID(uuid: string): boolean {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
  return uuidRegex.test(uuid)
}

// =============================================================================
// RATE LIMITING
// =============================================================================

/**
 * Configuraciones de rate limiting por tipo de endpoint
 */
export const RATE_LIMIT_CONFIGS = {
  auth: {
    limit: 5,        // 5 intentos
    window: 900000   // 15 minutos
  },
  api: {
    limit: 100,      // 100 requests 
    window: 60000    // 1 minuto
  },
  general: {
    limit: 1000,     // 1000 requests
    window: 60000    // 1 minuto
  }
}

/**
 * Verifica límites de velocidad por IP
 */
export async function checkRateLimit(
  request: NextRequest, 
  endpoint: string,
  limit: number = 10,
  window: number = 60000 // 1 minuto
): Promise<boolean> {
  const ip = getClientIP(request)
  const key = `${endpoint}:${ip}`
  
  return await rateLimit(key, limit, window)
}

/**
 * Obtiene la IP real del cliente
 */
export function getClientIP(request: NextRequest): string {
  // Verificar headers de proxy
  const forwarded = request.headers.get('x-forwarded-for')
  const realIp = request.headers.get('x-real-ip')
  const cfConnectingIp = request.headers.get('cf-connecting-ip')
  
  if (cfConnectingIp) return cfConnectingIp
  if (realIp) return realIp
  if (forwarded) return forwarded.split(',')[0].trim()
  
  // Fallback a IP local
  return '127.0.0.1'
}

// =============================================================================
// VALIDACIÓN DE ARCHIVOS
// =============================================================================

/**
 * Tipos de archivo permitidos para uploads
 */
const ALLOWED_FILE_TYPES = {
  images: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
  documents: ['application/pdf', 'text/plain'],
  receipts: ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'application/pdf']
}

/**
 * Valida tipo de archivo
 */
export function isAllowedFileType(mimeType: string, category: keyof typeof ALLOWED_FILE_TYPES): boolean {
  return ALLOWED_FILE_TYPES[category].includes(mimeType)
}

/**
 * Valida tamaño de archivo (en bytes)
 */
export function isValidFileSize(size: number, maxSize: number = 5 * 1024 * 1024): boolean { // 5MB por defecto
  return size > 0 && size <= maxSize
}

/**
 * Genera nombre de archivo seguro
 */
export function generateSafeFileName(originalName: string, userId: string): string {
  const timestamp = Date.now()
  const extension = originalName.split('.').pop()?.toLowerCase()
  const safeName = originalName
    .replace(/[^a-zA-Z0-9.-]/g, '_')
    .substring(0, 50)
  
  return `${userId}_${timestamp}_${safeName}${extension ? '.' + extension : ''}`
}

// =============================================================================
// LOGGING DE SEGURIDAD
// =============================================================================

export interface SecurityEvent {
  type: 'csrf_violation' | 'xss_attempt' | 'rate_limit_exceeded' | 'invalid_token' | 'suspicious_activity'
  ip: string
  userAgent: string
  timestamp: Date
  details: Record<string, any>
}

/**
 * Registra eventos de seguridad
 */
export function logSecurityEvent(event: SecurityEvent): void {
  // En producción, esto debería enviarse a un servicio de logging como Sentry
  console.warn('[SECURITY EVENT]', {
    ...event,
    timestamp: event.timestamp.toISOString()
  })
  
  // TODO: Integrar con servicio de logging/alertas
  // - Sentry para tracking de errores
  // - CloudWatch/DataDog para métricas
  // - Email/Slack para alertas críticas
}

/**
 * Verifica si una actividad es sospechosa
 */
export function isSuspiciousActivity(request: NextRequest): boolean {
  const userAgent = request.headers.get('user-agent') || ''
  const referer = request.headers.get('referer') || ''
  
  // Patrones sospechosos
  const suspiciousPatterns = [
    /bot|crawler|spider|scraper/i,
    /curl|wget|python|java/i,
    /nmap|nikto|sqlmap/i
  ]
  
  // Verificar User-Agent sospechoso
  if (suspiciousPatterns.some(pattern => pattern.test(userAgent))) {
    return true
  }
  
  // Verificar referer sospechoso (opcional)
  if (referer && !referer.includes(process.env.NEXT_PUBLIC_APP_URL || '')) {
    // Verificar si viene de dominio no autorizado
    const suspiciousDomains = ['example.com', 'malicious-site.com']
    if (suspiciousDomains.some(domain => referer.includes(domain))) {
      return true
    }
  }
  
  return false
}

// =============================================================================
// UTILIDADES DE AUTENTICACIÓN
// =============================================================================

/**
 * Valida formato de token JWT (básico)
 */
export function isValidJWT(token: string): boolean {
  const jwtRegex = /^[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+\.[A-Za-z0-9-_]*$/
  return jwtRegex.test(token)
}

/**
 * Extrae información básica del token sin verificar firma (solo para logging)
 */
export function parseJWTPayload(token: string): any {
  try {
    const parts = token.split('.')
    if (parts.length !== 3) return null
    
    const payload = parts[1]
    const decoded = Buffer.from(payload, 'base64url').toString()
    return JSON.parse(decoded)
  } catch {
    return null
  }
}
