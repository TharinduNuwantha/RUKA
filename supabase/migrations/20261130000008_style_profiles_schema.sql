-- RUKA BARBER: Migration 008 - Customer Style Profiles & Private Reference Photos Schema
-- Stage 5: Customer Experience & Privacy
-- Timezone: Asia/Colombo

-- 1. Customer Style Profiles Table
CREATE TABLE IF NOT EXISTS public.customer_style_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL UNIQUE REFERENCES public.customers(id) ON DELETE CASCADE,
  haircut_name TEXT,
  fade_type TEXT,
  guard_number TEXT,
  top_length TEXT,
  beard_style TEXT,
  preferred_staff_id UUID REFERENCES public.staff(id) ON DELETE SET NULL,
  products_used TEXT,
  quiet_appointment BOOLEAN NOT NULL DEFAULT false,
  customer_notes TEXT,
  internal_staff_notes TEXT,
  photo_consent_granted BOOLEAN NOT NULL DEFAULT false,
  photo_consent_updated_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 2. Private Customer Reference Photos Table (Never publicly exposed)
CREATE TABLE IF NOT EXISTS public.customer_reference_photos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES public.customers(id) ON DELETE CASCADE,
  storage_path TEXT NOT NULL UNIQUE,
  mime_type TEXT NOT NULL CHECK (mime_type IN ('image/jpeg', 'image/png', 'image/webp')),
  file_size_bytes INT NOT NULL CHECK (file_size_bytes > 0 AND file_size_bytes <= 5242880),
  is_active BOOLEAN NOT NULL DEFAULT true,
  consent_recorded_at TIMESTAMPTZ NOT NULL,
  revoked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_customer_ref_photos_customer ON public.customer_reference_photos(customer_id);

-- 3. Sensitive Photo Access Audit Log
CREATE TABLE IF NOT EXISTS public.photo_access_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  photo_id UUID NOT NULL REFERENCES public.customer_reference_photos(id) ON DELETE CASCADE,
  customer_id UUID NOT NULL REFERENCES public.customers(id) ON DELETE CASCADE,
  actor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  actor_role TEXT NOT NULL,
  action TEXT NOT NULL CHECK (action IN ('upload', 'signed_url_issued', 'revoked', 'deleted')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 4. Enable Row Level Security (RLS)
ALTER TABLE public.customer_style_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customer_reference_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.photo_access_logs ENABLE ROW LEVEL SECURITY;

-- 5. RLS Policies
CREATE POLICY "Staff can manage customer style profiles"
  ON public.customer_style_profiles FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('owner', 'admin', 'manager', 'receptionist', 'barber', 'staff')
    )
  );

CREATE POLICY "Staff can access consented reference photos"
  ON public.customer_reference_photos FOR ALL
  TO authenticated
  USING (
    is_active = true
    AND EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('owner', 'admin', 'manager', 'receptionist', 'barber', 'staff')
    )
  );

CREATE POLICY "Managers and owners can view photo access logs"
  ON public.photo_access_logs FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('owner', 'admin', 'manager')
    )
  );
