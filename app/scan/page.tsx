import { ScanReceiptForm } from "@/components/scan-receipt-form"
import { DashboardHeader } from "@/components/dashboard-header"

export const metadata = {
  title: 'Escaneo Inteligente de Facturas | Control de Gastos Familiares',
  description: 'Escanea facturas automáticamente con inteligencia artificial y extrae los datos de gastos',
}

export default function ScanPage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <DashboardHeader />

      <main className="container mx-auto px-4 py-6">
        <div className="max-w-2xl mx-auto">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
              Escaneo Inteligente de Facturas
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Usa inteligencia artificial para extraer automáticamente los datos de tus facturas y registrar gastos de forma rápida y precisa
            </p>
          </div>

          <ScanReceiptForm />
        </div>
      </main>
    </div>
  )
}
