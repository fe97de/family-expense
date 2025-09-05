'use client'

import { createContext, useContext, useState } from 'react'

export interface ExpenseSyncContextType {
  refreshExpenses: () => void
  lastUpdated: number
}

const ExpenseSyncContext = createContext<ExpenseSyncContextType | null>(null)

export function ExpenseSyncProvider({ children }: { children: React.ReactNode }) {
  const [lastUpdated, setLastUpdated] = useState(Date.now())

  const refreshExpenses = () => {
    console.log('[ExpenseSyncProvider] Refrescando gastos globalmente')
    setLastUpdated(Date.now())
  }

  return (
    <ExpenseSyncContext.Provider value={{ refreshExpenses, lastUpdated }}>
      {children}
    </ExpenseSyncContext.Provider>
  )
}

export function useExpenseSyncContext() {
  const context = useContext(ExpenseSyncContext)
  if (!context) {
    throw new Error('useExpenseSyncContext debe usarse dentro de ExpenseSyncProvider')
  }
  return context
}
