'use client'

import { useState, useCallback, useRef } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { toast } from 'sonner'
import { 
  Upload, 
  Camera, 
  FileImage, 
  Loader2, 
  CheckCircle, 
  AlertTriangle, 
  XCircle,
  Sparkles,
  Eye,
  Calendar,
  DollarSign,
  Store,
  Tag,
  Clock
} from 'lucide-react'

interface ExtractedData {
  amount: number | null
  currency: string
  date: string | null
  merchant: string | null
  category: string | null
  items: any[]
  confidence: {
    overall: number
    amount: number
    date: number
    merchant: number
    category: number
  }
  isReliable: boolean
  formatted: {
    summary: string
    details: string[]
    warnings: string[]
  }
  metadata: {
    processingTime: number
    imageSize: number
    model: string
  }
}

interface AIReceiptScannerProps {
  onDataExtracted: (data: ExtractedData) => void
  onCancel: () => void
}

export function AIReceiptScanner({ onDataExtracted, onCancel }: AIReceiptScannerProps) {
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [result, setResult] = useState<ExtractedData | null>(null)
  const [error, setError] = useState<string | null>(null)
  
  // Configuraciones
  const [enhanceImage, setEnhanceImage] = useState(true)
  const [strictMode, setStrictMode] = useState(false)
  
  const fileInputRef = useRef<HTMLInputElement>(null)
  const dropZoneRef = useRef<HTMLDivElement>(null)

  // Manejar selección de archivo
  const handleFileSelect = useCallback((selectedFile: File) => {
    if (!selectedFile) return

    // Validar tipo de archivo
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
    if (!validTypes.includes(selectedFile.type)) {
      toast.error('Tipo de archivo no válido. Usa JPG, PNG o WebP.')
      return
    }

    // Validar tamaño (5MB máximo)
    if (selectedFile.size > 5 * 1024 * 1024) {
      toast.error('Archivo muy grande. Máximo 5MB permitido.')
      return
    }

    setFile(selectedFile)
    setError(null)
    setResult(null)

    // Crear preview
    const reader = new FileReader()
    reader.onload = (e) => {
      setPreview(e.target?.result as string)
    }
    reader.readAsDataURL(selectedFile)

    toast.success(`Archivo cargado: ${selectedFile.name}`)
  }, [])

  // Manejar drop de archivos
  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    const files = Array.from(e.dataTransfer.files)
    if (files.length > 0) {
      handleFileSelect(files[0])
    }
  }, [handleFileSelect])

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
  }, [])

  // Procesar imagen con AI
  const processImage = async () => {
    if (!file) return

    setLoading(true)
    setProgress(0)
    setError(null)

    try {
      // Simular progreso
      const progressInterval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval)
            return 90
          }
          return prev + Math.random() * 15
        })
      }, 500)

      const formData = new FormData()
      formData.append('file', file)
      formData.append('enhance', enhanceImage.toString())
      formData.append('strict', strictMode.toString())

      const response = await fetch('/api/ai/process-receipt', {
        method: 'POST',
        body: formData,
      })

      clearInterval(progressInterval)
      setProgress(100)

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Error procesando la factura')
      }

      const data = await response.json()
      
      if (data.success) {
        setResult(data.data)
        toast.success('¡Factura procesada exitosamente!')
      } else {
        throw new Error(data.error || 'Error desconocido')
      }

    } catch (err) {
      console.error('Error processing receipt:', err)
      setError(err instanceof Error ? err.message : 'Error desconocido')
      toast.error('Error procesando la factura')
      setProgress(0)
    } finally {
      setLoading(false)
    }
  }

  // Usar datos extraídos
  const useExtractedData = () => {
    if (result) {
      onDataExtracted(result)
      toast.success('Datos transferidos al formulario de gasto')
    }
  }

  // Resetear estado
  const reset = () => {
    setFile(null)
    setPreview(null)
    setResult(null)
    setError(null)
    setProgress(0)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="flex items-center justify-center space-x-2">
          <Sparkles className="h-6 w-6 text-emerald-600" />
          <h2 className="text-2xl font-bold text-emerald-900 dark:text-emerald-100">
            Escaneo Inteligente
          </h2>
        </div>
        <p className="text-emerald-600 dark:text-emerald-400">
          Sube una foto de tu factura y extraeremos automáticamente los datos
        </p>
      </div>

      {/* Configuraciones */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">Configuración de Procesamiento</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label className="text-sm font-medium">Mejorar imagen</Label>
              <p className="text-xs text-muted-foreground">
                Optimiza automáticamente la imagen para mejor reconocimiento
              </p>
            </div>
            <Switch
              checked={enhanceImage}
              onCheckedChange={setEnhanceImage}
            />
          </div>
          
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label className="text-sm font-medium">Modo estricto</Label>
              <p className="text-xs text-muted-foreground">
                Requiere mayor confianza para aceptar los datos
              </p>
            </div>
            <Switch
              checked={strictMode}
              onCheckedChange={setStrictMode}
            />
          </div>
        </CardContent>
      </Card>

      {/* Zona de carga */}
      {!file && (
        <Card>
          <CardContent className="p-6">
            <div
              ref={dropZoneRef}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              className="border-2 border-dashed border-emerald-300 dark:border-emerald-700 rounded-lg p-8 text-center hover:border-emerald-400 dark:hover:border-emerald-600 transition-colors cursor-pointer"
              onClick={() => fileInputRef.current?.click()}
            >
              <div className="space-y-4">
                <div className="flex justify-center space-x-2">
                  <Upload className="h-8 w-8 text-emerald-600" />
                  <Camera className="h-8 w-8 text-emerald-500" />
                  <FileImage className="h-8 w-8 text-emerald-600" />
                </div>
                
                <div className="space-y-2">
                  <p className="text-lg font-medium text-emerald-900 dark:text-emerald-100">
                    Arrastra tu factura aquí
                  </p>
                  <p className="text-sm text-emerald-600 dark:text-emerald-400">
                    o haz clic para seleccionar un archivo
                  </p>
                </div>
                
                <div className="flex justify-center space-x-4 text-xs text-muted-foreground">
                  <span>JPG, PNG, WebP</span>
                  <span>•</span>
                  <span>Máx 5MB</span>
                </div>
              </div>
            </div>
            
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/jpg,image/png,image/webp"
              onChange={(e) => {
                const selectedFile = e.target.files?.[0]
                if (selectedFile) {
                  handleFileSelect(selectedFile)
                }
              }}
              className="hidden"
            />
          </CardContent>
        </Card>
      )}

      {/* Preview de la imagen */}
      {file && preview && !result && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Imagen Cargada</span>
              <Button
                variant="outline"
                size="sm"
                onClick={reset}
              >
                Cambiar
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="relative">
              <img
                src={preview}
                alt="Preview"
                className="max-w-full h-auto max-h-64 mx-auto rounded-lg border"
              />
            </div>
            
            <div className="text-sm text-muted-foreground text-center">
              {file.name} • {(file.size / 1024 / 1024).toFixed(2)} MB
            </div>
            
            {/* Botón de procesar */}
            <Button
              onClick={processImage}
              disabled={loading}
              className="w-full bg-emerald-600 hover:bg-emerald-700"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Procesando...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  Extraer Datos con AI
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Barra de progreso */}
      {loading && (
        <Card>
          <CardContent className="p-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span>Procesando con Inteligencia Artificial...</span>
                <span>{Math.round(progress)}%</span>
              </div>
              <Progress value={progress} className="w-full" />
              <p className="text-xs text-muted-foreground text-center">
                Esto puede tomar unos segundos dependiendo del tamaño de la imagen
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Error */}
      {error && (
        <Card className="border-red-200 dark:border-red-800">
          <CardContent className="p-6">
            <div className="flex items-start space-x-3">
              <XCircle className="h-5 w-5 text-red-600 mt-0.5" />
              <div className="space-y-2">
                <h4 className="font-medium text-red-900 dark:text-red-100">
                  Error al procesar la factura
                </h4>
                <p className="text-sm text-red-700 dark:text-red-300">
                  {error}
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setError(null)}
                >
                  Intentar de nuevo
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Resultados */}
      {result && (
        <Card className="border-emerald-200 dark:border-emerald-800">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <CheckCircle className="h-5 w-5 text-emerald-600" />
              <span>Datos Extraídos</span>
              {result.isReliable ? (
                <Badge className="bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200">
                  Alta Confianza
                </Badge>
              ) : (
                <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200">
                  Revisar Datos
                </Badge>
              )}
            </CardTitle>
            <CardDescription>
              {result.formatted.summary}
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-6">
            {/* Datos principales */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="flex items-center space-x-1">
                  <DollarSign className="h-4 w-4" />
                  <span>Monto</span>
                </Label>
                <div className="font-medium">
                  {result.amount ? `${result.amount.toFixed(2)} ${result.currency}` : 'No detectado'}
                </div>
                <div className="text-xs text-muted-foreground">
                  Confianza: {(result.confidence.amount * 100).toFixed(0)}%
                </div>
              </div>
              
              <div className="space-y-2">
                <Label className="flex items-center space-x-1">
                  <Calendar className="h-4 w-4" />
                  <span>Fecha</span>
                </Label>
                <div className="font-medium">
                  {result.date ? new Date(result.date).toLocaleDateString('es-ES') : 'No detectada'}
                </div>
                <div className="text-xs text-muted-foreground">
                  Confianza: {(result.confidence.date * 100).toFixed(0)}%
                </div>
              </div>
              
              <div className="space-y-2">
                <Label className="flex items-center space-x-1">
                  <Store className="h-4 w-4" />
                  <span>Comercio</span>
                </Label>
                <div className="font-medium">
                  {result.merchant || 'No detectado'}
                </div>
                <div className="text-xs text-muted-foreground">
                  Confianza: {(result.confidence.merchant * 100).toFixed(0)}%
                </div>
              </div>
              
              <div className="space-y-2">
                <Label className="flex items-center space-x-1">
                  <Tag className="h-4 w-4" />
                  <span>Categoría</span>
                </Label>
                <div className="font-medium capitalize">
                  {result.category || 'No detectada'}
                </div>
                <div className="text-xs text-muted-foreground">
                  Confianza: {(result.confidence.category * 100).toFixed(0)}%
                </div>
              </div>
            </div>

            {/* Warnings */}
            {result.formatted.warnings.length > 0 && (
              <div className="p-3 bg-yellow-50 dark:bg-yellow-950 rounded-lg">
                <div className="flex items-start space-x-2">
                  <AlertTriangle className="h-4 w-4 text-yellow-600 mt-0.5" />
                  <div className="space-y-1">
                    <h4 className="text-sm font-medium text-yellow-800 dark:text-yellow-200">
                      Advertencias
                    </h4>
                    <ul className="text-sm text-yellow-700 dark:text-yellow-300 space-y-1">
                      {result.formatted.warnings.map((warning, index) => (
                        <li key={index}>• {warning}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* Metadatos */}
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <div className="flex items-center space-x-2">
                <Clock className="h-3 w-3" />
                <span>{result.metadata.processingTime}ms</span>
              </div>
              <div className="flex items-center space-x-2">
                <Eye className="h-3 w-3" />
                <span>Confianza: {(result.confidence.overall * 100).toFixed(0)}%</span>
              </div>
            </div>

            <Separator />

            {/* Botones de acción */}
            <div className="flex space-x-3">
              <Button
                onClick={useExtractedData}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700"
              >
                <CheckCircle className="mr-2 h-4 w-4" />
                Usar Estos Datos
              </Button>
              
              <Button
                variant="outline"
                onClick={reset}
              >
                Escanear Otra
              </Button>
              
              <Button
                variant="outline"
                onClick={onCancel}
              >
                Cancelar
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
