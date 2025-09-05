import type { Metadata } from 'next'
import { GeistSans } from 'geist/font/sans'
import { GeistMono } from 'geist/font/mono'
import { Analytics } from '@vercel/analytics/next'
import { ClientAuthProvider } from '@/components/client-auth-provider'
import { ThemeProvider } from '@/components/theme-provider'
import { ExpenseSyncProvider } from '@/contexts/expense-sync-context'
import { Toaster } from 'sonner'
import './globals.css'

export const metadata: Metadata = {
  title: 'FamilyExpense - Control de Gastos Familiares',
  description: 'Controla los gastos de tu familia con inteligencia artificial',
  keywords: 'gastos, familia, finanzas, presupuesto, control',
  authors: [{ name: 'FamilyExpense Team' }],
  creator: 'FamilyExpense',
  publisher: 'FamilyExpense',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body className={`${GeistSans.variable} ${GeistMono.variable} font-sans antialiased`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
          suppressHydrationWarning
        >
          <ClientAuthProvider>
            <ExpenseSyncProvider>
              {children}
            </ExpenseSyncProvider>
          </ClientAuthProvider>
          <Toaster richColors position="top-right" />
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  )
}
