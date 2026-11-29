-- RUKA BARBER: Migration 005 - Payment Intents, Payments & Audit Events Schema
-- Stage 4: Payments
-- Timezone: Asia/Colombo | Currency: LKR

-- 1. Payment Intents Table
CREATE TABLE IF NOT EXISTS public.payment_intents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id TEXT NOT NULL UNIQUE,
  purpose TEXT NOT NULL CHECK (purpose IN ('membership_purchase', 'booking_deposit', 'booking_full')),
  customer_id UUID REFERENCES public.customers(id) ON DELETE SET NULL,
  booking_id UUID REFERENCES public.bookings(id) ON DELETE SET NULL,
  plan_id UUID REFERENCES public.membership_plans(id) ON DELETE SET NULL,
  expected_amount_lkr INT NOT NULL CHECK (expected_amount_lkr > 0),
  currency TEXT NOT NULL DEFAULT 'LKR' CHECK (currency = 'LKR'),
  provider TEXT NOT NULL DEFAULT 'payhere',
  provider_mode TEXT NOT NULL DEFAULT 'sandbox' CHECK (provider_mode IN ('sandbox', 'live')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'successful', 'failed', 'cancelled', 'expired')),
  expires_at TIMESTAMPTZ NOT NULL,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_payment_intents_order_id ON public.payment_intents(order_id);
CREATE INDEX IF NOT EXISTS idx_payment_intents_status ON public.payment_intents(status);
CREATE INDEX IF NOT EXISTS idx_payment_intents_customer ON public.payment_intents(customer_id);

-- 2. Payments Table (Settled or Final Outcome Records)
CREATE TABLE IF NOT EXISTS public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_intent_id UUID NOT NULL REFERENCES public.payment_intents(id) ON DELETE RESTRICT,
  order_id TEXT NOT NULL,
  provider TEXT NOT NULL DEFAULT 'payhere',
  provider_payment_id TEXT, -- e.g. PayHere payment_id
  amount_lkr INT NOT NULL CHECK (amount_lkr > 0),
  currency TEXT NOT NULL DEFAULT 'LKR' CHECK (currency = 'LKR'),
  payment_method TEXT, -- e.g. 'VISA', 'MASTER', 'LANKAQR', 'GENIE'
  status TEXT NOT NULL CHECK (status IN ('successful', 'failed', 'refunded', 'chargeback')),
  settled_at TIMESTAMPTZ,
  raw_response JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_payments_order_id ON public.payments(order_id);
CREATE INDEX IF NOT EXISTS idx_payments_intent_id ON public.payments(payment_intent_id);
CREATE INDEX IF NOT EXISTS idx_payments_status ON public.payments(status);

-- 3. Payment Events Audit Table (Callbacks & Signature Logs)
CREATE TABLE IF NOT EXISTS public.payment_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id TEXT NOT NULL,
  provider TEXT NOT NULL DEFAULT 'payhere',
  provider_event_id TEXT,
  signature_valid BOOLEAN NOT NULL,
  status_code INT,
  sanitized_payload JSONB NOT NULL, -- Card numbers and secrets strictly omitted
  ip_address TEXT,
  idempotency_key TEXT UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_payment_events_order_id ON public.payment_events(order_id);
CREATE INDEX IF NOT EXISTS idx_payment_events_idempotency ON public.payment_events(idempotency_key);

-- 4. Enable Row Level Security (RLS)
ALTER TABLE public.payment_intents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_events ENABLE ROW LEVEL SECURITY;

-- 5. RLS Policies
-- Payment Intents: Customer can view their own, Staff can view all
CREATE POLICY "Customers can view their own payment intents"
  ON public.payment_intents FOR SELECT
  TO authenticated
  USING (
    customer_id IN (
      SELECT id FROM public.customers WHERE profile_id = auth.uid()
    )
    OR
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('owner', 'admin', 'manager', 'receptionist', 'barber', 'staff')
    )
  );

-- Staff can view all payments
CREATE POLICY "Staff can view all payments"
  ON public.payments FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('owner', 'admin', 'manager', 'receptionist', 'staff')
    )
  );

-- Only Managers and Owners can view raw payment audit events
CREATE POLICY "Managers and owners can view payment events"
  ON public.payment_events FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('owner', 'admin', 'manager')
    )
  );
