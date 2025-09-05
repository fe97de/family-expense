import OpenAI from 'openai'
import { imageProcessor } from './image-processor'
import { CURRENCY, COUNTRY } from '@/lib/config/regional'

// Tipos para los datos extraídos
export interface ExtractedReceiptData {
  amount: number | null
  currency: string
  date: Date | null
  merchant: string | null
  items: ReceiptItem[]
  category: string | null
  confidence: {
    overall: number
    amount: number
    date: number
    merchant: number
    category: number
  }
  metadata: {
    processingTime: number
    imageSize: number
    model: string
    rawResponse: string
  }
}

export interface ReceiptItem {
  name: string
  quantity: number | null
  unitPrice: number | null
  totalPrice: number | null
  category: string | null
}

export interface ExtractionOptions {
  enhanceImage: boolean
  includeItems: boolean
  language: 'es' | 'en'
  strictMode: boolean // Requiere mayor confianza para validar datos
}

const DEFAULT_OPTIONS: ExtractionOptions = {
  enhanceImage: true,
  includeItems: true,
  language: 'es',
  strictMode: false
}

export class ReceiptExtractor {
  private openai: OpenAI
  private model: string

  constructor() {
    if (!process.env.OPENAI_API_KEY) {
      throw new Error('OPENAI_API_KEY is required for receipt extraction')
    }

    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    })

    this.model = process.env.AI_MODEL || 'gpt-4o'
  }

  /**
   * Extrae datos de una factura/recibo desde una imagen
   */
  async extractFromImage(
    imageBuffer: Buffer,
    options: Partial<ExtractionOptions> = {}
  ): Promise<ExtractedReceiptData> {
    const startTime = Date.now()
    const config = { ...DEFAULT_OPTIONS, ...options }

    try {
      // 1. Preprocesar imagen si es necesario
      let processedBuffer = imageBuffer
      let imageMetadata: any = {}

      if (config.enhanceImage) {
        const optimized = await imageProcessor.optimizeForAI(imageBuffer)
        processedBuffer = optimized.buffer
        imageMetadata = optimized.metadata
      }

      // 2. Convertir imagen a base64
      const base64Image = processedBuffer.toString('base64')
      const mimeType = this.detectMimeType(processedBuffer)

      // 3. Preparar prompt especializado
      const prompt = this.buildExtractionPrompt(config)

      // 4. Llamar a OpenAI Vision API
      const response = await this.openai.chat.completions.create({
        model: this.model,
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: prompt
              },
              {
                type: 'image_url',
                image_url: {
                  url: `data:${mimeType};base64,${base64Image}`,
                  detail: 'high'
                }
              }
            ]
          }
        ],
        max_tokens: 1500,
        temperature: 0.1, // Baja temperatura para consistencia
      })

      // 5. Procesar respuesta
      const rawResponse = response.choices[0]?.message?.content || ''
      const extractedData = this.parseAIResponse(rawResponse, config)

      // 6. Calcular métricas y metadatos
      const processingTime = Date.now() - startTime
      
      const result: ExtractedReceiptData = {
        ...extractedData,
        metadata: {
          processingTime,
          imageSize: processedBuffer.length,
          model: this.model,
          rawResponse
        }
      }

      // 7. Validar confianza si está en modo estricto
      if (config.strictMode && result.confidence.overall < 0.8) {
        throw new Error(`Confianza muy baja: ${result.confidence.overall}. Intenta con una imagen más clara.`)
      }

      return result

    } catch (error) {
      console.error('Error extracting receipt data:', error)
      throw new Error(`Error procesando factura: ${error instanceof Error ? error.message : 'Error desconocido'}`)
    }
  }

  /**
   * Extrae datos de múltiples páginas (para PDFs convertidos)
   */
  async extractFromMultipleImages(
    imageBuffers: Buffer[],
    options: Partial<ExtractionOptions> = {}
  ): Promise<ExtractedReceiptData[]> {
    const results: ExtractedReceiptData[] = []

    for (let i = 0; i < imageBuffers.length; i++) {
      try {
        const result = await this.extractFromImage(imageBuffers[i], options)
        results.push(result)
      } catch (error) {
        console.error(`Error processing page ${i + 1}:`, error)
        // Continuar con las siguientes páginas
      }
    }

    return results
  }

  // Métodos privados

  private buildExtractionPrompt(options: ExtractionOptions): string {
    const language = options.language === 'es' ? 'español' : 'English'
    
    const basePrompt = `Analiza esta imagen de factura/recibo de ${COUNTRY} y extrae la siguiente información en formato JSON válido.
    
IMPORTANTE: Responde ÚNICAMENTE con el JSON, sin texto adicional.

Estructura JSON requerida:
{
  "amount": number (total de la factura, solo números),
  "currency": string (código de moneda como "UYU", "USD", "EUR", etc. - por defecto "${CURRENCY}"),
  "date": string (fecha en formato ISO 8601, ej: "2024-01-15T00:00:00Z"),
  "merchant": string (nombre del establecimiento/comercio),
  "items": [
    {
      "name": string,
      "quantity": number,
      "unitPrice": number,
      "totalPrice": number,
      "category": string
    }
  ],
  "category": string (categoría principal: "alimentacion", "transporte", "salud", "educacion", "entretenimiento", "servicios", "compras", "hogar", "otros"),
  "confidence": {
    "overall": number (0.0 a 1.0),
    "amount": number (0.0 a 1.0),
    "date": number (0.0 a 1.0),
    "merchant": number (0.0 a 1.0),
    "category": number (0.0 a 1.0)
  }
}

Reglas de extracción:
1. Si no encuentras un dato, usa null
2. Para currency, usa el código ISO (UYU para pesos uruguayos, USD para dólares, EUR para euros, etc.)
3. Para dates, convierte a formato ISO 8601
4. Para amounts, extrae solo números (sin símbolos de moneda)
5. Para categorías, usa una de las categorías predefinidas
6. Asigna confidence basado en qué tan claro está cada dato en la imagen
7. ${options.includeItems ? 'Incluye todos los artículos detectados' : 'No incluyas artículos individuales, solo el total'}

Responde en ${language} para los textos extraídos.`

    return basePrompt
  }

  private parseAIResponse(rawResponse: string, options: ExtractionOptions): Omit<ExtractedReceiptData, 'metadata'> {
    try {
      // Limpiar respuesta si viene con texto adicional
      let jsonText = rawResponse.trim()
      
      // Buscar JSON en la respuesta
      const jsonMatch = jsonText.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        jsonText = jsonMatch[0]
      }

      const parsed = JSON.parse(jsonText)

      // Validar y limpiar datos
      return {
        amount: this.parseAmount(parsed.amount),
        currency: this.parseCurrency(parsed.currency),
        date: this.parseDate(parsed.date),
        merchant: this.parseMerchant(parsed.merchant),
        items: this.parseItems(parsed.items || []),
        category: this.parseCategory(parsed.category),
        confidence: this.parseConfidence(parsed.confidence)
      }

    } catch (error) {
      console.error('Error parsing AI response:', error)
      console.error('Raw response:', rawResponse)
      
      // Retornar datos por defecto con baja confianza
      return {
        amount: null,
        currency: 'EUR',
        date: null,
        merchant: null,
        items: [],
        category: 'otros',
        confidence: {
          overall: 0.1,
          amount: 0.1,
          date: 0.1,
          merchant: 0.1,
          category: 0.1
        }
      }
    }
  }

  private parseAmount(amount: any): number | null {
    if (typeof amount === 'number' && amount > 0) {
      return Math.round(amount * 100) / 100 // Redondear a 2 decimales
    }
    
    if (typeof amount === 'string') {
      const cleaned = amount.replace(/[^\d.,]/g, '').replace(/,/g, '.')
      const parsed = parseFloat(cleaned)
      return isNaN(parsed) ? null : Math.round(parsed * 100) / 100
    }
    
    return null
  }

  private parseCurrency(currency: any): string {
    if (typeof currency === 'string' && currency.length >= 2) {
      return currency.toUpperCase().substring(0, 3)
    }
    return CURRENCY // Default para Uruguay (MVP)
  }

  private parseDate(date: any): Date | null {
    if (!date) return null
    
    try {
      const parsed = new Date(date)
      return isNaN(parsed.getTime()) ? null : parsed
    } catch {
      return null
    }
  }

  private parseMerchant(merchant: any): string | null {
    if (typeof merchant === 'string' && merchant.trim().length > 0) {
      return merchant.trim().substring(0, 100) // Limitar longitud
    }
    return null
  }

  private parseItems(items: any[]): ReceiptItem[] {
    if (!Array.isArray(items)) return []
    
    return items.map(item => ({
      name: typeof item.name === 'string' ? item.name : '',
      quantity: typeof item.quantity === 'number' ? item.quantity : null,
      unitPrice: this.parseAmount(item.unitPrice),
      totalPrice: this.parseAmount(item.totalPrice),
      category: this.parseCategory(item.category)
    })).filter(item => item.name.length > 0)
  }

  private parseCategory(category: any): string | null {
    if (typeof category !== 'string') return 'otros'
    
    const validCategories = [
      'alimentacion', 'transporte', 'salud', 'educacion', 
      'entretenimiento', 'servicios', 'compras', 'hogar', 'otros'
    ]
    
    const normalized = category.toLowerCase().trim()
    return validCategories.includes(normalized) ? normalized : 'otros'
  }

  private parseConfidence(confidence: any): ExtractedReceiptData['confidence'] {
    const defaultConf = { overall: 0.5, amount: 0.5, date: 0.5, merchant: 0.5, category: 0.5 }
    
    if (!confidence || typeof confidence !== 'object') {
      return defaultConf
    }

    return {
      overall: this.clampConfidence(confidence.overall),
      amount: this.clampConfidence(confidence.amount),
      date: this.clampConfidence(confidence.date),
      merchant: this.clampConfidence(confidence.merchant),
      category: this.clampConfidence(confidence.category)
    }
  }

  private clampConfidence(value: any): number {
    if (typeof value !== 'number') return 0.5
    return Math.max(0, Math.min(1, value))
  }

  private detectMimeType(buffer: Buffer): string {
    // Detección básica por magic bytes
    if (buffer[0] === 0xFF && buffer[1] === 0xD8) return 'image/jpeg'
    if (buffer[0] === 0x89 && buffer[1] === 0x50) return 'image/png'
    if (buffer[0] === 0x47 && buffer[1] === 0x49) return 'image/gif'
    if (buffer[0] === 0x52 && buffer[1] === 0x49) return 'image/webp'
    
    return 'image/jpeg' // Default
  }
}

// Instancia singleton
export const receiptExtractor = new ReceiptExtractor()

// Funciones auxiliares

/**
 * Valida si los datos extraídos son confiables
 */
export function isExtractionReliable(data: ExtractedReceiptData, threshold: number = 0.7): boolean {
  return data.confidence.overall >= threshold && data.amount !== null
}

/**
 * Formatea los datos extraídos para mostrar al usuario
 */
export function formatExtractedData(data: ExtractedReceiptData): {
  summary: string
  details: string[]
  warnings: string[]
} {
  const summary = `${data.merchant || 'Comercio desconocido'} - ${
    data.amount ? `${data.amount.toFixed(2)} ${data.currency}` : 'Monto no detectado'
  }`

  const details: string[] = []
  if (data.date) {
    details.push(`Fecha: ${data.date.toLocaleDateString('es-ES')}`)
  }
  if (data.category) {
    details.push(`Categoría: ${data.category}`)
  }
  if (data.items.length > 0) {
    details.push(`Artículos: ${data.items.length} detectados`)
  }

  const warnings: string[] = []
  if (data.confidence.overall < 0.7) {
    warnings.push('Confianza baja en los datos extraídos')
  }
  if (!data.amount) {
    warnings.push('No se pudo detectar el monto total')
  }
  if (!data.date) {
    warnings.push('No se pudo detectar la fecha')
  }

  return { summary, details, warnings }
}
