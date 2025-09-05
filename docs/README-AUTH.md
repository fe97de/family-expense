# Sistema de Autenticación Robusto - FamilyExpense

## 🔐 Resumen del Sistema de Autenticación

Este documento describe la implementación completa del sistema de autenticación robusto para la aplicación FamilyExpense, incluyendo todas las características de seguridad implementadas.

## ✅ Características Implementadas

### 🔑 Autenticación Básica
- ✅ Registro con email/contraseña
- ✅ Inicio de sesión con email/contraseña  
- ✅ OAuth con Google (Apple pendiente de configuración)
- ✅ Verificación de email obligatoria
- ✅ Recuperación de contraseña completa
- ✅ Cierre de sesión seguro

### 🛡️ Sesiones y Tokens
- ✅ Refresh automático de tokens
- ✅ Manejo de sesiones persistentes
- ✅ Verificación de expiración de tokens
- ✅ Limpieza automática de sesiones expiradas
- ✅ Detección de sesiones concurrentes

### 🔒 Protecciones de Seguridad
- ✅ Rate limiting por IP y endpoint
- ✅ Protección CSRF con tokens
- ✅ Sanitización XSS de inputs
- ✅ Headers de seguridad (CSP, HSTS, etc.)
- ✅ Detección de actividad sospechosa
- ✅ Logging de eventos de seguridad

### 🛣️ Protección de Rutas
- ✅ Middleware de autenticación
- ✅ Redirección automática
- ✅ Protección de rutas API
- ✅ Verificación de permisos por familia
- ✅ Manejo de errores de autenticación

## 🚀 Configuración Inicial

### 1. Variables de Entorno

Copia el archivo `.env.local` y configura las variables:

```bash
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# OAuth Configuration
NEXT_PUBLIC_SUPABASE_REDIRECT_URL=http://localhost:3000/auth/callback

# App Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 2. Configuración de Supabase

#### A. Crear Proyecto en Supabase
1. Ve a [https://supabase.com/dashboard](https://supabase.com/dashboard)
2. Crea un nuevo proyecto
3. Anota la URL del proyecto y las API keys

#### B. Ejecutar Scripts de Base de Datos
1. Ve al SQL Editor en tu proyecto de Supabase
2. Ejecuta los scripts en este orden:
   - `supabase/schema.sql` (esquema de la base de datos)
   - `supabase/rls_policies.sql` (políticas de seguridad)

#### C. Configurar Autenticación
1. Ve a Authentication → Settings
2. Configura la URL del sitio: `http://localhost:3000`
3. Agrega URL de redirección: `http://localhost:3000/auth/callback`

#### D. Configurar OAuth (Opcional)
Para Google OAuth:
1. Ve a Authentication → Providers
2. Habilita Google
3. Configura Client ID y Client Secret desde Google Console

### 3. Instalación de Dependencias

```bash
pnpm install
```

### 4. Ejecutar la Aplicación

```bash
# Desarrollo
pnpm dev

# Producción
pnpm build
pnpm start
```

## 🔧 Estructura del Sistema

### Archivos Principales

```
lib/
├── auth/
│   └── context.tsx          # Contexto de autenticación global
├── hooks/
│   └── useAuth.ts           # Hooks de autenticación avanzados
├── security/
│   ├── index.ts             # Utilidades de seguridad
│   └── rate-limit.ts        # Sistema de rate limiting
├── services/
│   ├── expenses.ts          # Servicio de gastos
│   └── families.ts          # Servicio de familias
└── supabase/
    ├── client.ts            # Cliente Supabase para frontend
    └── server.ts            # Cliente Supabase para backend

app/
├── auth/
│   ├── callback/page.tsx    # Callback OAuth
│   ├── verify/page.tsx      # Verificación de email
│   └── reset-password/page.tsx # Reset de contraseña
├── dashboard/page.tsx       # Dashboard protegido
└── layout.tsx               # Layout con providers

components/
├── auth/
│   ├── verify-email-content.tsx
│   └── reset-password-content.tsx
└── auth-form.tsx            # Formulario de auth actualizado

middleware.ts                # Middleware de seguridad
```

### Flujos de Autenticación

#### 1. Registro de Usuario
```mermaid
graph TD
    A[Usuario envía formulario] --> B[Validación de datos]
    B --> C[Crear usuario en Supabase]
    C --> D[Enviar email de verificación]
    D --> E[Mostrar mensaje de confirmación]
    E --> F[Usuario verifica email]
    F --> G[Redirección al dashboard]
```

#### 2. Verificación de Email
```mermaid
graph TD
    A[Usuario hace clic en link] --> B[Extraer token del URL]
    B --> C[Validar token con Supabase]
    C --> D{Token válido?}
    D -->|Sí| E[Activar cuenta]
    D -->|No| F[Mostrar error]
    E --> G[Redirección al dashboard]
    F --> H[Opción de reenvío]
```

#### 3. Recuperación de Contraseña
```mermaid
graph TD
    A[Usuario solicita reset] --> B[Enviar email de reset]
    B --> C[Usuario hace clic en link]
    C --> D[Validar token de reset]
    D --> E[Mostrar formulario de nueva contraseña]
    E --> F[Actualizar contraseña]
    F --> G[Redirección al dashboard]
```

## 🔒 Configuraciones de Seguridad

### Rate Limiting
- **Autenticación**: 5 intentos por 15 minutos
- **API General**: 100 requests por minuto  
- **Uploads**: 10 por hora
- **Reset Password**: 3 por hora
- **Email Verification**: 3 por hora

### Headers de Seguridad
- Content Security Policy (CSP)
- X-Frame-Options: DENY
- X-Content-Type-Options: nosniff
- Strict-Transport-Security
- X-XSS-Protection

### Validaciones de Input
- Sanitización XSS automática
- Validación de tipos de archivo
- Límites de tamaño de archivos
- Validación de formatos (email, UUID, etc.)

## 🐛 Troubleshooting

### Problemas Comunes

#### Error: "Invalid CSRF token"
```bash
# Causa: Token CSRF faltante o inválido
# Solución: Verificar que el middleware genere tokens CSRF correctamente
```

#### Error: "Rate limit exceeded"
```bash
# Causa: Demasiadas requests desde la misma IP
# Solución: Esperar o implementar whitelist de IPs
```

#### Error: "Email not confirmed"
```bash
# Causa: Usuario no verificó su email
# Solución: Reenviar email de verificación
```

#### Error: "Session expired"
```bash
# Causa: Token JWT expirado
# Solución: El sistema debería refreshear automáticamente
```

### Logs de Seguridad

Los eventos de seguridad se registran en la consola:

```javascript
[SECURITY EVENT] {
  type: 'rate_limit_exceeded',
  ip: '192.168.1.100',
  userAgent: 'Mozilla/5.0...',
  timestamp: '2024-01-01T12:00:00Z',
  details: { path: '/api/auth/signin', method: 'POST' }
}
```

## 📊 Monitoreo y Métricas

### Métricas Importantes
- Intentos de autenticación fallidos
- Rate limit violations
- Actividad sospechosa detectada
- Tiempo de respuesta de autenticación
- Uso de diferentes métodos de autenticación

### Alertas Recomendadas
- +10 intentos fallidos desde la misma IP en 1 hora
- Detección de user agents sospechosos
- Picos inusuales en el tráfico de autenticación
- Errores de base de datos en autenticación

## 🔄 Mantenimiento

### Tareas Periódicas
- [ ] Revisar logs de seguridad semanalmente
- [ ] Actualizar dependencias mensualmente  
- [ ] Rotar secrets cada 3 meses
- [ ] Revisar configuraciones de rate limiting
- [ ] Validar funcionamiento de OAuth

### Actualizaciones de Seguridad
- Mantener Supabase Auth actualizado
- Revisar y actualizar CSP headers
- Monitorear vulnerabilidades en dependencias
- Actualizar patrones de detección de bots

## 🚀 Producción

### Checklist de Deploy
- [ ] Variables de entorno configuradas
- [ ] Base de datos migrada
- [ ] OAuth providers configurados
- [ ] Rate limiting habilitado
- [ ] Logs de seguridad configurados
- [ ] Backup automático activado
- [ ] Monitoring configurado

### Configuraciones de Producción
```bash
# Valores recomendados para producción
RATE_LIMIT_AUTH=3           # Más restrictivo
RATE_LIMIT_API=50           # Ajustado según uso
ENABLE_SECURITY_LOGS=true   # Habilitar logging
CSRF_SECURE_COOKIES=true    # Solo HTTPS
```

## 📚 Referencias

- [Supabase Auth Documentation](https://supabase.com/docs/guides/auth)
- [Next.js Security Headers](https://nextjs.org/docs/advanced-features/security-headers)
- [OWASP Security Guidelines](https://owasp.org/www-project-top-ten/)
- [Rate Limiting Best Practices](https://blog.cloudflare.com/rate-limiting-best-practices/)

---

**Nota**: Este sistema de autenticación está diseñado para ser robusto y seguro, pero siempre revisa las últimas recomendaciones de seguridad y actualiza regularmente las dependencias.
