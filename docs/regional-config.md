# Configuración Regional - Uruguay MVP

## 📍 **Estado Actual**

La aplicación está configurada para el mercado uruguayo como MVP, pero manteniendo la arquitectura preparada para expansión internacional futura.

## 🇺🇾 **Configuración para Uruguay**

### Moneda
- **Moneda principal**: UYU (Peso Uruguayo)
- **Símbolo**: $U
- **Formato**: $U 1.234,56 (separador de miles: punto, decimal: coma)

### Localización
- **País**: Uruguay
- **Código**: UY
- **Idioma**: es-UY (Español Uruguay)
- **Zona horaria**: America/Montevideo
- **Formato de fecha**: DD/MM/YYYY

## 🏗️ **Arquitectura Multi-Moneda**

### Archivos Clave

1. **`lib/config/regional.ts`**
   - Configuración centralizada de regiones
   - Funciones de formateo de moneda y fecha
   - Preparado para múltiples países

2. **Base de datos**
   - Campo `currency` en tablas: `expenses`, `budgets`, `invoices`
   - Valores por defecto actualizados a 'UYU'

3. **Componentes actualizados**
   - `AddExpenseForm`: Usa configuración regional
   - `RecentExpenses`: Formato uruguayo
   - `AIReceiptExtractor`: Detecta UYU por defecto

### Variables de Entorno
```env
NEXT_PUBLIC_DEFAULT_REGION=UY
NEXT_PUBLIC_DEFAULT_CURRENCY=UYU
```

## 🚀 **Expansión Futura**

### Países Preparados
- 🇦🇷 Argentina (ARS)
- 🇪🇸 España (EUR) 
- 🇺🇸 Estados Unidos (USD)

### Para Agregar Nueva Región

1. **Agregar configuración** en `REGIONAL_CONFIGS`
2. **Crear tabla `regions`** en base de datos
3. **Agregar campo `region`** a tabla `families`
4. **Implementar selector** de región en configuración
5. **Opcional**: API de conversión de monedas

## 📋 **Migración de Datos**

Script disponible: `supabase/migrations/update_currency_to_uyu.sql`

```sql
-- Actualizar datos existentes de EUR/USD a UYU
UPDATE expenses SET currency = 'UYU' WHERE currency IN ('EUR', 'USD');
UPDATE budgets SET currency = 'UYU' WHERE currency IN ('EUR', 'USD');
UPDATE invoices SET currency = 'UYU' WHERE currency IN ('EUR', 'USD');
```

## 🛠️ **Funciones de Utilidad**

```typescript
import { formatCurrency, formatDate, CURRENCY } from '@/lib/config/regional'

// Formatear moneda
formatCurrency(1500) // "$U 1.500,00"

// Formatear fecha  
formatDate(new Date()) // "05/01/2025"

// Obtener moneda actual
console.log(CURRENCY) // "UYU"
```

## 🎯 **Beneficios de esta Arquitectura**

1. **Escalabilidad**: Fácil expansión a nuevos países
2. **Mantenibilidad**: Configuración centralizada
3. **Consistencia**: Formato uniforme en toda la app
4. **Performance**: Sin impacto en rendimiento
5. **UX**: Experiencia localizada para cada región

## 🔄 **Estado de la Implementación**

- ✅ Configuración regional centralizada
- ✅ Base de datos actualizada para UYU
- ✅ Formularios usando configuración regional
- ✅ AI extractor configurado para Uruguay
- ✅ Componentes de visualización actualizados
- ✅ Build y servidor funcionando correctamente

La aplicación está lista para el mercado uruguayo manteniendo la flexibilidad para expansión futura.
