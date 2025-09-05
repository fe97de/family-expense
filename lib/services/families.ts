import { createClient } from '@/lib/supabase/client'
import type { 
  Database, 
  Family, 
  NewFamily, 
  UpdateFamily,
  FamilyMember,
  NewFamilyMember,
  UpdateFamilyMember,
  FamilyWithMembers,
  FamilyRole
} from '@/lib/types/database'

export class FamiliesService {
  private supabase

  constructor() {
    this.supabase = createClient()
  }

  // Crear una nueva familia (usando la función de la BD)
  async createFamily(name: string, description?: string) {
    try {
      const { data, error } = await this.supabase.rpc('create_family_with_admin', {
        family_name: name,
        family_description: description
      })

      if (error) {
        console.error('Error creating family:', error)
        return { familyId: null, error }
      }

      return { familyId: data, error: null }
    } catch (error) {
      console.error('Unexpected error creating family:', error)
      return { familyId: null, error }
    }
  }

  // Obtener familias del usuario
  async getUserFamilies(userId: string) {
    try {
      const { data, error } = await this.supabase
        .from('family_members')
        .select(`
          id,
          role,
          nickname,
          joined_at,
          families (
            id,
            name,
            description,
            invite_code,
            created_by,
            created_at,
            updated_at
          )
        `)
        .eq('user_id', userId)
        .order('joined_at', { ascending: false })

      if (error) {
        console.error('Error fetching user families:', error)
        return { families: [], error }
      }

      const familiesWithRole = data.map(member => ({
        ...member.families,
        userRole: member.role,
        userNickname: member.nickname,
        joinedAt: member.joined_at
      }))

      return { families: familiesWithRole, error: null }
    } catch (error) {
      console.error('Unexpected error fetching user families:', error)
      return { families: [], error }
    }
  }

  // Obtener una familia específica con miembros
  async getFamily(familyId: string) {
    try {
      const { data, error } = await this.supabase
        .from('families')
        .select(`
          *,
          family_members (
            id,
            role,
            nickname,
            joined_at,
            profiles (
              id,
              email,
              full_name,
              avatar_url
            )
          )
        `)
        .eq('id', familyId)
        .single()

      if (error) {
        console.error('Error fetching family:', error)
        return { family: null, error }
      }

      return { family: data as FamilyWithMembers, error: null }
    } catch (error) {
      console.error('Unexpected error fetching family:', error)
      return { family: null, error }
    }
  }

  // Actualizar familia
  async updateFamily(id: string, updates: UpdateFamily) {
    try {
      const { data, error } = await this.supabase
        .from('families')
        .update(updates)
        .eq('id', id)
        .select()
        .single()

      if (error) {
        console.error('Error updating family:', error)
        return { family: null, error }
      }

      return { family: data as Family, error: null }
    } catch (error) {
      console.error('Unexpected error updating family:', error)
      return { family: null, error }
    }
  }

  // Eliminar familia
  async deleteFamily(id: string) {
    try {
      const { error } = await this.supabase
        .from('families')
        .delete()
        .eq('id', id)

      if (error) {
        console.error('Error deleting family:', error)
        return { error }
      }

      return { error: null }
    } catch (error) {
      console.error('Unexpected error deleting family:', error)
      return { error }
    }
  }

  // Unirse a una familia por código de invitación
  async joinFamilyByCode(inviteCode: string, role: FamilyRole = 'viewer') {
    try {
      const { data, error } = await this.supabase.rpc('join_family_by_invite_code', {
        invite_code: inviteCode,
        user_role: role
      })

      if (error) {
        console.error('Error joining family by code:', error)
        return { success: false, error }
      }

      return { success: data, error: null }
    } catch (error) {
      console.error('Unexpected error joining family by code:', error)
      return { success: false, error }
    }
  }

  // Obtener miembros de una familia
  async getFamilyMembers(familyId: string) {
    try {
      const { data, error } = await this.supabase
        .from('family_members')
        .select(`
          *,
          profiles (
            id,
            email,
            full_name,
            avatar_url,
            phone
          )
        `)
        .eq('family_id', familyId)
        .order('joined_at', { ascending: true })

      if (error) {
        console.error('Error fetching family members:', error)
        return { members: [], error }
      }

      return { members: data, error: null }
    } catch (error) {
      console.error('Unexpected error fetching family members:', error)
      return { members: [], error }
    }
  }

  // Actualizar rol de un miembro
  async updateMemberRole(memberId: string, newRole: FamilyRole) {
    try {
      const { data, error } = await this.supabase
        .from('family_members')
        .update({ role: newRole })
        .eq('id', memberId)
        .select(`
          *,
          profiles (
            id,
            email,
            full_name,
            avatar_url
          )
        `)
        .single()

      if (error) {
        console.error('Error updating member role:', error)
        return { member: null, error }
      }

      return { member: data, error: null }
    } catch (error) {
      console.error('Unexpected error updating member role:', error)
      return { member: null, error }
    }
  }

  // Actualizar nickname de un miembro
  async updateMemberNickname(memberId: string, nickname: string) {
    try {
      const { data, error } = await this.supabase
        .from('family_members')
        .update({ nickname })
        .eq('id', memberId)
        .select(`
          *,
          profiles (
            id,
            email,
            full_name,
            avatar_url
          )
        `)
        .single()

      if (error) {
        console.error('Error updating member nickname:', error)
        return { member: null, error }
      }

      return { member: data, error: null }
    } catch (error) {
      console.error('Unexpected error updating member nickname:', error)
      return { member: null, error }
    }
  }

  // Remover miembro de la familia
  async removeFamilyMember(memberId: string) {
    try {
      const { error } = await this.supabase
        .from('family_members')
        .delete()
        .eq('id', memberId)

      if (error) {
        console.error('Error removing family member:', error)
        return { error }
      }

      return { error: null }
    } catch (error) {
      console.error('Unexpected error removing family member:', error)
      return { error }
    }
  }

  // Salir de una familia
  async leavFamily(familyId: string, userId: string) {
    try {
      const { error } = await this.supabase
        .from('family_members')
        .delete()
        .eq('family_id', familyId)
        .eq('user_id', userId)

      if (error) {
        console.error('Error leaving family:', error)
        return { error }
      }

      return { error: null }
    } catch (error) {
      console.error('Unexpected error leaving family:', error)
      return { error }
    }
  }

  // Regenerar código de invitación
  async regenerateInviteCode(familyId: string) {
    try {
      // Generar nuevo código (esto se hace automáticamente en la BD con el trigger)
      const { data, error } = await this.supabase
        .from('families')
        .update({ invite_code: this.generateInviteCode() })
        .eq('id', familyId)
        .select('invite_code')
        .single()

      if (error) {
        console.error('Error regenerating invite code:', error)
        return { inviteCode: null, error }
      }

      return { inviteCode: data.invite_code, error: null }
    } catch (error) {
      console.error('Unexpected error regenerating invite code:', error)
      return { inviteCode: null, error }
    }
  }

  // Verificar si el usuario es admin de la familia
  async isUserFamilyAdmin(familyId: string, userId: string) {
    try {
      const { data, error } = await this.supabase
        .from('family_members')
        .select('role')
        .eq('family_id', familyId)
        .eq('user_id', userId)
        .single()

      if (error) {
        console.error('Error checking user family role:', error)
        return { isAdmin: false, error }
      }

      return { isAdmin: data.role === 'admin', error: null }
    } catch (error) {
      console.error('Unexpected error checking user family role:', error)
      return { isAdmin: false, error }
    }
  }

  // Obtener estadísticas de la familia
  async getFamilyStats(familyId: string) {
    try {
      // Obtener número de miembros
      const { count: membersCount, error: membersError } = await this.supabase
        .from('family_members')
        .select('*', { count: 'exact', head: true })
        .eq('family_id', familyId)

      // Obtener número de gastos del mes actual
      const currentMonth = new Date().toISOString().slice(0, 7) + '-01'
      const { count: expensesCount, error: expensesError } = await this.supabase
        .from('expenses')
        .select('*', { count: 'exact', head: true })
        .eq('family_id', familyId)
        .gte('expense_date', currentMonth)

      // Obtener total gastado este mes
      const { data: expensesData, error: expensesTotalError } = await this.supabase
        .from('expenses')
        .select('amount')
        .eq('family_id', familyId)
        .gte('expense_date', currentMonth)

      if (membersError || expensesError || expensesTotalError) {
        const error = membersError || expensesError || expensesTotalError
        console.error('Error fetching family stats:', error)
        return { stats: null, error }
      }

      const totalSpent = expensesData?.reduce((sum, expense) => sum + expense.amount, 0) || 0

      return {
        stats: {
          membersCount: membersCount || 0,
          expensesThisMonth: expensesCount || 0,
          totalSpentThisMonth: totalSpent
        },
        error: null
      }
    } catch (error) {
      console.error('Unexpected error fetching family stats:', error)
      return { stats: null, error }
    }
  }

  // Función auxiliar para generar código de invitación
  private generateInviteCode(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
    let result = ''
    for (let i = 0; i < 8; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length))
    }
    return result
  }
}

// Instancia singleton del servicio
export const familiesService = new FamiliesService()
