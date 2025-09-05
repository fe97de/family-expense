# Control de Gastos Familiares - MVP con Inteligencia Artificial

Una aplicación moderna de control de gastos familiares construida con **Next.js 15**, **Supabase**, **TypeScript** e **Inteligencia Artificial** para automatizar la captura de datos de facturas.

## 🚀 Características Principales

### ✨ Funcionalidades Core
- **Autenticación segura** con email/contraseña y OAuth (Google, Apple)
- **Gestión de familias** con códigos de invitación y roles
- **Control de gastos** con categorización automática
- **Dashboard en tiempo real** con métricas y estadísticas
- **Gestión de presupuestos** y alertas automáticas
- **Reportes detallados** con gráficos interactivos

### 🤖 Funcionalidades de Inteligencia Artificial
- **Escaneo inteligente de facturas** usando OpenAI GPT-4 Vision
- **Extracción automática de datos**: monto, fecha, comercio, categoría
- **Optimización de imágenes** para mejor reconocimiento
- **Sistema de confianza** para validar la precisión de los datos extraídos
- **Categorización inteligente** basada en el contexto del gasto
- **Detección de artículos** en facturas detalladas

### 🔒 Seguridad y Rendimiento
- **Row Level Security (RLS)** en Supabase
- **Middleware de seguridad** con protección CSRF, XSS y rate limiting
- **Validación de entrada** y sanitización de datos
- **Headers de seguridad** HTTP implementados
- **Rate limiting inteligente** para endpoints críticos
- **Logging de actividades** sospechosas

## 🛠 Stack Tecnológico

### Frontend
- **Next.js 15** (App Router)
- **React 18** con TypeScript
- **Tailwind CSS** para styling
- **Shadcn/ui** para componentes
- **Lucide Icons** para iconografía
- **Sonner** para notificaciones

### Backend y Base de Datos
- **Supabase** (PostgreSQL + Auth + Storage)
- **Server Actions** de Next.js
- **Edge Functions** para lógica serverless

### Inteligencia Artificial
- **OpenAI GPT-4o/GPT-4-Vision** para procesamiento de facturas
- **Sharp** para optimización de imágenes
- **Canvas** para manipulación de imágenes
- **PDF-Parse** para documentos PDF

### DevOps y Deployment
- **Vercel** (recomendado) o cualquier plataforma compatible con Next.js
- **Supabase Cloud** para base de datos y autenticación
- **GitHub Actions** para CI/CD (opcional)

## 🔧 Configuración e Instalación

### 1. Clonar el repositorio
```bash
git clone <repository-url>
cd family-expense-app
```

### 2. Instalar dependencias
```bash
npm install
```

### 3. Configurar variables de entorno
Copia el archivo `.env.example` a `.env.local` y completa las variables:

```bash
cp .env.example .env.local
```

#### Variables requeridas:
```env
# Supabase (requerido)
NEXT_PUBLIC_SUPABASE_URL=tu-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu-supabase-anon-key
SUPABASE_SERVICE_ROLE_KEY=tu-supabase-service-role-key

# OpenAI (requerido para funcionalidades AI)
OPENAI_API_KEY=sk-tu-openai-api-key

# Configuraciones opcionales
AI_MODEL=gpt-4o
AI_CONFIDENCE_THRESHOLD=0.7
```

### 4. Configurar Supabase

#### 4.1 Crear proyecto en Supabase
1. Ve a [supabase.com](https://supabase.com)
2. Crea un nuevo proyecto
3. Copia las claves de API

#### 4.2 Ejecutar migraciones de la base de datos
```sql
-- Ejecuta el contenido de /supabase/schema.sql en el SQL Editor de Supabase
-- Esto creará todas las tablas, funciones y políticas de seguridad
```

#### 4.3 Configurar autenticación
- Habilita proveedores OAuth en Authentication > Providers
- Configura URLs de redirección

### 5. Configurar OpenAI
1. Ve a [platform.openai.com](https://platform.openai.com)
2. Crea una API key
3. Asegúrate de tener créditos disponibles
4. Pégala en tu archivo `.env.local`

### 6. Ejecutar en desarrollo
```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:3000`

## 📱 Guía de Uso

### Registro y Autenticación
1. **Registro**: Crea una cuenta con email/contraseña o OAuth
2. **Verificación**: Confirma tu email si usas registro por email
3. **Creación de familia**: Crea tu primera familia o únete con un código

### Gestión de Gastos

#### Método Manual
1. Ve a "Agregar Gasto" desde el dashboard
2. Completa el formulario con los detalles
3. Selecciona categoría y fecha
4. Guarda el gasto

#### Método con IA (Recomendado)
1. Ve a "Escaneo Inteligente" desde el dashboard
2. Toma una foto o sube una imagen de tu factura
3. Configura opciones de procesamiento:
   - **Mejorar imagen**: Optimiza la imagen automáticamente
   - **Modo estricto**: Requiere mayor confianza en los datos
4. Procesa con IA
5. Revisa y corrige los datos extraídos si es necesario
6. Guarda el gasto

### Dashboard y Reportes
- **Vista general**: Métricas principales y gastos recientes
- **Categorías**: Análisis por tipo de gasto
- **Tendencias**: Gráficos temporales
- **Presupuestos**: Control de límites mensuales

## 🤖 Funcionalidades de IA Detalladas

### Procesamiento de Facturas
La IA puede extraer automáticamente:
- **Monto total** con alta precisión
- **Fecha de la transacción**
- **Nombre del comercio** o proveedor
- **Categoría sugerida** basada en el contexto
- **Lista de artículos** (cuando está disponible)

### Sistema de Confianza
Cada extracción incluye métricas de confianza:
- **Confianza general** (0-100%)
- **Confianza por campo** individual
- **Recomendaciones** para mejorar la captura
- **Advertencias** sobre datos inciertos

### Optimización de Imágenes
- **Mejora automática** de contraste y brillo
- **Corrección de orientación**
- **Reducción de ruido**
- **Compresión inteligente** para acelerar el procesamiento

## 🚀 Deployment

### Vercel (Recomendado)
```bash
# Instalar Vercel CLI
npm i -g vercel

# Deploy
vercel

# Configurar variables de entorno en el dashboard de Vercel
```

### Variables de entorno para producción
Configura las mismas variables que en desarrollo, pero:
- Usa URLs de producción de Supabase
- Configura dominios de redirección correctos
- Usa secretos seguros para CSRF

### Consideraciones de Seguridad
- Habilita HTTPS obligatorio
- Configura CSP headers apropiados
- Revisa logs de seguridad regularmente
- Monitorea uso de API de OpenAI

## 📊 Monitoreo y Mantenimiento

### Métricas Importantes
- **Tiempo de respuesta** de procesamiento AI
- **Precisión de extracción** de datos
- **Uso de tokens** de OpenAI
- **Rate limiting** y abuso de API

### Logs y Debugging
Los logs incluyen:
- Actividad de usuarios
- Resultados de procesamiento AI
- Errores de seguridad
- Métricas de rendimiento

## 🤝 Contribuciones

1. Fork el proyecto
2. Crea una rama feature (`git checkout -b feature/nueva-caracteristica`)
3. Commit tus cambios (`git commit -m 'Agregar nueva característica'`)
4. Push a la rama (`git push origin feature/nueva-caracteristica`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo `LICENSE` para más detalles.

## 🆘 Soporte

Para reportar bugs o solicitar características:
1. Abre un issue en GitHub
2. Incluye detalles del error
3. Proporciona pasos para reproducir

## 🔄 Roadmap Futuro

### Próximas Características
- [ ] **Análisis predictivo** de gastos
- [ ] **Integración bancaria** automática
- [ ] **Notificaciones inteligentes** basadas en patrones
- [ ] **Export a múltiples formatos** (PDF, Excel, CSV)
- [ ] **Categorización personalizada** con ML
- [ ] **Compartir reportes** con la familia
- [ ] **Metas de ahorro** inteligentes
- [ ] **Análisis de hábitos** de consumo

### Mejoras de IA
- [ ] **Procesamiento de múltiples facturas** simultáneas
- [ ] **Reconocimiento de facturas** en múltiples idiomas
- [ ] **Detección de duplicados** inteligente
- [ ] **Sugerencias de optimización** de gastos
- [ ] **Análisis de anomalías** en patrones de gasto

---

**¡Gracias por usar Control de Gastos Familiares!** 🎉
