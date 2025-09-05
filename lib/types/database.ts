export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string
          full_name: string | null
          avatar_url: string | null
          phone: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          full_name?: string | null
          avatar_url?: string | null
          phone?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          full_name?: string | null
          avatar_url?: string | null
          phone?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      families: {
        Row: {
          id: string
          name: string
          description: string | null
          invite_code: string
          created_by: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          invite_code?: string
          created_by: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          invite_code?: string
          created_by?: string
          created_at?: string
          updated_at?: string
        }
      }
      family_members: {
        Row: {
          id: string
          family_id: string
          user_id: string
          role: 'admin' | 'parent' | 'child' | 'viewer'
          nickname: string | null
          joined_at: string
        }
        Insert: {
          id?: string
          family_id: string
          user_id: string
          role?: 'admin' | 'parent' | 'child' | 'viewer'
          nickname?: string | null
          joined_at?: string
        }
        Update: {
          id?: string
          family_id?: string
          user_id?: string
          role?: 'admin' | 'parent' | 'child' | 'viewer'
          nickname?: string | null
          joined_at?: string
        }
      }
      expense_categories: {
        Row: {
          id: string
          family_id: string
          name: string
          type: 'alimentacion' | 'transporte' | 'salud' | 'educacion' | 'entretenimiento' | 'servicios' | 'compras' | 'hogar' | 'otros'
          color: string
          icon: string
          description: string | null
          is_active: boolean
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          family_id: string
          name: string
          type: 'alimentacion' | 'transporte' | 'salud' | 'educacion' | 'entretenimiento' | 'servicios' | 'compras' | 'hogar' | 'otros'
          color?: string
          icon?: string
          description?: string | null
          is_active?: boolean
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          family_id?: string
          name?: string
          type?: 'alimentacion' | 'transporte' | 'salud' | 'educacion' | 'entretenimiento' | 'servicios' | 'compras' | 'hogar' | 'otros'
          color?: string
          icon?: string
          description?: string | null
          is_active?: boolean
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      expenses: {
        Row: {
          id: string
          family_id: string
          category_id: string | null
          user_id: string
          title: string
          description: string | null
          amount: number
          currency: string
          expense_date: string
          receipt_url: string | null
          location: string | null
          tags: string[] | null
          is_recurring: boolean
          recurring_interval: string | null
          recurring_end_date: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          family_id: string
          category_id?: string | null
          user_id: string
          title: string
          description?: string | null
          amount: number
          currency?: string
          expense_date?: string
          receipt_url?: string | null
          location?: string | null
          tags?: string[] | null
          is_recurring?: boolean
          recurring_interval?: string | null
          recurring_end_date?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          family_id?: string
          category_id?: string | null
          user_id?: string
          title?: string
          description?: string | null
          amount?: number
          currency?: string
          expense_date?: string
          receipt_url?: string | null
          location?: string | null
          tags?: string[] | null
          is_recurring?: boolean
          recurring_interval?: string | null
          recurring_end_date?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      budgets: {
        Row: {
          id: string
          family_id: string
          category_id: string | null
          name: string
          amount: number
          currency: string
          period: string
          start_date: string
          end_date: string | null
          is_active: boolean
          alert_percentage: number
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          family_id: string
          category_id?: string | null
          name: string
          amount: number
          currency?: string
          period?: string
          start_date?: string
          end_date?: string | null
          is_active?: boolean
          alert_percentage?: number
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          family_id?: string
          category_id?: string | null
          name?: string
          amount?: number
          currency?: string
          period?: string
          start_date?: string
          end_date?: string | null
          is_active?: boolean
          alert_percentage?: number
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      subscriptions: {
        Row: {
          id: string
          family_id: string
          plan: 'free' | 'premium' | 'family'
          status: 'active' | 'canceled' | 'past_due' | 'unpaid'
          current_period_start: string
          current_period_end: string
          cancel_at_period_end: boolean
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          family_id: string
          plan?: 'free' | 'premium' | 'family'
          status?: 'active' | 'canceled' | 'past_due' | 'unpaid'
          current_period_start?: string
          current_period_end?: string
          cancel_at_period_end?: boolean
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          family_id?: string
          plan?: 'free' | 'premium' | 'family'
          status?: 'active' | 'canceled' | 'past_due' | 'unpaid'
          current_period_start?: string
          current_period_end?: string
          cancel_at_period_end?: boolean
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      notifications: {
        Row: {
          id: string
          user_id: string
          family_id: string | null
          title: string
          message: string
          type: string
          is_read: boolean
          action_url: string | null
          metadata: any
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          family_id?: string | null
          title: string
          message: string
          type: string
          is_read?: boolean
          action_url?: string | null
          metadata?: any
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          family_id?: string | null
          title?: string
          message?: string
          type?: string
          is_read?: boolean
          action_url?: string | null
          metadata?: any
          created_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      create_family_with_admin: {
        Args: {
          family_name: string
          family_description?: string
        }
        Returns: string
      }
      join_family_by_invite_code: {
        Args: {
          invite_code: string
          user_role?: 'admin' | 'parent' | 'child' | 'viewer'
        }
        Returns: boolean
      }
    }
    Enums: {
      category_type: 'alimentacion' | 'transporte' | 'salud' | 'educacion' | 'entretenimiento' | 'servicios' | 'compras' | 'hogar' | 'otros'
      family_role: 'admin' | 'parent' | 'child' | 'viewer'
      subscription_plan: 'free' | 'premium' | 'family'
      subscription_status: 'active' | 'canceled' | 'past_due' | 'unpaid'
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

// Tipos auxiliares
export type Profile = Database['public']['Tables']['profiles']['Row']
export type Family = Database['public']['Tables']['families']['Row']
export type FamilyMember = Database['public']['Tables']['family_members']['Row']
export type ExpenseCategory = Database['public']['Tables']['expense_categories']['Row']
export type Expense = Database['public']['Tables']['expenses']['Row']
export type Budget = Database['public']['Tables']['budgets']['Row']
export type Subscription = Database['public']['Tables']['subscriptions']['Row']
export type Notification = Database['public']['Tables']['notifications']['Row']

// Tipos para inserts
export type NewProfile = Database['public']['Tables']['profiles']['Insert']
export type NewFamily = Database['public']['Tables']['families']['Insert']
export type NewFamilyMember = Database['public']['Tables']['family_members']['Insert']
export type NewExpenseCategory = Database['public']['Tables']['expense_categories']['Insert']
export type NewExpense = Database['public']['Tables']['expenses']['Insert']
export type NewBudget = Database['public']['Tables']['budgets']['Insert']
export type NewSubscription = Database['public']['Tables']['subscriptions']['Insert']
export type NewNotification = Database['public']['Tables']['notifications']['Insert']

// Tipos para updates
export type UpdateProfile = Database['public']['Tables']['profiles']['Update']
export type UpdateFamily = Database['public']['Tables']['families']['Update']
export type UpdateFamilyMember = Database['public']['Tables']['family_members']['Update']
export type UpdateExpenseCategory = Database['public']['Tables']['expense_categories']['Update']
export type UpdateExpense = Database['public']['Tables']['expenses']['Update']
export type UpdateBudget = Database['public']['Tables']['budgets']['Update']
export type UpdateSubscription = Database['public']['Tables']['subscriptions']['Update']
export type UpdateNotification = Database['public']['Tables']['notifications']['Update']

// Enums
export type CategoryType = Database['public']['Enums']['category_type']
export type FamilyRole = Database['public']['Enums']['family_role']
export type SubscriptionPlan = Database['public']['Enums']['subscription_plan']
export type SubscriptionStatus = Database['public']['Enums']['subscription_status']

// Tipos extendidos con relaciones
export type ExpenseWithCategory = Expense & {
  expense_categories: ExpenseCategory | null
  profiles: Profile
}

export type FamilyWithMembers = Family & {
  family_members: (FamilyMember & { profiles: Profile })[]
}

export type ExpenseCategoryWithExpenses = ExpenseCategory & {
  expenses: Expense[]
}
