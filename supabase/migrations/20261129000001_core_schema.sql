-- RUKA BARBER: Migration 001 - Core Schema & RLS Baseline
-- Stage 1: Foundation (Profiles, Catalog, Staff, Operating Hours, Schedules)
-- Timezone: Asia/Colombo | Currency: LKR

-- 1. Custom Types
DO $$ BEGIN
  CREATE TYPE public.user_role AS ENUM (
    'owner',
    'admin',
    'manager',
    'receptionist',
    'barber',
    'staff',
    'customer'
  );
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- 2. Profiles (Linked to auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL,
  phone TEXT,
  preferred_locale TEXT NOT NULL DEFAULT 'en' CHECK (preferred_locale IN ('en', 'si')),
  role public.user_role NOT NULL DEFAULT 'customer',
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 3. Customers (Guest & Registered customer identity with normalized phone)
CREATE TABLE IF NOT EXISTS public.customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);
CREATE INDEX IF NOT EXISTS idx_customers_phone ON public.customers(phone);

-- 4. Service Categories
CREATE TABLE IF NOT EXISTS public.service_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  name_en TEXT NOT NULL,
  name_si TEXT NOT NULL,
  description_en TEXT,
  description_si TEXT,
  display_order INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 5. Services
CREATE TABLE IF NOT EXISTS public.services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID NOT NULL REFERENCES public.service_categories(id) ON DELETE RESTRICT,
  code TEXT NOT NULL UNIQUE,
  name_en TEXT NOT NULL,
  name_si TEXT NOT NULL,
  description_en TEXT,
  description_si TEXT,
  price_lkr INT NOT NULL CHECK (price_lkr >= 0),
  duration_minutes INT NOT NULL CHECK (duration_minutes > 0),
  buffer_minutes INT NOT NULL DEFAULT 0 CHECK (buffer_minutes >= 0),
  is_quote_required BOOLEAN NOT NULL DEFAULT false,
  is_active BOOLEAN NOT NULL DEFAULT true,
  display_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);
CREATE INDEX IF NOT EXISTS idx_services_category ON public.services(category_id);
CREATE INDEX IF NOT EXISTS idx_services_active ON public.services(is_active);

-- 6. Staff
CREATE TABLE IF NOT EXISTS public.staff (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  full_name TEXT NOT NULL,
  nickname TEXT,
  bio_en TEXT,
  bio_si TEXT,
  avatar_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  display_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);
CREATE INDEX IF NOT EXISTS idx_staff_active ON public.staff(is_active);

-- 7. Staff Services Mapping
CREATE TABLE IF NOT EXISTS public.staff_services (
  staff_id UUID NOT NULL REFERENCES public.staff(id) ON DELETE CASCADE,
  service_id UUID NOT NULL REFERENCES public.services(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  PRIMARY KEY (staff_id, service_id)
);

-- 8. Business Hours (Salon operating hours by weekday: 0=Sun, 6=Sat)
CREATE TABLE IF NOT EXISTS public.business_hours (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  day_of_week INT NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
  open_time TIME NOT NULL,
  close_time TIME NOT NULL CHECK (close_time > open_time),
  is_closed BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  CONSTRAINT unique_business_day UNIQUE (day_of_week)
);

-- 9. Staff Shifts / Schedules
CREATE TABLE IF NOT EXISTS public.staff_schedules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  staff_id UUID NOT NULL REFERENCES public.staff(id) ON DELETE CASCADE,
  day_of_week INT NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
  shift_start TIME NOT NULL,
  shift_end TIME NOT NULL CHECK (shift_end > shift_start),
  is_day_off BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  CONSTRAINT unique_staff_day UNIQUE (staff_id, day_of_week)
);
CREATE INDEX IF NOT EXISTS idx_staff_schedules_staff ON public.staff_schedules(staff_id);

-- 10. Staff Breaks
CREATE TABLE IF NOT EXISTS public.staff_breaks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  staff_id UUID NOT NULL REFERENCES public.staff(id) ON DELETE CASCADE,
  break_name TEXT NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL CHECK (end_time > start_time),
  day_of_week INT CHECK (day_of_week BETWEEN 0 AND 6),
  specific_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);
CREATE INDEX IF NOT EXISTS idx_staff_breaks_staff ON public.staff_breaks(staff_id);

-- 11. Business Closures (Holidays & exceptional full/partial closures)
CREATE TABLE IF NOT EXISTS public.business_closures (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL CHECK (end_date >= start_date),
  reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

--------------------------------------------------------------------------------
-- ROW LEVEL SECURITY (RLS) POLICIES
--------------------------------------------------------------------------------

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_hours ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff_breaks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_closures ENABLE ROW LEVEL SECURITY;

-- Helper function to check if current authenticated user is staff/manager/owner/admin
CREATE OR REPLACE FUNCTION public.is_staff_or_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid()
      AND role IN ('owner', 'admin', 'manager', 'receptionist', 'barber', 'staff')
  );
$$;

-- Helper function to check if user is manager or owner/admin
CREATE OR REPLACE FUNCTION public.is_manager_or_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid()
      AND role IN ('owner', 'admin', 'manager')
  );
$$;

-- Profiles:
-- Users can view their own profile; staff/admins can view all profiles
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id OR public.is_staff_or_admin());

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Public Service Catalog & Staff:
-- Anyone (anon + auth) can read active categories, services, staff, business hours
CREATE POLICY "Public read active categories"
  ON public.service_categories FOR SELECT
  USING (is_active = true OR public.is_staff_or_admin());

CREATE POLICY "Public read active services"
  ON public.services FOR SELECT
  USING (is_active = true OR public.is_staff_or_admin());

CREATE POLICY "Public read active staff"
  ON public.staff FOR SELECT
  USING (is_active = true OR public.is_staff_or_admin());

CREATE POLICY "Public read staff services"
  ON public.staff_services FOR SELECT
  USING (true);

CREATE POLICY "Public read business hours"
  ON public.business_hours FOR SELECT
  USING (true);

CREATE POLICY "Public read staff schedules"
  ON public.staff_schedules FOR SELECT
  USING (true);

CREATE POLICY "Public read business closures"
  ON public.business_closures FOR SELECT
  USING (true);

-- Customers:
-- Customers can read their own record; staff can manage customers
CREATE POLICY "Users can read own customer record"
  ON public.customers FOR SELECT
  USING (profile_id = auth.uid() OR public.is_staff_or_admin());

-- Administrative mutations (restricted to manager / owner / admin)
CREATE POLICY "Admin manage service categories"
  ON public.service_categories FOR ALL
  USING (public.is_manager_or_admin());

CREATE POLICY "Admin manage services"
  ON public.services FOR ALL
  USING (public.is_manager_or_admin());

CREATE POLICY "Admin manage staff"
  ON public.staff FOR ALL
  USING (public.is_manager_or_admin());

CREATE POLICY "Admin manage staff services"
  ON public.staff_services FOR ALL
  USING (public.is_manager_or_admin());

CREATE POLICY "Admin manage business hours"
  ON public.business_hours FOR ALL
  USING (public.is_manager_or_admin());

CREATE POLICY "Admin manage staff schedules"
  ON public.staff_schedules FOR ALL
  USING (public.is_manager_or_admin());

CREATE POLICY "Admin manage staff breaks"
  ON public.staff_breaks FOR ALL
  USING (public.is_staff_or_admin());

CREATE POLICY "Admin manage business closures"
  ON public.business_closures FOR ALL
  USING (public.is_manager_or_admin());
