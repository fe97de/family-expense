import { ScanReceiptForm } from "@/components/scan-receipt-form"
import { DashboardHeader } from "@/components/dashboard-header"

export default function ScanPage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <DashboardHeader />

      <main className="container mx-auto px-4 py-6">
        <div className="max-w-2xl mx-auto">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">Escanear Factura con AI</h1>
            <p className="text-gray-600 dark:text-gray-400">
              Sube una foto de tu factura y nuestro AI extraerá automáticamente los datos del gasto
            </p>
          </div>

          <ScanReceiptForm />
        </div>
      </main>
    </div>
  )
}
