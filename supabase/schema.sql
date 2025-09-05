-- =============================================================================
-- FAMILY EXPENSE APP - DATABASE SCHEMA
-- =============================================================================
-- Este script debe ejecutarse en Supabase SQL Editor
-- Orden de ejecución: primero las tablas, luego RLS, finalmente las funciones

-- =============================================================================
-- 1. EXTENSIONES NECESARIAS
-- =============================================================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- =============================================================================
-- 2. TIPOS ENUMERADOS
-- =============================================================================

-- Tipos de categoría de gastos
CREATE TYPE category_type AS ENUM (
    'alimentacion',
    'transporte', 
    'salud',
    'educacion',
    'entretenimiento',
    'servicios',
    'compras',
    'hogar',
    'otros'
);

-- Estados de suscripción
CREATE TYPE subscription_status AS ENUM (
    'active',
    'canceled',
    'past_due',
    'unpaid'
);

-- Planes de suscripción
CREATE TYPE subscription_plan AS ENUM (
    'free',
    'premium',
    'family'
);

-- Estados de factura
CREATE TYPE invoice_status AS ENUM (
    'draft',
    'paid',
    'unpaid',
    'overdue',
    'canceled'
);

-- Roles de usuario familiar
CREATE TYPE family_role AS ENUM (
    'admin',
    'parent',
    'child',
    'viewer'
);

-- =============================================================================
-- 3. TABLAS PRINCIPALES
-- =============================================================================

-- Tabla de perfiles extendidos de usuario
CREATE TABLE IF NOT EXISTS profiles (
    id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT,
    avatar_url TEXT,
    phone TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Tabla de familias/grupos
CREATE TABLE IF NOT EXISTS families (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    invite_code TEXT UNIQUE DEFAULT encode(gen_random_bytes(6), 'base64'),
    created_by UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Tabla de membresía familiar
CREATE TABLE IF NOT EXISTS family_members (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    family_id UUID REFERENCES families(id) ON DELETE CASCADE NOT NULL,
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    role family_role DEFAULT 'viewer' NOT NULL,
    nickname TEXT,
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE(family_id, user_id)
);

-- Tabla de categorías de gastos
CREATE TABLE IF NOT EXISTS expense_categories (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    family_id UUID REFERENCES families(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    type category_type NOT NULL,
    color TEXT DEFAULT '#6b7280',
    icon TEXT DEFAULT 'shopping-bag',
    description TEXT,
    is_active BOOLEAN DEFAULT true,
    created_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE(family_id, name)
);

-- Tabla principal de gastos
CREATE TABLE IF NOT EXISTS expenses (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    family_id UUID REFERENCES families(id) ON DELETE CASCADE NOT NULL,
    category_id UUID REFERENCES expense_categories(id) ON DELETE SET NULL,
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    amount DECIMAL(12,2) NOT NULL CHECK (amount > 0),
    currency TEXT DEFAULT 'UYU' NOT NULL, -- Peso Uruguayo (MVP para Uruguay)
    expense_date DATE NOT NULL DEFAULT CURRENT_DATE,
    receipt_url TEXT,
    location TEXT,
    tags TEXT[],
    is_recurring BOOLEAN DEFAULT false,
    recurring_interval TEXT, -- 'daily', 'weekly', 'monthly', 'yearly'
    recurring_end_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Tabla de presupuestos
CREATE TABLE IF NOT EXISTS budgets (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    family_id UUID REFERENCES families(id) ON DELETE CASCADE NOT NULL,
    category_id UUID REFERENCES expense_categories(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    amount DECIMAL(12,2) NOT NULL CHECK (amount > 0),
    currency TEXT DEFAULT 'UYU' NOT NULL, -- Peso Uruguayo (MVP para Uruguay)
    period TEXT DEFAULT 'monthly' NOT NULL, -- 'weekly', 'monthly', 'yearly'
    start_date DATE NOT NULL DEFAULT CURRENT_DATE,
    end_date DATE,
    is_active BOOLEAN DEFAULT true,
    alert_percentage INTEGER DEFAULT 80 CHECK (alert_percentage BETWEEN 0 AND 100),
    created_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Tabla de suscripciones
CREATE TABLE IF NOT EXISTS subscriptions (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    family_id UUID REFERENCES families(id) ON DELETE CASCADE NOT NULL,
    plan subscription_plan DEFAULT 'free' NOT NULL,
    status subscription_status DEFAULT 'active' NOT NULL,
    current_period_start TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    current_period_end TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now() + interval '1 month') NOT NULL,
    cancel_at_period_end BOOLEAN DEFAULT false,
    stripe_customer_id TEXT,
    stripe_subscription_id TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Tabla de facturas
CREATE TABLE IF NOT EXISTS invoices (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    subscription_id UUID REFERENCES subscriptions(id) ON DELETE CASCADE NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    currency TEXT DEFAULT 'UYU' NOT NULL, -- Peso Uruguayo (MVP para Uruguay)
    status invoice_status DEFAULT 'draft' NOT NULL,
    invoice_date DATE NOT NULL DEFAULT CURRENT_DATE,
    due_date DATE NOT NULL DEFAULT (CURRENT_DATE + interval '30 days'),
    paid_at TIMESTAMP WITH TIME ZONE,
    stripe_invoice_id TEXT,
    invoice_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Tabla de notificaciones
CREATE TABLE IF NOT EXISTS notifications (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    family_id UUID REFERENCES families(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT NOT NULL, -- 'budget_alert', 'expense_added', 'family_invite', etc.
    is_read BOOLEAN DEFAULT false,
    action_url TEXT,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- =============================================================================
-- 4. ÍNDICES PARA OPTIMIZACIÓN
-- =============================================================================

-- Índices para consultas frecuentes
CREATE INDEX IF NOT EXISTS idx_expenses_family_date ON expenses(family_id, expense_date DESC);
CREATE INDEX IF NOT EXISTS idx_expenses_category ON expenses(category_id) WHERE category_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_expenses_user ON expenses(user_id);
CREATE INDEX IF NOT EXISTS idx_family_members_family ON family_members(family_id);
CREATE INDEX IF NOT EXISTS idx_family_members_user ON family_members(user_id);
CREATE INDEX IF NOT EXISTS idx_budgets_family_active ON budgets(family_id) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_notifications_user_unread ON notifications(user_id) WHERE is_read = false;

-- Índices de texto completo para búsqueda
CREATE INDEX IF NOT EXISTS idx_expenses_search ON expenses USING gin(to_tsvector('spanish', title || ' ' || COALESCE(description, '')));
CREATE INDEX IF NOT EXISTS idx_categories_search ON expense_categories USING gin(to_tsvector('spanish', name || ' ' || COALESCE(description, '')));

-- =============================================================================
-- 5. TRIGGERS PARA TIMESTAMPS AUTOMÁTICOS
-- =============================================================================

-- Función para actualizar updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = timezone('utc'::text, now());
    RETURN NEW;
END;
$$ language plpgsql;

-- Aplicar trigger a todas las tablas con updated_at
CREATE TRIGGER update_profiles_updated_at 
    BEFORE UPDATE ON profiles 
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

CREATE TRIGGER update_families_updated_at 
    BEFORE UPDATE ON families 
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

CREATE TRIGGER update_expense_categories_updated_at 
    BEFORE UPDATE ON expense_categories 
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

CREATE TRIGGER update_expenses_updated_at 
    BEFORE UPDATE ON expenses 
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

CREATE TRIGGER update_budgets_updated_at 
    BEFORE UPDATE ON budgets 
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

CREATE TRIGGER update_subscriptions_updated_at 
    BEFORE UPDATE ON subscriptions 
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

CREATE TRIGGER update_invoices_updated_at 
    BEFORE UPDATE ON invoices 
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

-- =============================================================================
-- 6. CATEGORÍAS POR DEFECTO
-- =============================================================================

-- Esta función se llamará después de crear una familia para insertar categorías por defecto
CREATE OR REPLACE FUNCTION create_default_categories(family_uuid UUID, creator_uuid UUID)
RETURNS VOID AS $$
BEGIN
    INSERT INTO expense_categories (family_id, name, type, color, icon, created_by) VALUES
    (family_uuid, 'Supermercado', 'alimentacion', '#22c55e', 'shopping-cart', creator_uuid),
    (family_uuid, 'Restaurantes', 'alimentacion', '#16a34a', 'utensils', creator_uuid),
    (family_uuid, 'Transporte público', 'transporte', '#3b82f6', 'bus', creator_uuid),
    (family_uuid, 'Gasolina', 'transporte', '#1d4ed8', 'fuel', creator_uuid),
    (family_uuid, 'Medicinas', 'salud', '#dc2626', 'pill', creator_uuid),
    (family_uuid, 'Doctor', 'salud', '#b91c1c', 'stethoscope', creator_uuid),
    (family_uuid, 'Libros', 'educacion', '#7c3aed', 'book-open', creator_uuid),
    (family_uuid, 'Cursos', 'educacion', '#6d28d9', 'graduation-cap', creator_uuid),
    (family_uuid, 'Cine', 'entretenimiento', '#f59e0b', 'film', creator_uuid),
    (family_uuid, 'Streaming', 'entretenimiento', '#d97706', 'tv', creator_uuid),
    (family_uuid, 'Electricidad', 'servicios', '#64748b', 'zap', creator_uuid),
    (family_uuid, 'Internet', 'servicios', '#475569', 'wifi', creator_uuid),
    (family_uuid, 'Ropa', 'compras', '#ec4899', 'shirt', creator_uuid),
    (family_uuid, 'Electrónicos', 'compras', '#db2777', 'smartphone', creator_uuid),
    (family_uuid, 'Limpieza', 'hogar', '#06b6d4', 'spray-can', creator_uuid),
    (family_uuid, 'Reparaciones', 'hogar', '#0891b2', 'wrench', creator_uuid),
    (family_uuid, 'Otros gastos', 'otros', '#6b7280', 'more-horizontal', creator_uuid);
END;
$$ LANGUAGE plpgsql;
