/**
 * Configuración Regional para Family Expense App
 * 
 * Esta configuración permite adaptarse fácilmente a diferentes regiones.
 * Actualmente configurado para Uruguay (MVP), pero preparado para expansión internacional.
 */

// Definición de regiones soportadas
export interface RegionalConfig {
  country: string
  countryCode: string
  currency: string
  currencySymbol: string
  locale: string
  dateFormat: string
  numberFormat: {
    thousandSeparator: string
    decimalSeparator: string
    decimalPlaces: number
  }
  timezone: string
}

// Configuraciones por región
export const REGIONAL_CONFIGS: Record<string, RegionalConfig> = {
  // Uruguay (MVP - Configuración actual)
  UY: {
    country: 'Uruguay',
    countryCode: 'UY',
    currency: 'UYU',
    currencySymbol: '$U',
    locale: 'es-UY',
    dateFormat: 'DD/MM/YYYY',
    numberFormat: {
      thousandSeparator: '.',
      decimalSeparator: ',',
      decimalPlaces: 2
    },
    timezone: 'America/Montevideo'
  },
  
  // Configuraciones preparadas para expansión futura
  AR: {
    country: 'Argentina',
    countryCode: 'AR',
    currency: 'ARS',
    currencySymbol: '$',
    locale: 'es-AR',
    dateFormat: 'DD/MM/YYYY',
    numberFormat: {
      thousandSeparator: '.',
      decimalSeparator: ',',
      decimalPlaces: 2
    },
    timezone: 'America/Argentina/Buenos_Aires'
  },
  
  ES: {
    country: 'España',
    countryCode: 'ES', 
    currency: 'EUR',
    currencySymbol: '€',
    locale: 'es-ES',
    dateFormat: 'DD/MM/YYYY',
    numberFormat: {
      thousandSeparator: '.',
      decimalSeparator: ',',
      decimalPlaces: 2
    },
    timezone: 'Europe/Madrid'
  },
  
  US: {
    country: 'Estados Unidos',
    countryCode: 'US',
    currency: 'USD',
    currencySymbol: '$',
    locale: 'en-US',
    dateFormat: 'MM/DD/YYYY',
    numberFormat: {
      thousandSeparator: ',',
      decimalSeparator: '.',
      decimalPlaces: 2
    },
    timezone: 'America/New_York'
  }
}

// Configuración actual (MVP para Uruguay)
export const CURRENT_REGION = 'UY'
export const DEFAULT_CONFIG = REGIONAL_CONFIGS[CURRENT_REGION]

// Funciones auxiliares
export function getCurrentConfig(): RegionalConfig {
  return DEFAULT_CONFIG
}

export function getConfigByRegion(region: string): RegionalConfig {
  return REGIONAL_CONFIGS[region] || DEFAULT_CONFIG
}

export function formatCurrency(amount: number, config: RegionalConfig = DEFAULT_CONFIG): string {
  const { currencySymbol, numberFormat } = config
  const { thousandSeparator, decimalSeparator, decimalPlaces } = numberFormat
  
  // Redondear a los decimales especificados
  const rounded = Math.round(amount * Math.pow(10, decimalPlaces)) / Math.pow(10, decimalPlaces)
  
  // Separar parte entera y decimal
  const [integer, decimal] = rounded.toFixed(decimalPlaces).split('.')
  
  // Agregar separador de miles
  const formattedInteger = integer.replace(/\B(?=(\d{3})+(?!\d))/g, thousandSeparator)
  
  // Construir número final
  const formattedNumber = decimal ? `${formattedInteger}${decimalSeparator}${decimal}` : formattedInteger
  
  return `${currencySymbol} ${formattedNumber}`
}

export function formatDate(date: Date | string, config: RegionalConfig = DEFAULT_CONFIG): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date
  
  // Para el MVP usamos formato simple, pero esto puede expandirse
  return dateObj.toLocaleDateString(config.locale)
}

// Constantes para fácil acceso
export const CURRENCY = DEFAULT_CONFIG.currency
export const CURRENCY_SYMBOL = DEFAULT_CONFIG.currencySymbol
export const LOCALE = DEFAULT_CONFIG.locale
export const COUNTRY = DEFAULT_CONFIG.country

/**
 * TODO: Expansión futura multi-región
 * 
 * Para implementar soporte completo multi-región:
 * 1. Agregar tabla 'regions' en la base de datos
 * 2. Agregar campo 'region' en tabla 'families'
 * 3. Modificar componentes para usar configuración dinámica
 * 4. Implementar selector de región en configuración
 * 5. Agregar API de conversión de monedas (opcional)
 * 6. Localización completa de textos (i18n)
 */
