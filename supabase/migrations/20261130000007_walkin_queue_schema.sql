-- RUKA BARBER: Migration 007 - Walk-In QR Queue & Reception Workflow Schema
-- Stage 5: Customer Experience
-- Timezone: Asia/Colombo

-- 1. Queue Configuration Table
CREATE TABLE IF NOT EXISTS public.queue_config (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  is_enabled BOOLEAN NOT NULL DEFAULT true,
  is_paused BOOLEAN NOT NULL DEFAULT false,
  max_queue_size INT NOT NULL DEFAULT 15 CHECK (max_queue_size > 0),
  qr_token TEXT NOT NULL UNIQUE,
  open_time TEXT NOT NULL DEFAULT '09:00',
  close_time TEXT NOT NULL DEFAULT '20:00',
  eligible_service_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  eligible_staff_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 2. Walk-In Queue Entries Table
CREATE TABLE IF NOT EXISTS public.walkin_queue_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  queue_date DATE NOT NULL,
  token_number TEXT NOT NULL,
  position INT NOT NULL,
  customer_id UUID REFERENCES public.customers(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  service_id UUID NOT NULL REFERENCES public.services(id) ON DELETE RESTRICT,
  service_name_en TEXT NOT NULL,
  preferred_staff_id UUID REFERENCES public.staff(id) ON DELETE SET NULL,
  assigned_staff_id UUID REFERENCES public.staff(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'waiting' CHECK (status IN ('waiting', 'called', 'serving', 'completed', 'cancelled', 'no_show')),
  estimated_wait_minutes INT,
  check_in_token TEXT NOT NULL UNIQUE,
  notes TEXT,
  joined_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  called_at TIMESTAMPTZ,
  serving_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_walkin_queue_date_status ON public.walkin_queue_entries(queue_date, status);
CREATE INDEX IF NOT EXISTS idx_walkin_queue_check_in_token ON public.walkin_queue_entries(check_in_token);

-- 3. Walk-In Queue Audit Events Table
CREATE TABLE IF NOT EXISTS public.walkin_queue_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entry_id UUID NOT NULL REFERENCES public.walkin_queue_entries(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL,
  from_status TEXT,
  to_status TEXT,
  actor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  actor_name TEXT,
  reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_walkin_queue_events_entry ON public.walkin_queue_events(entry_id);

-- 4. Enable Row Level Security (RLS)
ALTER TABLE public.queue_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.walkin_queue_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.walkin_queue_events ENABLE ROW LEVEL SECURITY;

-- 5. RLS Policies
CREATE POLICY "Staff can manage queue config"
  ON public.queue_config FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('owner', 'admin', 'manager', 'receptionist', 'staff')
    )
  );

CREATE POLICY "Staff can manage walkin queue entries"
  ON public.walkin_queue_entries FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('owner', 'admin', 'manager', 'receptionist', 'barber', 'staff')
    )
  );

CREATE POLICY "Staff can view and insert queue events"
  ON public.walkin_queue_events FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('owner', 'admin', 'manager', 'receptionist', 'barber', 'staff')
    )
  );
