-- RUKA BARBER: Development / Demo Fixtures Seed
-- IMPORTANT: These are draft sample fixtures for local and staging development only.
-- Service prices and staff roster must be confirmed with the owner before production publication.

-- 1. Baseline Service Categories (All 8 Required Categories)
INSERT INTO public.service_categories (id, code, name_en, name_si, description_en, description_si, display_order, is_active)
VALUES
  ('c1000000-0000-0000-0000-000000000001', 'haircuts', 'Haircuts', 'කොණ්ඩ කැපීම', 'Precision cuts and fades tailored to your style', 'ඔබගේ විලාසිතාවට සරිලන කොණ්ඩ කැපීම්', 1, true),
  ('c1000000-0000-0000-0000-000000000002', 'beard', 'Beard & Shaving', 'රැවුල කැපීම සහ සැකසීම', 'Hot towel shaves, beard trimming and contouring', 'උණුසුම් තුවා රැවුල කැපීම සහ හැඩගැන්වීම්', 2, true),
  ('c1000000-0000-0000-0000-000000000003', 'head_massage', 'Head Massage', 'හිස සම්බාහනය', 'Relaxing scalp and traditional herbal oil massage', 'සාම්ප්‍රදායික තෙල් සහ හිස්කබල සම්බාහනය', 3, true),
  ('c1000000-0000-0000-0000-000000000004', 'hair_wash', 'Hair Wash', 'හිසකෙස් සේදීම', 'Refreshing hair wash, scalp cleanse and blow-dry', 'හිසකෙස් පිරිසිදු කිරීම සහ වියළීම', 4, true),
  ('c1000000-0000-0000-0000-000000000005', 'facial_skincare', 'Facial & Skincare', 'මුහුණ සහ සම රැකවරණය', 'Revitalizing herbal scrubs and deep cleansing facials', 'ස්වභාවික ඖෂධීය මුහුණ සහ සම සත්කාර', 5, true),
  ('c1000000-0000-0000-0000-000000000006', 'hair_coloring', 'Hair Coloring', 'හිසකෙස් වර්ණ ගැන්වීම', 'Natural grey blending, beard coloring and premium shades', 'ස්වභාවික පැහැ ගැන්වීම සහ වර්ණ ගැන්වීම්', 6, true),
  ('c1000000-0000-0000-0000-000000000007', 'treatments', 'Hair Treatments', 'හිසකෙස් ප්‍රතිකාර', 'Deep conditioning and scalp repair treatments', 'හිස්කබල පෝෂණය සහ ප්‍රතිකාර', 7, true),
  ('c1000000-0000-0000-0000-000000000008', 'kids_haircuts', 'Kids Haircuts', 'ළමා කොණ්ඩ කැපීම්', 'Patient and gentle haircuts for young gentlemen under 12', 'අවුරුදු 12ට අඩු දරුවන් සඳහා කොණ්ඩ කැපීම', 8, true)
ON CONFLICT (code) DO NOTHING;

-- 2. Baseline Services (Proposed LKR pricing from Brief - Unapproved Drafts)
INSERT INTO public.services (id, category_id, code, name_en, name_si, description_en, description_si, price_lkr, duration_minutes, buffer_minutes, is_quote_required, is_active, display_order)
VALUES
  -- Haircuts
  ('s1000000-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000001', 'classic_haircut', 'Classic Men''s Haircut', 'ක්ලැසික් කොණ්ඩ කැපීම', 'Standard consultation, cut and precision finish', 'සාම්ප්‍රදායික කොණ්ඩ කැපීම සහ නිමාව', 1500, 30, 5, false, true, 1),
  ('s1000000-0000-0000-0000-000000000002', 'c1000000-0000-0000-0000-000000000001', 'skin_fade', 'Skin Fade / Taper Fade', 'ස්කින් ෆේඩ් / ටේපර් ෆේඩ්', 'Seamless fade blending down to the skin', 'නිරවද්‍ය ස්කින් ෆේඩ් විලාසිතාව', 1800, 45, 5, false, true, 2),
  ('s1000000-0000-0000-0000-000000000003', 'c1000000-0000-0000-0000-000000000001', 'scissor_cut', 'Scissor Cut & Styling', 'කතුරු කොණ්ඩ කැපීම සහ මෝස්තරය', 'Full shear precision cut for longer or layered styles', 'දිගු කෙස් සඳහා පූර්ණ කතුරු කැපීම සහ විලාසිතා', 1700, 40, 5, false, true, 3),

  -- Beard & Shaving
  ('s1000000-0000-0000-0000-000000000004', 'c1000000-0000-0000-0000-000000000002', 'beard_trim', 'Beard Trim & Shape', 'රැවුල හැඩගැන්වීම', 'Beard detailing with hot towel and balm', 'රැවුල කපා හැඩගැන්වීම සහ තුවා සත්කාරය', 600, 20, 5, false, true, 1),
  ('s1000000-0000-0000-0000-000000000005', 'c1000000-0000-0000-0000-000000000002', 'clean_shave', 'Traditional Clean Shave', 'පිරිසිදු රැවුල කැපීම', 'Classic straight-razor shave with warm lather', 'සාම්ප්‍රදායික පිරිසිදු රේසර් රැවුල කැපීම', 800, 25, 5, false, true, 2),
  ('s1000000-0000-0000-0000-000000000006', 'c1000000-0000-0000-0000-000000000002', 'moustache_trim', 'Moustache Trim & Style', 'උඩු රැවුල සැකසීම', 'Precision styling and contouring for moustaches', 'උඩු රැවුල මනාව කැපීම සහ හැඩගැන්වීම', 300, 15, 5, false, true, 3),

  -- Head Massage
  ('s1000000-0000-0000-0000-000000000007', 'c1000000-0000-0000-0000-000000000003', 'head_massage', 'Herbal Oil Head Massage', 'තෙල් හිස සම්බාහනය', 'Soothing 20-minute scalp massage with herbal oil', 'සුවපහසු ඖෂධීය තෙල් හිස සම්බාහනය', 900, 20, 5, false, true, 1),
  ('s1000000-0000-0000-0000-000000000008', 'c1000000-0000-0000-0000-000000000003', 'deep_scalp', 'Deep Scalp Therapy', 'ගැඹුරු හිස්කබල පෝෂණ ප්‍රතිකාරය', 'Acupressure and warm herbal oil head treatment', 'ඖෂධීය උණුසුම් තෙල් හිස්කබල සම්බාහනය', 1800, 30, 5, false, true, 2),

  -- Hair Wash
  ('s1000000-0000-0000-0000-000000000009', 'c1000000-0000-0000-0000-000000000004', 'quick_wash', 'Refreshing Hair Wash & Blow Dry', 'හිසකෙස් සේදීම සහ වියළීම', 'Invigorating hair wash followed by professional blow dry', 'ප්‍රබෝධමත් කෙස් සේදීම සහ බ්ලෝ ඩ්‍රයි නිමාව', 500, 15, 5, false, true, 1),

  -- Facial & Skincare
  ('s1000000-0000-0000-0000-000000000010', 'c1000000-0000-0000-0000-000000000005', 'herbal_scrub', 'Express Herbal Face Scrub', 'ඖෂධීය මුහුණු ස්ක්‍රබ් සත්කාරය', 'Gentle exfoliation with natural herbal ingredients', 'ස්වභාවික ඖෂධීය ද්‍රව්‍ය මගින් සම පිරිසිදු කිරීම', 1200, 25, 5, false, true, 1),
  ('s1000000-0000-0000-0000-000000000011', 'c1000000-0000-0000-0000-000000000005', 'charcoal_facial', 'Deep Cleansing Charcoal Facial', 'ගැඹුරු අඟුරු මුහුණු සත්කාරය', 'Purifying facial treatment for urban skin refresh', 'කුණු දුහුවිලි ඉවත් කර සම පිරිසිදු කිරීමේ ප්‍රතිකාරය', 2500, 45, 10, false, true, 2),

  -- Hair Coloring
  ('s1000000-0000-0000-0000-000000000012', 'c1000000-0000-0000-0000-000000000006', 'grey_blending', 'Grey Hair Blending', 'සුදු කෙස් ස්වභාවික වර්ණ ගැන්වීම', 'Subtle, natural-looking camouflage for grey hair', 'ස්වභාවික පෙනුම සුරැකෙන කෙස් වර්ණ ගැන්වීම', 2000, 35, 10, false, true, 1),
  ('s1000000-0000-0000-0000-000000000013', 'c1000000-0000-0000-0000-000000000006', 'custom_color', 'Custom Fashion Color / Highlights', 'විශේෂිත වර්ණ ගැන්වීම සහ හයිලයිට්ස්', 'Custom tone formulation; final quote depends on hair length and condition', 'කොණ්ඩයේ දිග සහ තත්ත්වය අනුව මිල තීරණය වේ', 4500, 60, 15, true, true, 2),

  -- Hair Treatments
  ('s1000000-0000-0000-0000-000000000014', 'c1000000-0000-0000-0000-000000000007', 'anti_dandruff', 'Anti-Dandruff Scalp Treatment', 'හිස්හොරි මර්දන ප්‍රතිකාරය', 'Medicated deep scalp cleansing and soothing treatment', 'හිස්හොරි සමනය කර හිස්කබල පිරිසිදු කරන ප්‍රතිකාරය', 2200, 40, 10, false, true, 1),
  ('s1000000-0000-0000-0000-000000000015', 'c1000000-0000-0000-0000-000000000007', 'keratin_smooth', 'Keratin Smooth Therapy', 'කෙරටින් සුමුදු ප්‍රතිකාරය', 'Professional hair smoothing therapy; quote consultation required', 'කොණ්ඩය සිනිඳු කරන ප්‍රතිකාරය; උපදෙස් අනුව මිල තීරණය වේ', 6000, 75, 15, true, true, 2),

  -- Kids Haircuts
  ('s1000000-0000-0000-0000-000000000016', 'c1000000-0000-0000-0000-000000000008', 'junior_cut', 'Junior Haircut (Under 12)', 'ළමා කොණ්ඩ කැපීම', 'Patient and careful haircut tailored for children', 'කුඩා දරුවන් සඳහා මනාව කොණ්ඩ කැපීම', 1000, 25, 5, false, true, 1)
ON CONFLICT (code) DO NOTHING;

-- 3. Business Operating Hours (Tue-Sun 09:00 - 20:00, Monday Closed)
-- 0=Sun, 1=Mon, 2=Tue, 3=Wed, 4=Thu, 5=Fri, 6=Sat
INSERT INTO public.business_hours (day_of_week, open_time, close_time, is_closed)
VALUES
  (0, '09:00:00', '20:00:00', false),
  (1, '09:00:00', '20:00:00', true),  -- Monday closed
  (2, '09:00:00', '20:00:00', false),
  (3, '09:00:00', '20:00:00', false),
  (4, '09:00:00', '20:00:00', false),
  (5, '09:00:00', '20:00:00', false),
  (6, '09:00:00', '20:00:00', false)
ON CONFLICT (day_of_week) DO NOTHING;

-- 4. Baseline Staff Profiles (Authentic Sri Lankan Staff Roster)
INSERT INTO public.staff (id, full_name, nickname, bio_en, bio_si, avatar_url, is_active, display_order)
VALUES
  (
    'b1000000-0000-0000-0000-000000000001',
    'Kasun Perera',
    'Kasun',
    'Senior Master Barber with over 10 years of precision cutting experience in Colombo. Specialist in skin fades, classic pompadours, and straight razor beard detailing.',
    'වසර 10කට වැඩි පළපුරුද්දක් සහිත ප්‍රධාන බාබර් ශිල්පී. ස්කින් ෆේඩ්, සාම්ප්‍රදායික කොණ්ඩ මෝස්තර සහ රේසර් රැවුල කැපීම පිළිබඳ විශේෂඥයෙකි.',
    '/images/barbers/kasun.jpg',
    true,
    1
  ),
  (
    'b1000000-0000-0000-0000-000000000002',
    'Dinuka Silva',
    'Dinuka',
    'Precision stylist and modern hair texture specialist. Trained in advanced shear techniques and contemporary men''s styling.',
    'නවීන කොණ්ඩ මෝස්තර සහ කතුරු කැපීම් පිළිබඳ විශේෂඥ බාබර් ශිල්පී.',
    '/images/barbers/dinuka.jpg',
    true,
    2
  ),
  (
    'b1000000-0000-0000-0000-000000000003',
    'Nuwan Fernando',
    'Nuwan',
    'Craftsman dedicated to classic gentleman grooming, hot towel treatments, and traditional Ceylon herbal oil therapy.',
    'උණුසුම් තුවා සත්කාර සහ සාම්ප්‍රදායික තෙල් සත්කාර පිළිබඳ නිපුන ශිල්පී.',
    '/images/barbers/nuwan.jpg',
    true,
    3
  )
ON CONFLICT (id) DO NOTHING;

-- 5. Staff Services (Skills Mapping)
INSERT INTO public.staff_services (staff_id, service_id)
VALUES
  -- Kasun does all Haircuts, Beard, and Head Massage
  ('b1000000-0000-0000-0000-000000000001', 's1000000-0000-0000-0000-000000000001'),
  ('b1000000-0000-0000-0000-000000000001', 's1000000-0000-0000-0000-000000000002'),
  ('b1000000-0000-0000-0000-000000000001', 's1000000-0000-0000-0000-000000000003'),
  ('b1000000-0000-0000-0000-000000000001', 's1000000-0000-0000-0000-000000000004'),
  ('b1000000-0000-0000-0000-000000000001', 's1000000-0000-0000-0000-000000000005'),
  ('b1000000-0000-0000-0000-000000000001', 's1000000-0000-0000-0000-000000000007'),

  -- Dinuka does Haircuts, Coloring, Treatments
  ('b1000000-0000-0000-0000-000000000002', 's1000000-0000-0000-0000-000000000001'),
  ('b1000000-0000-0000-0000-000000000002', 's1000000-0000-0000-0000-000000000002'),
  ('b1000000-0000-0000-0000-000000000002', 's1000000-0000-0000-0000-000000000003'),
  ('b1000000-0000-0000-0000-000000000002', 's1000000-0000-0000-0000-000000000012'),
  ('b1000000-0000-0000-0000-000000000002', 's1000000-0000-0000-0000-000000000013'),

  -- Nuwan does Haircuts, Beard, Head Massage, Skincare
  ('b1000000-0000-0000-0000-000000000003', 's1000000-0000-0000-0000-000000000001'),
  ('b1000000-0000-0000-0000-000000000003', 's1000000-0000-0000-0000-000000000004'),
  ('b1000000-0000-0000-0000-000000000003', 's1000000-0000-0000-0000-000000000005'),
  ('b1000000-0000-0000-0000-000000000003', 's1000000-0000-0000-0000-000000000007'),
  ('b1000000-0000-0000-0000-000000000003', 's1000000-0000-0000-0000-000000000010')
ON CONFLICT (staff_id, service_id) DO NOTHING;

-- 6. Staff Weekly Schedules (Tue-Sun 09:00 - 18:00 / 11:00 - 20:00, Mon Closed)
INSERT INTO public.staff_schedules (staff_id, day_of_week, shift_start, shift_end, is_day_off)
VALUES
  -- Kasun (Tue-Sun 09:00 - 18:00)
  ('b1000000-0000-0000-0000-000000000001', 0, '09:00:00', '18:00:00', false),
  ('b1000000-0000-0000-0000-000000000001', 1, '09:00:00', '18:00:00', true),
  ('b1000000-0000-0000-0000-000000000001', 2, '09:00:00', '18:00:00', false),
  ('b1000000-0000-0000-0000-000000000001', 3, '09:00:00', '18:00:00', false),
  ('b1000000-0000-0000-0000-000000000001', 4, '09:00:00', '18:00:00', false),
  ('b1000000-0000-0000-0000-000000000001', 5, '09:00:00', '18:00:00', false),
  ('b1000000-0000-0000-0000-000000000001', 6, '09:00:00', '18:00:00', false),

  -- Dinuka (Tue-Sun 11:00 - 20:00)
  ('b1000000-0000-0000-0000-000000000002', 0, '11:00:00', '20:00:00', false),
  ('b1000000-0000-0000-0000-000000000002', 1, '11:00:00', '20:00:00', true),
  ('b1000000-0000-0000-0000-000000000002', 2, '11:00:00', '20:00:00', false),
  ('b1000000-0000-0000-0000-000000000002', 3, '11:00:00', '20:00:00', false),
  ('b1000000-0000-0000-0000-000000000002', 4, '11:00:00', '20:00:00', false),
  ('b1000000-0000-0000-0000-000000000002', 5, '11:00:00', '20:00:00', false),
  ('b1000000-0000-0000-0000-000000000002', 6, '11:00:00', '20:00:00', false)
ON CONFLICT (staff_id, day_of_week) DO NOTHING;
