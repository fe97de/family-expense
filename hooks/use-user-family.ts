'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/lib/auth/context'

interface UserFamily {
  id: string
  name: string
  role: 'admin' | 'parent' | 'child' | 'viewer'
}

export function useUserFamily() {
  const [family, setFamily] = useState<UserFamily | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { user } = useAuth()
  const supabase = createClient()

  useEffect(() => {
    async function fetchUserFamily() {
      if (!user) {
        setLoading(false)
        return
      }

      try {
        // Primero obtener el member
        const { data: memberData, error: memberError } = await supabase
          .from('family_members')
          .select('role, family_id')
          .eq('user_id', user.id)
          .limit(1)
          .single()
          
        if (memberError) {
          if (memberError.code === 'PGRST116') {
            // No hay familia, usuario necesita crear o unirse a una
            setError('Necesitas crear o unirte a una familia')
          } else {
            console.error('Error fetching user family member:', memberError)
            setError('No se pudo obtener información de la familia')
          }
          return
        }
        
        // Luego obtener los datos de la familia
        const { data: familyData, error: familyError } = await supabase
          .from('families')
          .select('id, name')
          .eq('id', memberData.family_id)
          .single()
          
        if (familyError) {
          console.error('Error fetching family data:', familyError)
          setError('No se pudo obtener datos de la familia')
          return
        }
        
        // Combinar los datos
        const data = {
          role: memberData.role,
          families: familyData
        }


        if (data) {
          setFamily({
            id: data.families.id,
            name: data.families.name,
            role: data.role
          })
        }

      } catch (error) {
        console.error('Unexpected error fetching user family:', error)
        setError('Error inesperado obteniendo familia')
      } finally {
        setLoading(false)
      }
    }

    fetchUserFamily()
  }, [user, supabase])

  return { family, loading, error }
}
