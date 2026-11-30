-- RUKA BARBER: Migration 006 - POS Receipts, Split Payments & Refund Records Schema
-- Stage 4: Offline Payments, Deposits & POS
-- Timezone: Asia/Colombo | Currency: LKR

-- 1. POS Receipts Table
CREATE TABLE IF NOT EXISTS public.pos_receipts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  receipt_number TEXT NOT NULL UNIQUE,
  booking_id UUID REFERENCES public.bookings(id) ON DELETE SET NULL,
  customer_id UUID REFERENCES public.customers(id) ON DELETE SET NULL,
  membership_id UUID REFERENCES public.customer_memberships(id) ON DELETE SET NULL,
  staff_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  staff_name TEXT NOT NULL,
  total_due_lkr INT NOT NULL CHECK (total_due_lkr >= 0),
  total_tendered_lkr INT NOT NULL CHECK (total_tendered_lkr >= 0),
  change_returned_lkr INT NOT NULL DEFAULT 0 CHECK (change_returned_lkr >= 0),
  status TEXT NOT NULL DEFAULT 'issued' CHECK (status IN ('issued', 'voided', 'refunded', 'partially_refunded')),
  items_breakdown JSONB NOT NULL DEFAULT '[]'::jsonb,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_pos_receipts_number ON public.pos_receipts(receipt_number);
CREATE INDEX IF NOT EXISTS idx_pos_receipts_booking ON public.pos_receipts(booking_id);
CREATE INDEX IF NOT EXISTS idx_pos_receipts_customer ON public.pos_receipts(customer_id);
CREATE INDEX IF NOT EXISTS idx_pos_receipts_created ON public.pos_receipts(created_at);

-- 2. POS Payment Entries Table (Supports Split Tenders)
CREATE TABLE IF NOT EXISTS public.pos_payment_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  receipt_id UUID NOT NULL REFERENCES public.pos_receipts(id) ON DELETE CASCADE,
  payment_method TEXT NOT NULL CHECK (payment_method IN ('cash', 'card_pos', 'lanka_qr', 'bank_transfer', 'payhere')),
  amount_lkr INT NOT NULL CHECK (amount_lkr > 0),
  reference_note TEXT,
  verification_status TEXT NOT NULL DEFAULT 'verified' CHECK (verification_status IN ('pending_verification', 'verified', 'rejected')),
  verified_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_pos_payment_entries_receipt ON public.pos_payment_entries(receipt_id);
CREATE INDEX IF NOT EXISTS idx_pos_payment_entries_method ON public.pos_payment_entries(payment_method);
CREATE INDEX IF NOT EXISTS idx_pos_payment_entries_status ON public.pos_payment_entries(verification_status);

-- 3. Refund Records Table
CREATE TABLE IF NOT EXISTS public.refund_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  receipt_id UUID REFERENCES public.pos_receipts(id) ON DELETE SET NULL,
  booking_id UUID REFERENCES public.bookings(id) ON DELETE SET NULL,
  refund_number TEXT NOT NULL UNIQUE,
  amount_lkr INT NOT NULL CHECK (amount_lkr > 0),
  reason TEXT NOT NULL,
  refund_method TEXT NOT NULL CHECK (refund_method IN ('cash', 'card_reversal', 'bank_transfer', 'store_credit')),
  status TEXT NOT NULL DEFAULT 'requested' CHECK (status IN ('requested', 'approved', 'processed', 'rejected')),
  requested_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  approved_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  processed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  processed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_refund_records_receipt ON public.refund_records(receipt_id);
CREATE INDEX IF NOT EXISTS idx_refund_records_number ON public.refund_records(refund_number);
CREATE INDEX IF NOT EXISTS idx_refund_records_status ON public.refund_records(status);

-- 4. Enable Row Level Security (RLS)
ALTER TABLE public.pos_receipts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pos_payment_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.refund_records ENABLE ROW LEVEL SECURITY;

-- 5. RLS Policies
-- Staff, Receptionists, Managers, Owners can view and create POS receipts
CREATE POLICY "Staff can view pos receipts"
  ON public.pos_receipts FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('owner', 'admin', 'manager', 'receptionist', 'staff')
    )
  );

CREATE POLICY "Staff can create pos receipts"
  ON public.pos_receipts FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('owner', 'admin', 'manager', 'receptionist', 'staff')
    )
  );

-- Customers can view their own receipts
CREATE POLICY "Customers can view their own receipts"
  ON public.pos_receipts FOR SELECT
  TO authenticated
  USING (
    customer_id IN (
      SELECT id FROM public.customers WHERE profile_id = auth.uid()
    )
  );

-- Staff can view and insert payment entries
CREATE POLICY "Staff can view pos payment entries"
  ON public.pos_payment_entries FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('owner', 'admin', 'manager', 'receptionist', 'staff')
    )
  );

CREATE POLICY "Staff can create pos payment entries"
  ON public.pos_payment_entries FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('owner', 'admin', 'manager', 'receptionist', 'staff')
    )
  );

-- Only managers and owners can approve/process refunds
CREATE POLICY "Staff can view refunds"
  ON public.refund_records FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('owner', 'admin', 'manager', 'receptionist', 'staff')
    )
  );

CREATE POLICY "Managers and owners can insert/update refunds"
  ON public.refund_records FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('owner', 'admin', 'manager')
    )
  );
