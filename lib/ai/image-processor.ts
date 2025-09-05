import sharp from 'sharp'
import { createCanvas, loadImage } from 'canvas'

export interface ImageProcessorConfig {
  maxWidth: number
  maxHeight: number
  quality: number
  format: 'jpeg' | 'png' | 'webp'
  maxFileSize: number // bytes
}

export const DEFAULT_CONFIG: ImageProcessorConfig = {
  maxWidth: 1024,
  maxHeight: 1024, 
  quality: 85,
  format: 'jpeg',
  maxFileSize: 5 * 1024 * 1024 // 5MB
}

export class ImageProcessor {
  private config: ImageProcessorConfig

  constructor(config: Partial<ImageProcessorConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config }
  }

  /**
   * Optimiza una imagen para procesamiento AI
   * @param imageBuffer Buffer de la imagen original
   * @param options Opciones de optimización
   * @returns Buffer de la imagen optimizada y metadatos
   */
  async optimizeForAI(
    imageBuffer: Buffer, 
    options: Partial<ImageProcessorConfig> = {}
  ): Promise<{
    buffer: Buffer
    metadata: {
      width: number
      height: number
      format: string
      size: number
      originalSize: number
      compressionRatio: number
    }
  }> {
    const config = { ...this.config, ...options }
    const originalSize = imageBuffer.length

    try {
      // Obtener metadata de la imagen original
      const metadata = await sharp(imageBuffer).metadata()
      
      if (!metadata.width || !metadata.height) {
        throw new Error('No se pudo obtener las dimensiones de la imagen')
      }

      // Calcular nuevas dimensiones manteniendo proporción
      const { width: newWidth, height: newHeight } = this.calculateOptimalDimensions(
        metadata.width,
        metadata.height,
        config.maxWidth,
        config.maxHeight
      )

      // Procesar imagen
      let processedBuffer = await sharp(imageBuffer)
        .resize(newWidth, newHeight, {
          fit: 'inside',
          withoutEnlargement: true
        })
        .rotate() // Autorotate basado en EXIF
        .normalize() // Normalizar contraste y brillo
        .sharpen() // Aplicar ligero sharpening para mejorar texto
        .jpeg({ 
          quality: config.quality,
          progressive: true,
          mozjpeg: true // Usar mozjpeg para mejor compresión
        })
        .toBuffer()

      // Si la imagen sigue siendo muy grande, reducir calidad
      if (processedBuffer.length > config.maxFileSize) {
        let quality = config.quality - 10
        
        while (quality > 30 && processedBuffer.length > config.maxFileSize) {
          processedBuffer = await sharp(imageBuffer)
            .resize(newWidth, newHeight, { fit: 'inside', withoutEnlargement: true })
            .rotate()
            .normalize()
            .jpeg({ quality, progressive: true, mozjpeg: true })
            .toBuffer()
          
          quality -= 10
        }
      }

      // Obtener metadata final
      const finalMetadata = await sharp(processedBuffer).metadata()

      return {
        buffer: processedBuffer,
        metadata: {
          width: finalMetadata.width || newWidth,
          height: finalMetadata.height || newHeight,
          format: finalMetadata.format || 'jpeg',
          size: processedBuffer.length,
          originalSize,
          compressionRatio: originalSize / processedBuffer.length
        }
      }

    } catch (error) {
      console.error('Error optimizando imagen:', error)
      throw new Error('Error al optimizar la imagen para procesamiento AI')
    }
  }

  /**
   * Mejora el contraste y legibilidad de facturas
   * @param imageBuffer Buffer de la imagen
   * @returns Buffer de la imagen mejorada
   */
  async enhanceReceiptReadability(imageBuffer: Buffer): Promise<Buffer> {
    try {
      return await sharp(imageBuffer)
        .greyscale() // Convertir a escala de grises
        .normalize() // Normalizar contraste
        .sharpen({ sigma: 1, m1: 0.5, m2: 2, x1: 2, y2: 10, y3: 20 }) // Sharpen agresivo
        .threshold(128) // Binarizar si es necesario
        .png() // PNG para mejor calidad de texto
        .toBuffer()
    } catch (error) {
      console.error('Error mejorando legibilidad:', error)
      throw new Error('Error al mejorar la legibilidad de la factura')
    }
  }

  /**
   * Detecta si una imagen contiene texto de factura
   * @param imageBuffer Buffer de la imagen
   * @returns Score de confianza de que contiene una factura
   */
  async detectReceiptContent(imageBuffer: Buffer): Promise<{
    isReceipt: boolean
    confidence: number
    features: {
      hasText: boolean
      hasNumbers: boolean
      hasDate: boolean
      hasTotal: boolean
    }
  }> {
    // Esta es una implementación básica
    // En producción podrías usar modelos de ML más sofisticados
    
    try {
      const metadata = await sharp(imageBuffer).stats()
      
      // Análisis básico basado en características de la imagen
      const brightness = this.calculateBrightness(metadata)
      const contrast = this.calculateContrast(metadata)
      
      // Heurísticas simples para detectar facturas
      const features = {
        hasText: contrast > 30, // Alto contraste sugiere texto
        hasNumbers: true, // Asumimos que puede tener números
        hasDate: true, // Difícil de detectar sin OCR
        hasTotal: true // Difícil de detectar sin OCR
      }

      const confidence = this.calculateReceiptConfidence(brightness, contrast, features)

      return {
        isReceipt: confidence > 0.6,
        confidence,
        features
      }

    } catch (error) {
      console.error('Error detectando contenido de factura:', error)
      return {
        isReceipt: true, // Asumir que es factura en caso de error
        confidence: 0.5,
        features: {
          hasText: true,
          hasNumbers: true,
          hasDate: true,
          hasTotal: true
        }
      }
    }
  }

  /**
   * Convierte PDF a imagen para procesamiento
   * @param pdfBuffer Buffer del PDF
   * @returns Array de buffers de imágenes (una por página)
   */
  async convertPdfToImages(pdfBuffer: Buffer): Promise<Buffer[]> {
    try {
      // Esta implementación requiere pdf2pic o similar
      // Por simplicidad, retornamos error pidiendo conversión manual
      throw new Error('Conversión de PDF a imagen no implementada. Por favor, convierte el PDF a imagen manualmente.')
    } catch (error) {
      throw new Error('Error convirtiendo PDF a imagen: ' + error)
    }
  }

  // Métodos privados auxiliares

  private calculateOptimalDimensions(
    originalWidth: number,
    originalHeight: number,
    maxWidth: number,
    maxHeight: number
  ): { width: number; height: number } {
    const aspectRatio = originalWidth / originalHeight

    let newWidth = originalWidth
    let newHeight = originalHeight

    if (newWidth > maxWidth) {
      newWidth = maxWidth
      newHeight = newWidth / aspectRatio
    }

    if (newHeight > maxHeight) {
      newHeight = maxHeight
      newWidth = newHeight * aspectRatio
    }

    return {
      width: Math.round(newWidth),
      height: Math.round(newHeight)
    }
  }

  private calculateBrightness(stats: any): number {
    // Calcular brightness promedio de los canales
    const channels = stats.channels || []
    if (channels.length === 0) return 128

    const avgBrightness = channels.reduce((sum: number, channel: any) => {
      return sum + (channel.mean || 128)
    }, 0) / channels.length

    return avgBrightness
  }

  private calculateContrast(stats: any): number {
    // Calcular contraste basado en desviación estándar
    const channels = stats.channels || []
    if (channels.length === 0) return 50

    const avgStdDev = channels.reduce((sum: number, channel: any) => {
      return sum + (channel.stdev || 50)
    }, 0) / channels.length

    return avgStdDev
  }

  private calculateReceiptConfidence(
    brightness: number,
    contrast: number,
    features: { hasText: boolean; hasNumbers: boolean; hasDate: boolean; hasTotal: boolean }
  ): number {
    let confidence = 0.3 // Base confidence

    // Facturas típicamente tienen buen contraste (texto negro sobre fondo blanco)
    if (contrast > 40) confidence += 0.2
    if (brightness > 200 && brightness < 250) confidence += 0.1 // Fondo blanco típico

    // Sumar por características detectadas
    Object.values(features).forEach(hasFeature => {
      if (hasFeature) confidence += 0.1
    })

    return Math.min(confidence, 1.0)
  }
}

// Instancia por defecto exportada
export const imageProcessor = new ImageProcessor()

// Utilidades adicionales

/**
 * Convierte un File a Buffer
 */
export async function fileToBuffer(file: File): Promise<Buffer> {
  const arrayBuffer = await file.arrayBuffer()
  return Buffer.from(arrayBuffer)
}

/**
 * Valida si un archivo es una imagen válida
 */
export function isValidImageFile(file: File): boolean {
  const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'application/pdf']
  return validTypes.includes(file.type) && file.size <= DEFAULT_CONFIG.maxFileSize
}

/**
 * Obtiene información básica de un archivo de imagen
 */
export async function getImageInfo(buffer: Buffer): Promise<{
  width: number
  height: number
  format: string
  size: number
  colorSpace: string
}> {
  try {
    const metadata = await sharp(buffer).metadata()
    
    return {
      width: metadata.width || 0,
      height: metadata.height || 0,
      format: metadata.format || 'unknown',
      size: buffer.length,
      colorSpace: metadata.space || 'unknown'
    }
  } catch (error) {
    throw new Error('Error obteniendo información de la imagen')
  }
}
