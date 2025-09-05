'use client'

import { useEffect, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useUserFamily } from './use-user-family'

export interface ExpenseSyncEvents {
  onExpenseCreated: () => void
  onExpenseUpdated: () => void
  onExpenseDeleted: () => void
}

/**
 * Hook para sincronizar datos de gastos entre componentes
 * Útil para refrescar dashboard cuando se agregan gastos desde diferentes fuentes (AI scanner, formulario manual, etc.)
 */
export function useExpenseSync(events?: Partial<ExpenseSyncEvents>) {
  const { family } = useUserFamily()
  const supabase = createClient()
  const eventsRef = useRef(events)

  // Actualizar eventos cuando cambien
  useEffect(() => {
    eventsRef.current = events
  }, [events])

  useEffect(() => {
    if (!family?.id) return

    // Suscribirse a cambios en tiempo real en la tabla de gastos
    const channel = supabase
      .channel(`expenses-${family.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'expenses',
          filter: `family_id=eq.${family.id}`
        },
        (payload) => {
          console.log('[ExpenseSync] Nuevo gasto creado:', payload.new)
          eventsRef.current?.onExpenseCreated?.()
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'expenses',
          filter: `family_id=eq.${family.id}`
        },
        (payload) => {
          console.log('[ExpenseSync] Gasto actualizado:', payload.new)
          eventsRef.current?.onExpenseUpdated?.()
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'DELETE',
          schema: 'public',
          table: 'expenses',
          filter: `family_id=eq.${family.id}`
        },
        (payload) => {
          console.log('[ExpenseSync] Gasto eliminado:', payload.old)
          eventsRef.current?.onExpenseDeleted?.()
        }
      )
      .subscribe()

    return () => {
      console.log('[ExpenseSync] Desuscribiendo del canal de gastos')
      supabase.removeChannel(channel)
    }
  }, [family?.id, supabase])

  return {
    familyId: family?.id || null,
    // Función manual para forzar actualización
    triggerRefresh: () => {
      eventsRef.current?.onExpenseCreated?.()
    }
  }
}

/**
 * Hook simplificado para notificar cuando se crea un gasto
 * Útil para componentes que solo necesitan escuchar creaciones
 */
export function useExpenseCreatedSync(onExpenseCreated: () => void) {
  return useExpenseSync({ onExpenseCreated })
}
