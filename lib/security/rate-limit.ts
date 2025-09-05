// Rate limiting en memoria (para desarrollo)
// En producción se debería usar Redis o similar

interface RateLimitEntry {
  count: number
  resetTime: number
}

// Almacén en memoria para rate limiting
const rateLimitStore = new Map<string, RateLimitEntry>()

// Limpiar entradas expiradas cada 5 minutos
setInterval(() => {
  const now = Date.now()
  for (const [key, entry] of rateLimitStore.entries()) {
    if (now > entry.resetTime) {
      rateLimitStore.delete(key)
    }
  }
}, 5 * 60 * 1000)

/**
 * Verifica si una clave ha excedido el límite de rate
 * @param key - Clave única (ej: "login:192.168.1.1")
 * @param limit - Número máximo de requests permitidos
 * @param windowMs - Ventana de tiempo en millisegundos
 * @returns true si está dentro del límite, false si lo excede
 */
export function rateLimit(key: string, limit: number, windowMs: number): Promise<boolean> {
  return new Promise((resolve) => {
    const now = Date.now()
    const entry = rateLimitStore.get(key)

    if (!entry || now > entry.resetTime) {
      // Primera request o ventana expirada, crear nueva entrada
      rateLimitStore.set(key, {
        count: 1,
        resetTime: now + windowMs
      })
      resolve(true)
      return
    }

    if (entry.count >= limit) {
      // Límite excedido
      resolve(false)
      return
    }

    // Incrementar contador
    entry.count++
    rateLimitStore.set(key, entry)
    resolve(true)
  })
}

/**
 * Obtiene información del rate limit actual para una clave
 */
export function getRateLimitInfo(key: string): {
  remaining: number
  resetTime: number
  total: number
} | null {
  const entry = rateLimitStore.get(key)
  if (!entry) return null

  const now = Date.now()
  if (now > entry.resetTime) {
    rateLimitStore.delete(key)
    return null
  }

  return {
    remaining: Math.max(0, 10 - entry.count), // Asumiendo límite de 10
    resetTime: entry.resetTime,
    total: 10
  }
}

/**
 * Resetea el rate limit para una clave específica
 */
export function resetRateLimit(key: string): void {
  rateLimitStore.delete(key)
}

/**
 * Configuraciones predefinidas de rate limiting
 */
export const RATE_LIMIT_CONFIGS = {
  // Autenticación: 5 intentos por 15 minutos
  auth: { limit: 5, window: 15 * 60 * 1000 },
  
  // API general: 100 requests por minuto
  api: { limit: 100, window: 60 * 1000 },
  
  // Uploads: 10 por hora
  upload: { limit: 10, window: 60 * 60 * 1000 },
  
  // Password reset: 3 por hora
  passwordReset: { limit: 3, window: 60 * 60 * 1000 },
  
  // Email verification: 3 por hora
  emailVerification: { limit: 3, window: 60 * 60 * 1000 }
}
