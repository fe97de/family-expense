'use client'

import { useEffect, useState } from 'react'
import { AuthProvider } from '@/lib/auth/context'

export function ClientAuthProvider({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    // Durante el SSR y antes del primer render en cliente
    return <div suppressHydrationWarning>{children}</div>
  }

  return <AuthProvider>{children}</AuthProvider>
}
