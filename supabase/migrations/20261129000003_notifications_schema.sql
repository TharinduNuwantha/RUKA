-- RUKA BARBER: Migration 003 - Notification Outbox, Delivery Attempts & Audit Schema
-- Stage 3: Booking (Notification Outbox and Customer Contact Actions)
-- Timezone: Asia/Colombo | Currency: LKR

-- 1. Enums for notification channels, types, and delivery statuses
DO $$ BEGIN
  CREATE TYPE public.notification_channel AS ENUM (
    'email',
    'sms',
    'whatsapp_link'
  );
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE public.notification_type AS ENUM (
    'booking_confirmed',
    'booking_rescheduled',
    'booking_cancelled',
    'booking_reminder',
    'membership_activated',
    'payment_received',
    'marketing_promo'
  );
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE public.notification_status AS ENUM (
    'pending',
    'processing',
    'sent',
    'failed',
    'opted_out',
    'not_configured'
  );
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- 2. Notification Outbox Table (Durable, idempotent outbox records)
CREATE TABLE IF NOT EXISTS public.notification_outbox (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  idempotency_key TEXT NOT NULL UNIQUE,
  recipient_phone TEXT,
  recipient_email TEXT,
  recipient_name TEXT NOT NULL,
  channel public.notification_channel NOT NULL,
  notification_type public.notification_type NOT NULL,
  locale TEXT NOT NULL DEFAULT 'en',
  is_marketing BOOLEAN NOT NULL DEFAULT FALSE,
  status public.notification_status NOT NULL DEFAULT 'pending',
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  rendered_subject TEXT,
  rendered_content TEXT NOT NULL,
  booking_id UUID REFERENCES public.bookings(id) ON DELETE SET NULL,
  retry_count INT NOT NULL DEFAULT 0,
  max_retries INT NOT NULL DEFAULT 3,
  last_error TEXT,
  sent_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_notification_outbox_status ON public.notification_outbox(status);
CREATE INDEX IF NOT EXISTS idx_notification_outbox_type ON public.notification_outbox(notification_type);
CREATE INDEX IF NOT EXISTS idx_notification_outbox_booking ON public.notification_outbox(booking_id);
CREATE INDEX IF NOT EXISTS idx_notification_outbox_created ON public.notification_outbox(created_at);

-- 3. Notification Attempts Table (Audit log of external provider delivery trials)
CREATE TABLE IF NOT EXISTS public.notification_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  outbox_id UUID NOT NULL REFERENCES public.notification_outbox(id) ON DELETE CASCADE,
  provider TEXT NOT NULL,
  status public.notification_status NOT NULL,
  response_code TEXT,
  response_summary TEXT, -- Must never log auth tokens, passwords, or customer private secrets
  attempted_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_notification_attempts_outbox ON public.notification_attempts(outbox_id);

-- 4. Row Level Security (RLS)
ALTER TABLE public.notification_outbox ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notification_attempts ENABLE ROW LEVEL SECURITY;

-- Deny all public access; only authorized staff/service role can access outbox
CREATE POLICY "Staff can view notification outbox"
  ON public.notification_outbox
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('owner', 'admin', 'manager', 'receptionist', 'staff')
    )
  );

CREATE POLICY "Managers can manage notification outbox"
  ON public.notification_outbox
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('owner', 'admin', 'manager')
    )
  );

CREATE POLICY "Staff can view delivery attempts"
  ON public.notification_attempts
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('owner', 'admin', 'manager', 'receptionist', 'staff')
    )
  );
