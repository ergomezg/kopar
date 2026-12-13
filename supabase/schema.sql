-- ==============================================================================
-- KOPAR - Supabase Schema, RLS Policies & Atomic RPCs (P2)
-- Ejecutar en el SQL Editor del proyecto Supabase: sbwebjpjfmgfredmaigb
-- ==============================================================================

-- 1. Create Enums
DO $$ BEGIN
  CREATE TYPE user_role AS ENUM ('admin', 'member');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE member_status AS ENUM ('active', 'pending');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE split_type AS ENUM ('50_50', '100_PAID_BY_ME', '100_PAID_BY_OTHER', 'CUSTOM');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE transaction_status AS ENUM ('PAGADO', 'PENDIENTE', 'DEBES');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- 2. Create Tables

-- Households
CREATE TABLE IF NOT EXISTS households (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  code TEXT NOT NULL UNIQUE,
  currency TEXT DEFAULT 'COP',
  default_split_rule split_type DEFAULT '50_50',
  cover_image TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Members (Profiles linked to Supabase Auth)
CREATE TABLE IF NOT EXISTS members (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  household_id UUID REFERENCES households(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  avatar TEXT,
  role user_role DEFAULT 'member',
  status member_status DEFAULT 'active',
  income NUMERIC,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Constraint: Exactly 1 Admin per Household
CREATE UNIQUE INDEX IF NOT EXISTS one_admin_per_household_idx
ON members (household_id)
WHERE role = 'admin';

-- Categories
CREATE TABLE IF NOT EXISTS categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  household_id UUID REFERENCES households(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  definition TEXT,
  icon TEXT NOT NULL,
  budget_limit NUMERIC DEFAULT 0,
  color TEXT NOT NULL,
  subcategories JSONB DEFAULT '[]'::jsonb
);

-- Expenses
CREATE TABLE IF NOT EXISTS expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  household_id UUID REFERENCES households(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  amount NUMERIC NOT NULL CHECK (amount >= 0),
  category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  subcategory TEXT,
  paid_by_id UUID REFERENCES members(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  status transaction_status DEFAULT 'PENDIENTE',
  notes TEXT,
  receipt_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Expense Splits
CREATE TABLE IF NOT EXISTS expense_splits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  expense_id UUID REFERENCES expenses(id) ON DELETE CASCADE,
  member_id UUID REFERENCES members(id) ON DELETE CASCADE,
  amount NUMERIC NOT NULL,
  percentage NUMERIC NOT NULL
);

-- Settlements
CREATE TABLE IF NOT EXISTS settlements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  household_id UUID REFERENCES households(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  period TEXT NOT NULL,
  total_amount NUMERIC NOT NULL,
  paid_by UUID REFERENCES members(id) ON DELETE CASCADE,
  paid_to UUID REFERENCES members(id) ON DELETE CASCADE,
  note TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================================
-- 3. Helper Functions (SECURITY DEFINER)
-- ==============================================================================

CREATE OR REPLACE FUNCTION get_current_user_household()
RETURNS UUID AS $$
  SELECT household_id FROM public.members WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER SET search_path = public;

CREATE OR REPLACE FUNCTION is_current_user_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.members
    WHERE id = auth.uid() AND role = 'admin'
  );
$$ LANGUAGE sql SECURITY DEFINER SET search_path = public;

-- ==============================================================================
-- 4. Row Level Security (RLS) Policies
-- ==============================================================================

ALTER TABLE households ENABLE ROW LEVEL SECURITY;
ALTER TABLE members ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE expense_splits ENABLE ROW LEVEL SECURITY;
ALTER TABLE settlements ENABLE ROW LEVEL SECURITY;

-- Households
DROP POLICY IF EXISTS "Users can view their own household" ON households;
CREATE POLICY "Users can view their own household" ON households
  FOR SELECT USING (id = get_current_user_household());

DROP POLICY IF EXISTS "Admins can update their household" ON households;
CREATE POLICY "Admins can update their household" ON households
  FOR UPDATE USING (id = get_current_user_household() AND is_current_user_admin())
  WITH CHECK (id = get_current_user_household() AND is_current_user_admin());

-- Members
DROP POLICY IF EXISTS "Users can view members in their household" ON members;
CREATE POLICY "Users can view members in their household" ON members
  FOR SELECT USING (household_id = get_current_user_household());

DROP POLICY IF EXISTS "Users can update their own profile" ON members;
CREATE POLICY "Users can update their own profile" ON members
  FOR UPDATE USING (id = auth.uid())
  WITH CHECK (
    id = auth.uid()
    AND household_id = get_current_user_household()
    AND role = (SELECT m.role FROM public.members m WHERE m.id = auth.uid())
  );

DROP POLICY IF EXISTS "Admins can remove non-admin members" ON members;
CREATE POLICY "Admins can remove non-admin members" ON members
  FOR DELETE USING (
    household_id = get_current_user_household()
    AND is_current_user_admin()
    AND role <> 'admin'
  );

-- Categories
DROP POLICY IF EXISTS "Users can view categories of their household" ON categories;
CREATE POLICY "Users can view categories of their household" ON categories
  FOR SELECT USING (household_id = get_current_user_household());

DROP POLICY IF EXISTS "Admins can insert categories" ON categories;
CREATE POLICY "Admins can insert categories" ON categories
  FOR INSERT WITH CHECK (household_id = get_current_user_household() AND is_current_user_admin());

DROP POLICY IF EXISTS "Admins can update categories" ON categories;
CREATE POLICY "Admins can update categories" ON categories
  FOR UPDATE USING (household_id = get_current_user_household() AND is_current_user_admin())
  WITH CHECK (household_id = get_current_user_household() AND is_current_user_admin());

-- Expenses
DROP POLICY IF EXISTS "Users can view expenses of their household" ON expenses;
CREATE POLICY "Users can view expenses of their household" ON expenses
  FOR SELECT USING (household_id = get_current_user_household());

DROP POLICY IF EXISTS "Users can insert expenses for their household" ON expenses;
CREATE POLICY "Users can insert expenses for their household" ON expenses
  FOR INSERT WITH CHECK (household_id = get_current_user_household());

DROP POLICY IF EXISTS "Users can update expenses of their household" ON expenses;
CREATE POLICY "Users can update expenses of their household" ON expenses
  FOR UPDATE USING (household_id = get_current_user_household())
  WITH CHECK (household_id = get_current_user_household());

DROP POLICY IF EXISTS "Users can delete their own expenses" ON expenses;
CREATE POLICY "Users can delete their own expenses" ON expenses
  FOR DELETE USING (
    household_id = get_current_user_household()
    AND (paid_by_id = auth.uid() OR is_current_user_admin())
  );

-- Expense Splits
DROP POLICY IF EXISTS "Users can view splits of their household" ON expense_splits;
CREATE POLICY "Users can view splits of their household" ON expense_splits
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM expenses
      WHERE expenses.id = expense_splits.expense_id
      AND expenses.household_id = get_current_user_household()
    )
  );

DROP POLICY IF EXISTS "Users can insert splits for their household" ON expense_splits;
CREATE POLICY "Users can insert splits for their household" ON expense_splits
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM expenses
      WHERE expenses.id = expense_splits.expense_id
      AND expenses.household_id = get_current_user_household()
    )
  );

DROP POLICY IF EXISTS "Users can update splits for their household" ON expense_splits;
CREATE POLICY "Users can update splits for their household" ON expense_splits
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM expenses
      WHERE expenses.id = expense_splits.expense_id
      AND expenses.household_id = get_current_user_household()
    )
  );

DROP POLICY IF EXISTS "Users can delete splits for their household" ON expense_splits;
CREATE POLICY "Users can delete splits for their household" ON expense_splits
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM expenses
      WHERE expenses.id = expense_splits.expense_id
      AND expenses.household_id = get_current_user_household()
    )
  );

-- Settlements
DROP POLICY IF EXISTS "Users can view settlements of their household" ON settlements;
CREATE POLICY "Users can view settlements of their household" ON settlements
  FOR SELECT USING (household_id = get_current_user_household());

DROP POLICY IF EXISTS "Users can insert settlements for their household" ON settlements;
CREATE POLICY "Users can insert settlements for their household" ON settlements
  FOR INSERT WITH CHECK (household_id = get_current_user_household());

-- ==============================================================================
-- 5. Atomic RPC Functions (Onboarding, Join by Code, Transfer Admin)
-- ==============================================================================

-- Create a new household, register current auth user as the single admin, and seed categories
CREATE OR REPLACE FUNCTION create_household_with_admin(
  p_household_name TEXT,
  p_code TEXT,
  p_currency TEXT,
  p_default_split_rule split_type,
  p_cover_image TEXT,
  p_member_name TEXT,
  p_member_email TEXT,
  p_member_avatar TEXT,
  p_categories JSONB DEFAULT '[]'::jsonb
)
RETURNS UUID AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_household_id UUID;
  v_cat JSONB;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  INSERT INTO public.households (name, code, currency, default_split_rule, cover_image)
  VALUES (
    p_household_name,
    UPPER(TRIM(p_code)),
    COALESCE(p_currency, 'COP'),
    COALESCE(p_default_split_rule, '50_50'),
    p_cover_image
  )
  RETURNING id INTO v_household_id;

  INSERT INTO public.members (id, household_id, name, email, avatar, role, status)
  VALUES (v_user_id, v_household_id, p_member_name, p_member_email, p_member_avatar, 'admin', 'active')
  ON CONFLICT (id) DO UPDATE
  SET household_id = EXCLUDED.household_id,
      name = EXCLUDED.name,
      email = EXCLUDED.email,
      avatar = EXCLUDED.avatar,
      role = 'admin',
      status = 'active';

  FOR v_cat IN SELECT * FROM jsonb_array_elements(COALESCE(p_categories, '[]'::jsonb))
  LOOP
    INSERT INTO public.categories (household_id, name, definition, icon, budget_limit, color, subcategories)
    VALUES (
      v_household_id,
      v_cat->>'name',
      v_cat->>'definition',
      COALESCE(v_cat->>'icon', 'Home'),
      COALESCE((v_cat->>'budgetLimit')::numeric, 0),
      COALESCE(v_cat->>'color', '#0052ff'),
      COALESCE(v_cat->'subcategories', '[]'::jsonb)
    );
  END LOOP;

  RETURN v_household_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Join an existing household using its KOPAR-XXXX code
CREATE OR REPLACE FUNCTION join_household_by_code(
  p_code TEXT,
  p_member_name TEXT,
  p_member_email TEXT,
  p_member_avatar TEXT
)
RETURNS UUID AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_household_id UUID;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  SELECT id INTO v_household_id
  FROM public.households
  WHERE UPPER(TRIM(code)) = UPPER(TRIM(p_code))
  LIMIT 1;

  IF v_household_id IS NULL THEN
    RAISE EXCEPTION 'Household code not found';
  END IF;

  INSERT INTO public.members (id, household_id, name, email, avatar, role, status)
  VALUES (v_user_id, v_household_id, p_member_name, p_member_email, p_member_avatar, 'member', 'active')
  ON CONFLICT (id) DO UPDATE
  SET household_id = EXCLUDED.household_id,
      name = EXCLUDED.name,
      email = EXCLUDED.email,
      avatar = EXCLUDED.avatar,
      role = 'member',
      status = 'active';

  RETURN v_household_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Atomically transfer the single admin role to another member in the same household
CREATE OR REPLACE FUNCTION transfer_household_admin(p_new_admin_id UUID)
RETURNS VOID AS $$
DECLARE
  v_current_user UUID := auth.uid();
  v_household_id UUID;
BEGIN
  IF v_current_user IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  SELECT household_id INTO v_household_id
  FROM public.members
  WHERE id = v_current_user AND role = 'admin';

  IF v_household_id IS NULL THEN
    RAISE EXCEPTION 'Only the current admin can transfer administration';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.members
    WHERE id = p_new_admin_id AND household_id = v_household_id
  ) THEN
    RAISE EXCEPTION 'Target member does not belong to this household';
  END IF;

  -- Demote current admin first to respect one_admin_per_household_idx
  UPDATE public.members
  SET role = 'member'
  WHERE household_id = v_household_id AND role = 'admin';

  UPDATE public.members
  SET role = 'admin'
  WHERE id = p_new_admin_id AND household_id = v_household_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;
