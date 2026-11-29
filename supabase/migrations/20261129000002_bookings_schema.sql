-- RUKA BARBER: Migration 002 - Bookings, Booking Items, Events & Exclusion Overlap Guard
-- Stage 3: Booking (Availability Engine & Transactional Booking Core)
-- Timezone: Asia/Colombo | Currency: LKR

-- 1. Enable btree_gist extension for PostgreSQL multi-column EXCLUDE constraints
CREATE EXTENSION IF NOT EXISTS btree_gist;

-- 2. Custom Enums for Booking Status and Channel
DO $$ BEGIN
  CREATE TYPE public.booking_status AS ENUM (
    'pending',
    'confirmed',
    'in_service',
    'completed',
    'cancelled',
    'no_show'
  );
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE public.booking_channel AS ENUM (
    'online_guest',
    'online_member',
    'walkin',
    'phone_admin'
  );
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- 3. Bookings Table
CREATE TABLE IF NOT EXISTS public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_reference TEXT NOT NULL UNIQUE,
  customer_id UUID NOT NULL REFERENCES public.customers(id) ON DELETE RESTRICT,
  staff_id UUID NOT NULL REFERENCES public.staff(id) ON DELETE RESTRICT,
  status public.booking_status NOT NULL DEFAULT 'confirmed',
  channel public.booking_channel NOT NULL DEFAULT 'online_guest',
  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ NOT NULL,
  total_price_lkr INT NOT NULL CHECK (total_price_lkr >= 0),
  total_duration_minutes INT NOT NULL CHECK (total_duration_minutes > 0),
  notes TEXT,
  cancellation_reason TEXT,
  cancelled_at TIMESTAMPTZ,
  policy_snapshot JSONB NOT NULL DEFAULT '{"cancellation_cutoff_hours": 2, "fee_policy": "no_fee_courtesy", "currency": "LKR"}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  CONSTRAINT check_booking_times CHECK (end_time > start_time)
);

-- Database-level overlap exclusion guard:
-- Prevents overlapping active bookings for the same barber under concurrent requests
DO $$ BEGIN
  ALTER TABLE public.bookings
    ADD CONSTRAINT prevent_staff_booking_overlap
    EXCLUDE USING gist (
      staff_id WITH =,
      tstzrange(start_time, end_time, '[)') WITH &&
    )
    WHERE (status IN ('pending', 'confirmed', 'in_service'));
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Indexes on bookings
CREATE INDEX IF NOT EXISTS idx_bookings_staff_time ON public.bookings(staff_id, start_time, end_time);
CREATE INDEX IF NOT EXISTS idx_bookings_customer ON public.bookings(customer_id);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON public.bookings(status);
CREATE INDEX IF NOT EXISTS idx_bookings_reference ON public.bookings(booking_reference);

-- 4. Booking Items Table (Immutable historical snapshots of service name, duration, and price)
CREATE TABLE IF NOT EXISTS public.booking_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  service_id UUID NOT NULL REFERENCES public.services(id) ON DELETE RESTRICT,
  service_name_en TEXT NOT NULL,
  service_name_si TEXT NOT NULL,
  service_price_lkr INT NOT NULL CHECK (service_price_lkr >= 0),
  service_duration_minutes INT NOT NULL CHECK (service_duration_minutes > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);
CREATE INDEX IF NOT EXISTS idx_booking_items_booking ON public.booking_items(booking_id);
CREATE INDEX IF NOT EXISTS idx_booking_items_service ON public.booking_items(service_id);

-- 5. Booking Events Table (Audit log of state transitions)
CREATE TABLE IF NOT EXISTS public.booking_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  from_status public.booking_status,
  to_status public.booking_status NOT NULL,
  actor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  actor_type TEXT NOT NULL DEFAULT 'customer' CHECK (actor_type IN ('customer', 'staff', 'system', 'admin')),
  reason TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);
CREATE INDEX IF NOT EXISTS idx_booking_events_booking ON public.booking_events(booking_id);

--------------------------------------------------------------------------------
-- ROW LEVEL SECURITY (RLS) POLICIES
--------------------------------------------------------------------------------

ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_events ENABLE ROW LEVEL SECURITY;

-- Customers can view their own bookings via customer profile link
CREATE POLICY "Customers view own bookings"
  ON public.bookings FOR SELECT
  USING (
    customer_id IN (
      SELECT id FROM public.customers WHERE profile_id = auth.uid()
    )
    OR public.is_staff_or_admin()
  );

-- Staff and Admins have full access to manage bookings
CREATE POLICY "Staff manage bookings"
  ON public.bookings FOR ALL
  USING (public.is_staff_or_admin());

-- Customers can view their own booking items
CREATE POLICY "Customers view own booking items"
  ON public.booking_items FOR SELECT
  USING (
    booking_id IN (
      SELECT b.id FROM public.bookings b
      JOIN public.customers c ON b.customer_id = c.id
      WHERE c.profile_id = auth.uid()
    )
    OR public.is_staff_or_admin()
  );

-- Staff and Admins manage booking items
CREATE POLICY "Staff manage booking items"
  ON public.booking_items FOR ALL
  USING (public.is_staff_or_admin());

-- Customers view own booking events
CREATE POLICY "Customers view own booking events"
  ON public.booking_events FOR SELECT
  USING (
    booking_id IN (
      SELECT b.id FROM public.bookings b
      JOIN public.customers c ON b.customer_id = c.id
      WHERE c.profile_id = auth.uid()
    )
    OR public.is_staff_or_admin()
  );

-- Staff and Admins manage booking events
CREATE POLICY "Staff manage booking events"
  ON public.booking_events FOR ALL
  USING (public.is_staff_or_admin());
