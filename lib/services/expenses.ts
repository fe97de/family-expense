import { createClient } from '@/lib/supabase/client'
import type { 
  Database, 
  Expense, 
  NewExpense, 
  UpdateExpense, 
  ExpenseWithCategory 
} from '@/lib/types/database'

export class ExpensesService {
  private supabase

  constructor() {
    this.supabase = createClient()
  }

  // Obtener gastos de una familia con paginación y filtros
  async getExpenses(familyId: string, options?: {
    page?: number
    limit?: number
    categoryId?: string
    userId?: string
    startDate?: string
    endDate?: string
    search?: string
  }) {
    try {
      let query = this.supabase
        .from('expenses')
        .select(`
          *,
          expense_categories (
            id,
            name,
            type,
            color,
            icon
          ),
          profiles (
            id,
            full_name,
            email,
            avatar_url
          )
        `)
        .eq('family_id', familyId)
        .order('expense_date', { ascending: false })
        .order('created_at', { ascending: false })

      // Aplicar filtros
      if (options?.categoryId) {
        query = query.eq('category_id', options.categoryId)
      }

      if (options?.userId) {
        query = query.eq('user_id', options.userId)
      }

      if (options?.startDate) {
        query = query.gte('expense_date', options.startDate)
      }

      if (options?.endDate) {
        query = query.lte('expense_date', options.endDate)
      }

      if (options?.search) {
        query = query.textSearch('title,description', options.search)
      }

      // Paginación
      const limit = options?.limit || 10
      const page = options?.page || 1
      const from = (page - 1) * limit
      const to = from + limit - 1

      query = query.range(from, to)

      const { data, error, count } = await query

      if (error) {
        console.error('Error fetching expenses:', error)
        return { expenses: [], total: 0, error }
      }

      return { 
        expenses: data as ExpenseWithCategory[], 
        total: count || 0, 
        error: null 
      }
    } catch (error) {
      console.error('Unexpected error fetching expenses:', error)
      return { expenses: [], total: 0, error }
    }
  }

  // Obtener un gasto específico
  async getExpense(id: string) {
    try {
      const { data, error } = await this.supabase
        .from('expenses')
        .select(`
          *,
          expense_categories (
            id,
            name,
            type,
            color,
            icon
          ),
          profiles (
            id,
            full_name,
            email,
            avatar_url
          )
        `)
        .eq('id', id)
        .single()

      if (error) {
        console.error('Error fetching expense:', error)
        return { expense: null, error }
      }

      return { expense: data as ExpenseWithCategory, error: null }
    } catch (error) {
      console.error('Unexpected error fetching expense:', error)
      return { expense: null, error }
    }
  }

  // Obtener o crear categoría por tipo
  async getOrCreateCategoryByType(familyId: string, categoryType: string) {
    try {
      // Intentar obtener la categoría existente
      const { data: existingCategory, error: fetchError } = await this.supabase
        .from('expense_categories')
        .select('id, name, type, color, icon')
        .eq('family_id', familyId)
        .eq('type', categoryType)
        .eq('is_active', true)
        .limit(1)
        .single()

      if (existingCategory && !fetchError) {
        return { category: existingCategory, error: null }
      }

      // Si no existe, crear una nueva categoría
      const categoryConfig = {
        alimentacion: { name: 'Alimentación', color: '#10B981', icon: 'utensils' },
        transporte: { name: 'Transporte', color: '#3B82F6', icon: 'car' },
        servicios: { name: 'Servicios', color: '#8B5CF6', icon: 'settings' },
        entretenimiento: { name: 'Entretenimiento', color: '#F59E0B', icon: 'film' },
        salud: { name: 'Salud', color: '#EF4444', icon: 'heart' },
        educacion: { name: 'Educación', color: '#06B6D4', icon: 'book' },
        ropa: { name: 'Ropa', color: '#EC4899', icon: 'shirt' },
        hogar: { name: 'Hogar', color: '#84CC16', icon: 'home' },
        otros: { name: 'Otros', color: '#6B7280', icon: 'package' }
      }

      const config = categoryConfig[categoryType as keyof typeof categoryConfig] || categoryConfig.otros

      const { data: newCategory, error: createError } = await this.supabase
        .from('expense_categories')
        .insert([{
          family_id: familyId,
          name: config.name,
          type: categoryType as any,
          color: config.color,
          icon: config.icon,
          is_active: true
        }])
        .select('id, name, type, color, icon')
        .single()

      if (createError) {
        console.error('Error creating category:', createError)
        return { category: null, error: createError }
      }

      return { category: newCategory, error: null }
    } catch (error) {
      console.error('Unexpected error getting/creating category:', error)
      return { category: null, error }
    }
  }

  // Crear un nuevo gasto
  async createExpense(expenseData: Omit<NewExpense, 'category_id'> & { category?: string }) {
    try {
      let categoryId = null
      
      // Si se proporciona una categoría, obtenerla o crearla
      if (expenseData.category && expenseData.family_id) {
        const { category, error: categoryError } = await this.getOrCreateCategoryByType(
          expenseData.family_id, 
          expenseData.category
        )
        
        if (categoryError) {
          console.warn('Warning: could not create category:', categoryError)
          // Continuar sin categoría si hay error
        } else if (category) {
          categoryId = category.id
        }
      }

      // Preparar datos del gasto
      const { category, ...expense } = expenseData
      const finalExpense: NewExpense = {
        ...expense,
        category_id: categoryId
      }

      const { data, error } = await this.supabase
        .from('expenses')
        .insert([finalExpense])
        .select(`
          *,
          expense_categories (
            id,
            name,
            type,
            color,
            icon
          ),
          profiles (
            id,
            full_name,
            email,
            avatar_url
          )
        `)
        .single()

      if (error) {
        console.error('Error creating expense:', error)
        return { expense: null, error }
      }

      return { expense: data as ExpenseWithCategory, error: null }
    } catch (error) {
      console.error('Unexpected error creating expense:', error)
      return { expense: null, error }
    }
  }

  // Actualizar un gasto
  async updateExpense(id: string, updates: UpdateExpense) {
    try {
      const { data, error } = await this.supabase
        .from('expenses')
        .update(updates)
        .eq('id', id)
        .select(`
          *,
          expense_categories (
            id,
            name,
            type,
            color,
            icon
          ),
          profiles (
            id,
            full_name,
            email,
            avatar_url
          )
        `)
        .single()

      if (error) {
        console.error('Error updating expense:', error)
        return { expense: null, error }
      }

      return { expense: data as ExpenseWithCategory, error: null }
    } catch (error) {
      console.error('Unexpected error updating expense:', error)
      return { expense: null, error }
    }
  }

  // Eliminar un gasto
  async deleteExpense(id: string) {
    try {
      const { error } = await this.supabase
        .from('expenses')
        .delete()
        .eq('id', id)

      if (error) {
        console.error('Error deleting expense:', error)
        return { error }
      }

      return { error: null }
    } catch (error) {
      console.error('Unexpected error deleting expense:', error)
      return { error }
    }
  }

  // Obtener estadísticas de gastos
  async getExpenseStats(familyId: string, options?: {
    startDate?: string
    endDate?: string
    categoryId?: string
    userId?: string
  }) {
    try {
      let query = this.supabase
        .from('expenses')
        .select('amount, expense_date, category_id, user_id')
        .eq('family_id', familyId)

      // Aplicar filtros
      if (options?.startDate) {
        query = query.gte('expense_date', options.startDate)
      }

      if (options?.endDate) {
        query = query.lte('expense_date', options.endDate)
      }

      if (options?.categoryId) {
        query = query.eq('category_id', options.categoryId)
      }

      if (options?.userId) {
        query = query.eq('user_id', options.userId)
      }

      const { data, error } = await query

      if (error) {
        console.error('Error fetching expense stats:', error)
        return { stats: null, error }
      }

      // Calcular estadísticas
      const total = data.reduce((sum, expense) => sum + expense.amount, 0)
      const count = data.length
      const average = count > 0 ? total / count : 0

      // Agrupar por fecha para tendencias
      const byDate = data.reduce((acc, expense) => {
        const date = expense.expense_date
        acc[date] = (acc[date] || 0) + expense.amount
        return acc
      }, {} as Record<string, number>)

      // Agrupar por categoría
      const byCategory = data.reduce((acc, expense) => {
        const categoryId = expense.category_id || 'sin-categoria'
        acc[categoryId] = (acc[categoryId] || 0) + expense.amount
        return acc
      }, {} as Record<string, number>)

      // Agrupar por usuario
      const byUser = data.reduce((acc, expense) => {
        const userId = expense.user_id
        acc[userId] = (acc[userId] || 0) + expense.amount
        return acc
      }, {} as Record<string, number>)

      return {
        stats: {
          total,
          count,
          average,
          byDate,
          byCategory,
          byUser
        },
        error: null
      }
    } catch (error) {
      console.error('Unexpected error fetching expense stats:', error)
      return { stats: null, error }
    }
  }

  // Obtener gastos recientes
  async getRecentExpenses(familyId: string, limit: number = 5) {
    try {
      const { data, error } = await this.supabase
        .from('expenses')
        .select(`
          *,
          expense_categories (
            id,
            name,
            type,
            color,
            icon
          ),
          profiles (
            id,
            full_name,
            email,
            avatar_url
          )
        `)
        .eq('family_id', familyId)
        .order('created_at', { ascending: false })
        .limit(limit)

      if (error) {
        console.error('Error fetching recent expenses:', error)
        return { expenses: [], error }
      }

      return { expenses: data as ExpenseWithCategory[], error: null }
    } catch (error) {
      console.error('Unexpected error fetching recent expenses:', error)
      return { expenses: [], error }
    }
  }

  // Duplicar un gasto
  async duplicateExpense(id: string) {
    try {
      // Obtener el gasto original
      const { expense, error: fetchError } = await this.getExpense(id)
      
      if (fetchError || !expense) {
        return { expense: null, error: fetchError || new Error('Gasto no encontrado') }
      }

      // Crear copia del gasto
      const { expense_categories, profiles, ...expenseData } = expense
      const newExpense: NewExpense = {
        ...expenseData,
        id: undefined, // Generar nuevo ID
        title: `${expenseData.title} (copia)`,
        expense_date: new Date().toISOString().split('T')[0], // Fecha actual
        created_at: undefined,
        updated_at: undefined
      }

      return this.createExpense(newExpense)
    } catch (error) {
      console.error('Unexpected error duplicating expense:', error)
      return { expense: null, error }
    }
  }
}

// Instancia singleton del servicio
export const expensesService = new ExpensesService()

// Funciones wrapper para facilitar el uso
export const createExpense = (expense: Omit<NewExpense, 'category_id'> & { category?: string }) => expensesService.createExpense(expense)
export const getOrCreateCategoryByType = (familyId: string, categoryType: string) => expensesService.getOrCreateCategoryByType(familyId, categoryType)
export const getExpenses = (familyId: string, options?: any) => expensesService.getExpenses(familyId, options)
export const getExpense = (id: string) => expensesService.getExpense(id)
export const updateExpense = (id: string, updates: UpdateExpense) => expensesService.updateExpense(id, updates)
export const deleteExpense = (id: string) => expensesService.deleteExpense(id)
export const getExpenseStats = (familyId: string, options?: any) => expensesService.getExpenseStats(familyId, options)
export const getRecentExpenses = (familyId: string, limit?: number) => expensesService.getRecentExpenses(familyId, limit)
export const duplicateExpense = (id: string) => expensesService.duplicateExpense(id)
