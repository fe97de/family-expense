"use client"

import type React from "react"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Camera, Upload, Loader2, CheckCircle } from "lucide-react"
import { useRouter } from "next/navigation"

interface ExtractedData {
  merchant: string
  amount: number
  date: string
  category: string
  items: string[]
}

export function ScanReceiptForm() {
  const [step, setStep] = useState<"upload" | "processing" | "review">("upload")
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [extractedData, setExtractedData] = useState<ExtractedData | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const router = useRouter()

  const categories = [
    "Alimentación",
    "Transporte",
    "Servicios",
    "Entretenimiento",
    "Salud",
    "Educación",
    "Ropa",
    "Otros",
  ]

  const handleFileSelect = (file: File) => {
    setSelectedFile(file)
    const url = URL.createObjectURL(file)
    setPreviewUrl(url)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    const files = e.dataTransfer.files
    if (files.length > 0 && files[0].type.startsWith("image/")) {
      handleFileSelect(files[0])
    }
  }

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files.length > 0) {
      handleFileSelect(files[0])
    }
  }

  const processWithAI = async () => {
    if (!selectedFile) return

    setIsProcessing(true)
    setStep("processing")

    // Simulate AI processing - replace with real AI integration later
    setTimeout(() => {
      console.log("[v0] Processing receipt with AI:", selectedFile.name)

      // Mock extracted data
      const mockData: ExtractedData = {
        merchant: "Supermercado Central",
        amount: 85.5,
        date: new Date().toISOString().split("T")[0],
        category: "Alimentación",
        items: ["Leche", "Pan", "Frutas", "Verduras"],
      }

      setExtractedData(mockData)
      setIsProcessing(false)
      setStep("review")
    }, 3000)
  }

  const handleSaveExpense = () => {
    if (!extractedData) return

    console.log("[v0] Saving expense:", extractedData)
    // Here you would save to database

    // Redirect back to dashboard
    router.push("/dashboard")
  }

  const resetForm = () => {
    setStep("upload")
    setSelectedFile(null)
    setPreviewUrl(null)
    setExtractedData(null)
    setIsProcessing(false)
  }

  if (step === "processing") {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
          <h3 className="text-lg font-semibold mb-2">Procesando con AI...</h3>
          <p className="text-gray-600 dark:text-gray-400 text-center">
            Estamos analizando tu factura y extrayendo los datos automáticamente
          </p>
        </CardContent>
      </Card>
    )
  }

  if (step === "review" && extractedData) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-green-600" />
            Datos Extraídos - Revisar y Confirmar
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Preview Image */}
          {previewUrl && (
            <div className="flex justify-center">
              <img
                src={previewUrl || "/placeholder.svg"}
                alt="Receipt preview"
                className="max-w-xs max-h-48 object-contain rounded-lg border"
              />
            </div>
          )}

          {/* Extracted Data Form */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="merchant">Comercio</Label>
              <Input
                id="merchant"
                value={extractedData.merchant}
                onChange={(e) => setExtractedData({ ...extractedData, merchant: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="amount">Monto</Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                value={extractedData.amount}
                onChange={(e) => setExtractedData({ ...extractedData, amount: Number.parseFloat(e.target.value) })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="date">Fecha</Label>
              <Input
                id="date"
                type="date"
                value={extractedData.date}
                onChange={(e) => setExtractedData({ ...extractedData, date: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="category">Categoría</Label>
              <Select
                value={extractedData.category}
                onValueChange={(value) => setExtractedData({ ...extractedData, category: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Items */}
          <div className="space-y-2">
            <Label htmlFor="items">Artículos (opcional)</Label>
            <Textarea
              id="items"
              placeholder="Lista de artículos comprados..."
              value={extractedData.items.join(", ")}
              onChange={(e) => setExtractedData({ ...extractedData, items: e.target.value.split(", ") })}
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <Button onClick={handleSaveExpense} className="flex-1 bg-emerald-600 hover:bg-emerald-700">
              Guardar Gasto
            </Button>
            <Button variant="outline" onClick={resetForm}>
              Escanear Otra
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Subir Factura</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Upload Area */}
        <div
          className="border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-lg p-8 text-center hover:border-blue-400 transition-colors cursor-pointer"
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          onClick={() => fileInputRef.current?.click()}
        >
          <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileInput} className="hidden" />

          {previewUrl ? (
            <div className="space-y-4">
              <img
                src={previewUrl || "/placeholder.svg"}
                alt="Preview"
                className="max-w-full max-h-64 object-contain mx-auto rounded-lg"
              />
              <div className="flex items-center justify-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <span className="text-sm font-medium">Imagen cargada correctamente</span>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex justify-center gap-4">
                <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
                  <Camera className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                </div>
                <div className="w-16 h-16 bg-purple-100 dark:bg-purple-900 rounded-full flex items-center justify-center">
                  <Upload className="w-8 h-8 text-purple-600 dark:text-purple-400" />
                </div>
              </div>
              <div>
                <p className="text-lg font-medium mb-2">Arrastra tu factura aquí</p>
                <p className="text-gray-600 dark:text-gray-400">o haz clic para seleccionar desde tu dispositivo</p>
              </div>
            </div>
          )}
        </div>

        {/* Camera Button for Mobile */}
        <div className="grid gap-3 md:grid-cols-2">
          <Button variant="outline" onClick={() => fileInputRef.current?.click()} className="flex items-center gap-2">
            <Upload className="w-4 h-4" />
            Seleccionar Archivo
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              // For mobile devices, this would open camera
              fileInputRef.current?.click()
            }}
            className="flex items-center gap-2"
          >
            <Camera className="w-4 h-4" />
            Tomar Foto
          </Button>
        </div>

        {/* Process Button */}
        {selectedFile && (
          <Button onClick={processWithAI} disabled={isProcessing} className="w-full bg-blue-600 hover:bg-blue-700">
            {isProcessing ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Procesando...
              </>
            ) : (
              "Procesar con AI"
            )}
          </Button>
        )}
      </CardContent>
    </Card>
  )
}
