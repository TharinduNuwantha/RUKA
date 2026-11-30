-- RUKA BARBER: Migration 009 - CMS, Gallery, Promotions & Reviews Schema
-- Stage 5: Public Experience
-- Timezone: Asia/Colombo

-- 1. Localized CMS Sections
CREATE TABLE IF NOT EXISTS public.cms_sections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  section_key TEXT NOT NULL UNIQUE,
  title_en TEXT NOT NULL,
  title_si TEXT NOT NULL,
  body_en TEXT NOT NULL,
  body_si TEXT NOT NULL,
  seo_title_en TEXT,
  seo_title_si TEXT,
  seo_desc_en TEXT,
  seo_desc_si TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 2. Public Gallery Items (Strictly separate from private-style-photos)
CREATE TABLE IF NOT EXISTS public.gallery_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  image_url TEXT NOT NULL,
  caption_en TEXT NOT NULL,
  caption_si TEXT NOT NULL,
  alt_text_en TEXT NOT NULL,
  alt_text_si TEXT NOT NULL,
  display_order INT NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT false,
  rights_source TEXT NOT NULL,
  model_consent_recorded BOOLEAN NOT NULL DEFAULT false,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 3. Promotions
CREATE TABLE IF NOT EXISTS public.promotions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  title_en TEXT NOT NULL,
  title_si TEXT NOT NULL,
  description_en TEXT NOT NULL,
  description_si TEXT NOT NULL,
  discount_percent INT NOT NULL CHECK (discount_percent >= 1 AND discount_percent <= 50),
  eligible_service_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ NOT NULL,
  terms_en TEXT NOT NULL,
  terms_si TEXT NOT NULL,
  is_published BOOLEAN NOT NULL DEFAULT false,
  is_active BOOLEAN NOT NULL DEFAULT true,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 4. Customer Reviews (Moderated, genuine visits only)
CREATE TABLE IF NOT EXISTS public.customer_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name TEXT NOT NULL,
  rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment_en TEXT NOT NULL,
  comment_si TEXT,
  booking_reference TEXT,
  is_verified_visit BOOLEAN NOT NULL DEFAULT false,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  moderated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  moderated_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 5. Enable RLS
ALTER TABLE public.cms_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.promotions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customer_reviews ENABLE ROW LEVEL SECURITY;

-- 6. RLS Policies
CREATE POLICY "Public can read published CMS sections"
  ON public.cms_sections FOR SELECT USING (status = 'published');

CREATE POLICY "Public can read published gallery items"
  ON public.gallery_items FOR SELECT USING (is_published = true);

CREATE POLICY "Public can read active published promotions"
  ON public.promotions FOR SELECT USING (is_published = true AND is_active = true);

CREATE POLICY "Public can read approved reviews"
  ON public.customer_reviews FOR SELECT USING (status = 'approved');

CREATE POLICY "Managers can manage CMS, gallery, promotions, reviews"
  ON public.cms_sections FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid() AND profiles.role IN ('owner', 'admin', 'manager')
    )
  );
