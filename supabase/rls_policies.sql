-- =============================================================================
-- ROW LEVEL SECURITY POLICIES
-- =============================================================================
-- Este script debe ejecutarse DESPUÉS del schema.sql
-- Configura las políticas de seguridad para proteger los datos

-- =============================================================================
-- 1. HABILITAR RLS EN TODAS LAS TABLAS
-- =============================================================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE families ENABLE ROW LEVEL SECURITY;
ALTER TABLE family_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE expense_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE budgets ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- =============================================================================
-- 2. FUNCIONES AUXILIARES PARA RLS
-- =============================================================================

-- Función para obtener el ID del usuario actual
CREATE OR REPLACE FUNCTION auth.uid() 
RETURNS UUID 
LANGUAGE SQL STABLE
AS $$
    SELECT COALESCE(
        current_setting('request.jwt.claims', true)::json->>'sub',
        (current_setting('request.jwt.claims', true)::json->>'user_id')
    )::uuid;
$$;

-- Función para verificar si un usuario pertenece a una familia
CREATE OR REPLACE FUNCTION is_family_member(family_uuid UUID, user_uuid UUID DEFAULT auth.uid())
RETURNS BOOLEAN
LANGUAGE SQL STABLE SECURITY DEFINER
AS $$
    SELECT EXISTS (
        SELECT 1 FROM family_members 
        WHERE family_id = family_uuid 
        AND user_id = user_uuid
    );
$$;

-- Función para verificar el rol del usuario en una familia
CREATE OR REPLACE FUNCTION get_family_role(family_uuid UUID, user_uuid UUID DEFAULT auth.uid())
RETURNS family_role
LANGUAGE SQL STABLE SECURITY DEFINER
AS $$
    SELECT role FROM family_members 
    WHERE family_id = family_uuid 
    AND user_id = user_uuid
    LIMIT 1;
$$;

-- Función para verificar si el usuario es admin de la familia
CREATE OR REPLACE FUNCTION is_family_admin(family_uuid UUID, user_uuid UUID DEFAULT auth.uid())
RETURNS BOOLEAN
LANGUAGE SQL STABLE SECURITY DEFINER
AS $$
    SELECT EXISTS (
        SELECT 1 FROM family_members 
        WHERE family_id = family_uuid 
        AND user_id = user_uuid 
        AND role = 'admin'
    );
$$;

-- =============================================================================
-- 3. POLÍTICAS PARA PROFILES
-- =============================================================================

-- Los usuarios solo pueden ver y editar su propio perfil
CREATE POLICY "Users can view own profile"
ON profiles FOR SELECT
USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
ON profiles FOR UPDATE
USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
ON profiles FOR INSERT
WITH CHECK (auth.uid() = id);

-- =============================================================================
-- 4. POLÍTICAS PARA FAMILIES
-- =============================================================================

-- Los usuarios pueden ver las familias de las que son miembros
CREATE POLICY "Users can view families they belong to"
ON families FOR SELECT
USING (is_family_member(id));

-- Solo el creador puede actualizar la familia (o admins)
CREATE POLICY "Family admins can update family"
ON families FOR UPDATE
USING (is_family_admin(id));

-- Los usuarios pueden crear familias
CREATE POLICY "Users can create families"
ON families FOR INSERT
WITH CHECK (auth.uid() = created_by);

-- Solo admins pueden eliminar familias
CREATE POLICY "Family admins can delete family"
ON families FOR DELETE
USING (is_family_admin(id));

-- =============================================================================
-- 5. POLÍTICAS PARA FAMILY_MEMBERS
-- =============================================================================

-- Los miembros pueden ver otros miembros de la misma familia
CREATE POLICY "Family members can view other members"
ON family_members FOR SELECT
USING (is_family_member(family_id));

-- Los admins pueden agregar/quitar miembros
CREATE POLICY "Family admins can manage members"
ON family_members FOR INSERT
WITH CHECK (is_family_admin(family_id));

CREATE POLICY "Family admins can update members"
ON family_members FOR UPDATE
USING (is_family_admin(family_id));

-- Los usuarios pueden salir de una familia o admins pueden quitar miembros
CREATE POLICY "Users can leave family or admins can remove members"
ON family_members FOR DELETE
USING (
    user_id = auth.uid() OR is_family_admin(family_id)
);

-- =============================================================================
-- 6. POLÍTICAS PARA EXPENSE_CATEGORIES
-- =============================================================================

-- Los miembros de la familia pueden ver las categorías
CREATE POLICY "Family members can view categories"
ON expense_categories FOR SELECT
USING (is_family_member(family_id));

-- Cualquier miembro puede crear categorías
CREATE POLICY "Family members can create categories"
ON expense_categories FOR INSERT
WITH CHECK (
    is_family_member(family_id) AND 
    auth.uid() = created_by
);

-- El creador o admins pueden editar categorías
CREATE POLICY "Category creator or family admins can update"
ON expense_categories FOR UPDATE
USING (
    is_family_member(family_id) AND 
    (created_by = auth.uid() OR is_family_admin(family_id))
);

-- El creador o admins pueden eliminar categorías
CREATE POLICY "Category creator or family admins can delete"
ON expense_categories FOR DELETE
USING (
    is_family_member(family_id) AND 
    (created_by = auth.uid() OR is_family_admin(family_id))
);

-- =============================================================================
-- 7. POLÍTICAS PARA EXPENSES
-- =============================================================================

-- Los miembros de la familia pueden ver todos los gastos
CREATE POLICY "Family members can view expenses"
ON expenses FOR SELECT
USING (is_family_member(family_id));

-- Los miembros pueden crear gastos para su familia
CREATE POLICY "Family members can create expenses"
ON expenses FOR INSERT
WITH CHECK (
    is_family_member(family_id) AND 
    auth.uid() = user_id
);

-- El creador del gasto o admins pueden editarlo
CREATE POLICY "Expense creator or family admins can update"
ON expenses FOR UPDATE
USING (
    is_family_member(family_id) AND 
    (user_id = auth.uid() OR is_family_admin(family_id))
);

-- El creador del gasto o admins pueden eliminarlo
CREATE POLICY "Expense creator or family admins can delete"
ON expenses FOR DELETE
USING (
    is_family_member(family_id) AND 
    (user_id = auth.uid() OR is_family_admin(family_id))
);

-- =============================================================================
-- 8. POLÍTICAS PARA BUDGETS
-- =============================================================================

-- Los miembros de la familia pueden ver los presupuestos
CREATE POLICY "Family members can view budgets"
ON budgets FOR SELECT
USING (is_family_member(family_id));

-- Los miembros pueden crear presupuestos
CREATE POLICY "Family members can create budgets"
ON budgets FOR INSERT
WITH CHECK (
    is_family_member(family_id) AND 
    auth.uid() = created_by
);

-- El creador o admins pueden editar presupuestos
CREATE POLICY "Budget creator or family admins can update"
ON budgets FOR UPDATE
USING (
    is_family_member(family_id) AND 
    (created_by = auth.uid() OR is_family_admin(family_id))
);

-- El creador o admins pueden eliminar presupuestos
CREATE POLICY "Budget creator or family admins can delete"
ON budgets FOR DELETE
USING (
    is_family_member(family_id) AND 
    (created_by = auth.uid() OR is_family_admin(family_id))
);

-- =============================================================================
-- 9. POLÍTICAS PARA SUBSCRIPTIONS
-- =============================================================================

-- Solo los miembros de la familia pueden ver la suscripción
CREATE POLICY "Family members can view subscription"
ON subscriptions FOR SELECT
USING (is_family_member(family_id));

-- Solo admins pueden manejar suscripciones
CREATE POLICY "Family admins can manage subscription"
ON subscriptions FOR INSERT
WITH CHECK (is_family_admin(family_id));

CREATE POLICY "Family admins can update subscription"
ON subscriptions FOR UPDATE
USING (is_family_admin(family_id));

-- =============================================================================
-- 10. POLÍTICAS PARA INVOICES
-- =============================================================================

-- Solo miembros de familias con suscripción pueden ver facturas
CREATE POLICY "Family members can view invoices"
ON invoices FOR SELECT
USING (
    EXISTS (
        SELECT 1 FROM subscriptions s
        WHERE s.id = subscription_id
        AND is_family_member(s.family_id)
    )
);

-- =============================================================================
-- 11. POLÍTICAS PARA NOTIFICATIONS
-- =============================================================================

-- Los usuarios solo pueden ver sus propias notificaciones
CREATE POLICY "Users can view own notifications"
ON notifications FOR SELECT
USING (auth.uid() = user_id);

-- El sistema puede crear notificaciones (usando service role)
CREATE POLICY "System can create notifications"
ON notifications FOR INSERT
WITH CHECK (true);

-- Los usuarios pueden actualizar sus notificaciones (marcar como leído)
CREATE POLICY "Users can update own notifications"
ON notifications FOR UPDATE
USING (auth.uid() = user_id);

-- Los usuarios pueden eliminar sus notificaciones
CREATE POLICY "Users can delete own notifications"
ON notifications FOR DELETE
USING (auth.uid() = user_id);

-- =============================================================================
-- 12. FUNCIONES ADICIONALES DE SEGURIDAD
-- =============================================================================

-- Función para crear una nueva familia con el usuario como admin
CREATE OR REPLACE FUNCTION create_family_with_admin(
    family_name TEXT,
    family_description TEXT DEFAULT NULL
) RETURNS UUID
LANGUAGE plpgsql SECURITY DEFINER
AS $$
DECLARE
    new_family_id UUID;
    user_id UUID;
BEGIN
    -- Obtener el ID del usuario actual
    user_id := auth.uid();
    
    IF user_id IS NULL THEN
        RAISE EXCEPTION 'Usuario no autenticado';
    END IF;
    
    -- Crear la familia
    INSERT INTO families (name, description, created_by)
    VALUES (family_name, family_description, user_id)
    RETURNING id INTO new_family_id;
    
    -- Agregar el usuario como admin de la familia
    INSERT INTO family_members (family_id, user_id, role)
    VALUES (new_family_id, user_id, 'admin');
    
    -- Crear categorías por defecto
    PERFORM create_default_categories(new_family_id, user_id);
    
    -- Crear suscripción gratuita por defecto
    INSERT INTO subscriptions (family_id, plan, status)
    VALUES (new_family_id, 'free', 'active');
    
    RETURN new_family_id;
END;
$$;

-- Función para unirse a una familia por código de invitación
CREATE OR REPLACE FUNCTION join_family_by_invite_code(
    invite_code TEXT,
    user_role family_role DEFAULT 'viewer'
) RETURNS BOOLEAN
LANGUAGE plpgsql SECURITY DEFINER
AS $$
DECLARE
    family_id UUID;
    user_id UUID;
BEGIN
    -- Obtener el ID del usuario actual
    user_id := auth.uid();
    
    IF user_id IS NULL THEN
        RAISE EXCEPTION 'Usuario no autenticado';
    END IF;
    
    -- Buscar la familia por código de invitación
    SELECT f.id INTO family_id
    FROM families f
    WHERE f.invite_code = join_family_by_invite_code.invite_code;
    
    IF family_id IS NULL THEN
        RAISE EXCEPTION 'Código de invitación no válido';
    END IF;
    
    -- Verificar que el usuario no sea ya miembro
    IF is_family_member(family_id, user_id) THEN
        RAISE EXCEPTION 'El usuario ya es miembro de esta familia';
    END IF;
    
    -- Agregar el usuario a la familia
    INSERT INTO family_members (family_id, user_id, role)
    VALUES (family_id, user_id, user_role);
    
    RETURN true;
END;
$$;
