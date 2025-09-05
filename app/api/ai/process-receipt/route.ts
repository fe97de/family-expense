import { NextRequest, NextResponse } from 'next/server'
import { receiptExtractor, formatExtractedData, isExtractionReliable } from '@/lib/ai/receipt-extractor'
import { imageProcessor, fileToBuffer, isValidImageFile } from '@/lib/ai/image-processor'
import { createClient } from '@/lib/supabase/server'
import { checkRateLimit, sanitizeInput } from '@/lib/security'

// Configuración para archivos grandes
export const runtime = 'nodejs'
export const maxDuration = 30 // 30 segundos máximo

export async function POST(request: NextRequest) {
  try {
    // 1. Verificar rate limiting
    const rateLimited = await checkRateLimit(request, 'ai-processing', 3, 60000) // 3 requests por minuto
    if (!rateLimited) {
      return NextResponse.json(
        { error: 'Demasiadas solicitudes. Intenta de nuevo en unos momentos.' },
        { status: 429 }
      )
    }

    // 2. Verificar autenticación
    const supabase = createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Usuario no autenticado' },
        { status: 401 }
      )
    }

    // 3. Procesar el archivo subido
    const formData = await request.formData()
    const file = formData.get('file') as File
    const enhanceImage = formData.get('enhance') === 'true'
    const strictMode = formData.get('strict') === 'true'

    if (!file) {
      return NextResponse.json(
        { error: 'No se proporcionó ningún archivo' },
        { status: 400 }
      )
    }

    // 4. Validar archivo
    if (!isValidImageFile(file)) {
      return NextResponse.json(
        { error: 'Tipo de archivo no válido o muy grande. Usa JPG, PNG, WebP o PDF (máx 5MB)' },
        { status: 400 }
      )
    }

    console.log(`[AI Processing] Usuario ${user.id} procesando factura: ${file.name} (${file.size} bytes)`)

    // 5. Convertir archivo a buffer
    const imageBuffer = await fileToBuffer(file)

    // 6. Procesar con AI
    const extractedData = await receiptExtractor.extractFromImage(imageBuffer, {
      enhanceImage,
      strictMode,
      language: 'es',
      includeItems: true
    })

    // 7. Formatear datos para respuesta
    const formattedData = formatExtractedData(extractedData)
    const isReliable = isExtractionReliable(extractedData)

    // 8. Log de resultados para monitoreo
    console.log(`[AI Processing] Resultado: ${extractedData.confidence.overall.toFixed(2)} confianza, ${extractedData.metadata.processingTime}ms`)

    // 9. Preparar respuesta
    const response = {
      success: true,
      data: {
        // Datos principales extraídos
        amount: extractedData.amount,
        currency: extractedData.currency,
        date: extractedData.date?.toISOString(),
        merchant: extractedData.merchant,
        category: extractedData.category,
        items: extractedData.items,
        
        // Métricas de confianza
        confidence: extractedData.confidence,
        isReliable,
        
        // Datos formateados para UI
        formatted: formattedData,
        
        // Metadatos (sin respuesta raw por tamaño)
        metadata: {
          processingTime: extractedData.metadata.processingTime,
          imageSize: extractedData.metadata.imageSize,
          model: extractedData.metadata.model
        }
      }
    }

    return NextResponse.json(response)

  } catch (error) {
    console.error('[AI Processing] Error:', error)
    
    // Manejar diferentes tipos de errores
    if (error instanceof Error) {
      if (error.message.includes('OPENAI_API_KEY')) {
        return NextResponse.json(
          { error: 'Servicio de AI no configurado correctamente' },
          { status: 500 }
        )
      }
      
      if (error.message.includes('Confianza muy baja')) {
        return NextResponse.json(
          { error: error.message },
          { status: 422 }
        )
      }
      
      if (error.message.includes('imagen')) {
        return NextResponse.json(
          { error: 'Error procesando la imagen. Asegúrate de que sea una factura clara.' },
          { status: 400 }
        )
      }
    }

    return NextResponse.json(
      { error: 'Error interno del servidor procesando la factura' },
      { status: 500 }
    )
  }
}

// Endpoint para obtener información sobre límites y configuración
export async function GET(request: NextRequest) {
  try {
    const supabase = createClient()
    const { data: { user }, error } = await supabase.auth.getUser()
    
    if (error || !user) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    return NextResponse.json({
      limits: {
        maxFileSize: '5MB',
        supportedFormats: ['JPEG', 'PNG', 'WebP'],
        rateLimit: '3 requests per minute',
        maxProcessingTime: '30 seconds'
      },
      features: {
        aiModel: process.env.AI_MODEL || 'gpt-4-vision-preview',
        imageOptimization: true,
        multiLanguage: ['es', 'en'],
        itemExtraction: true,
        confidenceScoring: true
      }
    })

  } catch (error) {
    return NextResponse.json(
      { error: 'Error obteniendo información del servicio' },
      { status: 500 }
    )
  }
}
