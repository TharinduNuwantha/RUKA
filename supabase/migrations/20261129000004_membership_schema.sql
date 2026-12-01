-- RUKA BARBER: Migration 004 - Membership Plans, Entitlements & Credit Ledger Schema
-- Stage 4: Membership
-- Timezone: Asia/Colombo | Currency: LKR

-- 1. Membership Plans Table
CREATE TABLE IF NOT EXISTS public.membership_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  name_en TEXT NOT NULL,
  name_si TEXT NOT NULL,
  description_en TEXT,
  description_si TEXT,
  price_lkr INT NOT NULL CHECK (price_lkr >= 0),
  currency TEXT NOT NULL DEFAULT 'LKR' CHECK (currency = 'LKR'),
  cycle_days INT NOT NULL DEFAULT 30 CHECK (cycle_days > 0),
  is_active BOOLEAN NOT NULL DEFAULT true,
  is_published BOOLEAN NOT NULL DEFAULT false, -- Draft until owner explicitly approves and publishes
  display_order INT NOT NULL DEFAULT 0,
  terms_en TEXT,
  terms_si TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_membership_plans_active_pub ON public.membership_plans(is_active, is_published);

-- 2. Membership Entitlements Table
CREATE TABLE IF NOT EXISTS public.membership_entitlements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_id UUID NOT NULL REFERENCES public.membership_plans(id) ON DELETE CASCADE,
  service_id UUID REFERENCES public.services(id) ON DELETE SET NULL,
  category_id UUID REFERENCES public.service_categories(id) ON DELETE SET NULL,
  title_en TEXT NOT NULL,
  title_si TEXT NOT NULL,
  credit_quantity INT NOT NULL DEFAULT 0 CHECK (credit_quantity >= 0),
  discount_percentage INT NOT NULL DEFAULT 0 CHECK (discount_percentage >= 0 AND discount_percentage <= 100),
  is_discount_eligible BOOLEAN NOT NULL DEFAULT false,
  preferred_barber_access BOOLEAN NOT NULL DEFAULT false,
  early_booking_access BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_membership_entitlements_plan ON public.membership_entitlements(plan_id);

-- 3. Customer Memberships (Purchased Memberships)
CREATE TABLE IF NOT EXISTS public.customer_memberships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES public.customers(id) ON DELETE RESTRICT,
  plan_id UUID NOT NULL REFERENCES public.membership_plans(id) ON DELETE RESTRICT,
  membership_number TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'expired', 'cancelled')),
  plan_snapshot JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_customer_memberships_cust ON public.customer_memberships(customer_id);
CREATE INDEX IF NOT EXISTS idx_customer_memberships_status ON public.customer_memberships(status);

-- 4. Membership Cycles
CREATE TABLE IF NOT EXISTS public.membership_cycles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  membership_id UUID NOT NULL REFERENCES public.customer_memberships(id) ON DELETE CASCADE,
  cycle_number INT NOT NULL DEFAULT 1,
  start_at TIMESTAMPTZ NOT NULL,
  end_at TIMESTAMPTZ NOT NULL CHECK (end_at > start_at),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'expired', 'cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_membership_cycles_membership ON public.membership_cycles(membership_id);

-- 5. Membership Credit Ledger (Append-Only)
CREATE TABLE IF NOT EXISTS public.membership_credit_ledger (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  membership_id UUID NOT NULL REFERENCES public.customer_memberships(id) ON DELETE CASCADE,
  cycle_id UUID NOT NULL REFERENCES public.membership_cycles(id) ON DELETE CASCADE,
  entry_type TEXT NOT NULL CHECK (entry_type IN ('grant', 'reserve', 'redeem', 'release', 'expire', 'adjustment')),
  service_id UUID REFERENCES public.services(id) ON DELETE SET NULL,
  category_id UUID REFERENCES public.service_categories(id) ON DELETE SET NULL,
  quantity INT NOT NULL CHECK (quantity > 0),
  booking_id UUID REFERENCES public.bookings(id) ON DELETE SET NULL,
  booking_item_id UUID REFERENCES public.booking_items(id) ON DELETE SET NULL,
  notes TEXT,
  actor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  idempotency_key TEXT UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_membership_ledger_cycle ON public.membership_credit_ledger(cycle_id);
CREATE INDEX IF NOT EXISTS idx_membership_ledger_membership ON public.membership_credit_ledger(membership_id);
CREATE INDEX IF NOT EXISTS idx_membership_ledger_booking ON public.membership_credit_ledger(booking_id);

-- 6. Enable Row Level Security (RLS)
ALTER TABLE public.membership_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.membership_entitlements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customer_memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.membership_cycles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.membership_credit_ledger ENABLE ROW LEVEL SECURITY;

-- 7. RLS Policies
-- Public can view active and published plans
CREATE POLICY "Public can view published active membership plans"
  ON public.membership_plans FOR SELECT
  USING (is_active = true AND is_published = true);

-- Staff, managers, owners can view all plans
CREATE POLICY "Staff can view all membership plans"
  ON public.membership_plans FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('owner', 'admin', 'manager', 'receptionist', 'barber', 'staff')
    )
  );

-- Only manager and owner can mutate plans
CREATE POLICY "Managers and owners can insert membership plans"
  ON public.membership_plans FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('owner', 'admin', 'manager')
    )
  );

CREATE POLICY "Managers and owners can update membership plans"
  ON public.membership_plans FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('owner', 'admin', 'manager')
    )
  );

-- Entitlements: Public can view entitlements for published plans
CREATE POLICY "Public can view entitlements for published plans"
  ON public.membership_entitlements FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.membership_plans
      WHERE membership_plans.id = membership_entitlements.plan_id
      AND membership_plans.is_active = true
      AND membership_plans.is_published = true
    )
  );

-- Staff can view all entitlements
CREATE POLICY "Staff can view all entitlements"
  ON public.membership_entitlements FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('owner', 'admin', 'manager', 'receptionist', 'barber', 'staff')
    )
  );

CREATE POLICY "Managers and owners can mutate entitlements"
  ON public.membership_entitlements FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('owner', 'admin', 'manager')
    )
  );

-- Customer Memberships RLS: Customer can view their own, Staff can view all
CREATE POLICY "Customers can view their own memberships"
  ON public.customer_memberships FOR SELECT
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

CREATE POLICY "Staff can view all membership cycles"
  ON public.membership_cycles FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.customer_memberships cm
      JOIN public.customers c ON c.id = cm.customer_id
      WHERE cm.id = membership_cycles.membership_id
      AND (
        c.profile_id = auth.uid()
        OR EXISTS (
          SELECT 1 FROM public.profiles p
          WHERE p.id = auth.uid()
          AND p.role IN ('owner', 'admin', 'manager', 'receptionist', 'barber', 'staff')
        )
      )
    )
  );

CREATE POLICY "Staff can view all membership credit ledger entries"
  ON public.membership_credit_ledger FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.customer_memberships cm
      JOIN public.customers c ON c.id = cm.customer_id
      WHERE cm.id = membership_credit_ledger.membership_id
      AND (
        c.profile_id = auth.uid()
        OR EXISTS (
          SELECT 1 FROM public.profiles p
          WHERE p.id = auth.uid()
          AND p.role IN ('owner', 'admin', 'manager', 'receptionist', 'barber', 'staff')
        )
      )
    )
  );

-- 8. Seed Proposed Draft Packages (is_published = false)
INSERT INTO public.membership_plans (
  id, code, name_en, name_si, description_en, description_si, price_lkr, currency, cycle_days, is_active, is_published, display_order, terms_en, terms_si
) VALUES
(
  'a1000000-0000-4000-8000-000000000001',
  'essential',
  'RUKA Essential',
  'රුකා එසෙන්ෂල්',
  'Essential monthly grooming for the modern gentleman. Includes 1 haircut and 1 hair wash.',
  'නවීන මහත්වරුන් සඳහා අත්‍යවශ්‍ය මාසික සත්කාරය. කොණ්ඩ කැපීමක් සහ හිසකෙස් සේදීමක් ඇතුළත් වේ.',
  1690,
  'LKR',
  30,
  true,
  false, -- Draft proposal until owner approval
  1,
  'Valid for 30 days from activation. Unused credits expire at end of cycle. Non-transferable.',
  'ක්‍රියාත්මක කළ දින සිට දින 30ක් වලංගු වේ. භාවිත නොකළ වාර අවසානයේදී කල් ඉකුත් වේ. වෙනත් අයෙකුට පැවරිය නොහැක.'
),
(
  'a1000000-0000-4000-8000-000000000002',
  'regular',
  'RUKA Regular',
  'රුකා රෙගියුලර්',
  'Complete bi-weekly styling with beard care and member privileges. Includes 2 haircuts, 1 beard trim, and 5% add-on discount.',
  'සති දෙකකට වරක් සම්පූර්ණ මෝස්තර සහ රැවුල සත්කාර. කොණ්ඩ කැපීම් 2ක්, රැවුල කැපීමක් සහ 5%ක අමතර වට්ටමක් ඇතුළත් වේ.',
  3290,
  'LKR',
  30,
  true,
  false, -- Draft proposal until owner approval
  2,
  'Valid for 30 days from activation. 5% discount applies to eligible single add-on services. Non-transferable.',
  'ක්‍රියාත්මක කළ දින සිට දින 30ක් වලංගු වේ. අමතර සේවාවන් සඳහා 5%ක වට්ටමක් හිමිවේ. වෙනත් අයෙකුට පැවරිය නොහැක.'
),
(
  'a1000000-0000-4000-8000-000000000003',
  'signature',
  'RUKA Signature',
  'රුකා සිග්නේචර්',
  'The ultimate grooming ritual. Includes 2 haircuts, 2 beard trims, 1 head massage, 1 hair wash, preferred barber access, and 10% add-on discount.',
  'උසස්ම මට්ටමේ පෞද්ගලික සත්කාරය. කොණ්ඩ කැපීම් 2ක්, රැවුල කැපීම් 2ක්, හිස සම්බාහනයක්, හිසකෙස් සේදීමක් සහ 10%ක වට්ටමක් ඇතුළත් වේ.',
  4790,
  'LKR',
  30,
  true,
  false, -- Draft proposal until owner approval
  3,
  'Valid for 30 days from activation. Priority booking and preferred barber booking included. 10% add-on discount applies.',
  'ක්‍රියාත්මක කළ දින සිට දින 30ක් වලංගු වේ. ප්‍රමුඛතා වෙන්කිරීම් සහ කැමති බාබර්වරයෙකු තෝරාගැනීමේ හැකියාව. 10%ක අමතර වට්ටමක් හිමිවේ.'
)
ON CONFLICT (code) DO NOTHING;

-- Seed Entitlements for Draft Plans
-- Essential: 1 Classic Haircut, 1 Hair Wash
INSERT INTO public.membership_entitlements (
  plan_id, service_id, category_id, title_en, title_si, credit_quantity, discount_percentage, is_discount_eligible, preferred_barber_access, early_booking_access
) VALUES
(
  'a1000000-0000-4000-8000-000000000001',
  (SELECT id FROM public.services WHERE code = 'classic_haircut' LIMIT 1), -- Classic Men's Haircut
  NULL,
  '1 Classic Men''s Haircut',
  'ක්ලැසික් කොණ්ඩ කැපීම 1ක්',
  1,
  0,
  false,
  false,
  false
),
(
  'a1000000-0000-4000-8000-000000000001',
  NULL,
  (SELECT id FROM public.service_categories WHERE code = 'hair_wash' LIMIT 1), -- Hair Wash Category
  '1 Refreshing Hair Wash',
  'හිසකෙස් සේදීම 1ක්',
  1,
  0,
  false,
  false,
  false
),
-- Regular: 2 Classic Haircuts, 1 Beard Trim, 5% add-on discount, early booking access
(
  'a1000000-0000-4000-8000-000000000002',
  (SELECT id FROM public.services WHERE code = 'classic_haircut' LIMIT 1), -- Classic Men's Haircut
  NULL,
  '2 Classic Men''s Haircuts',
  'ක්ලැසික් කොණ්ඩ කැපීම් 2ක්',
  2,
  0,
  false,
  false,
  false
),
(
  'a1000000-0000-4000-8000-000000000002',
  (SELECT id FROM public.services WHERE code = 'beard_trim' LIMIT 1), -- Beard Trim & Shape
  NULL,
  '1 Beard Trim & Shape',
  'රැවුල හැඩගැන්වීම 1ක්',
  1,
  0,
  false,
  false,
  false
),
(
  'a1000000-0000-4000-8000-000000000002',
  NULL,
  NULL,
  '5% Off Eligible Add-ons & Early Booking',
  'අමතර සේවාවන් සඳහා 5%ක වට්ටමක් සහ කල්තියා වෙන්කිරීම්',
  0,
  5,
  true,
  false,
  true
),
-- Signature: 2 Classic Haircuts, 2 Beard Trims, 1 Head Massage, 1 Hair Wash, 10% add-on discount, preferred barber, early booking
(
  'a1000000-0000-4000-8000-000000000003',
  (SELECT id FROM public.services WHERE code = 'classic_haircut' LIMIT 1), -- Classic Men's Haircut
  NULL,
  '2 Classic Men''s Haircuts',
  'ක්ලැසික් කොණ්ඩ කැපීම් 2ක්',
  2,
  0,
  false,
  false,
  false
),
(
  'a1000000-0000-4000-8000-000000000003',
  (SELECT id FROM public.services WHERE code = 'beard_trim' LIMIT 1), -- Beard Trim & Shape
  NULL,
  '2 Beard Trims & Shaping',
  'රැවුල හැඩගැන්වීම් 2ක්',
  2,
  0,
  false,
  false,
  false
),
(
  'a1000000-0000-4000-8000-000000000003',
  (SELECT id FROM public.services WHERE code = 'head_massage' LIMIT 1), -- Herbal Oil Head Massage
  NULL,
  '1 Herbal Oil Head Massage',
  'තෙල් හිස සම්බාහනය 1ක්',
  1,
  0,
  false,
  false,
  false
),
(
  'a1000000-0000-4000-8000-000000000003',
  NULL,
  (SELECT id FROM public.service_categories WHERE code = 'hair_wash' LIMIT 1), -- Hair Wash Category
  '1 Refreshing Hair Wash',
  'හිසකෙස් සේදීම 1ක්',
  1,
  0,
  false,
  false,
  false
),
(
  'a1000000-0000-4000-8000-000000000003',
  NULL,
  NULL,
  '10% Off Add-ons, Preferred Barber & Early Access',
  '10%ක වට්ටමක්, කැමති බාබර්වරයා තෝරාගැනීම සහ කල්තියා වෙන්කිරීම්',
  0,
  10,
  true,
  true,
  true
);
