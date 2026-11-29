-- RUKA BARBER: Development / Demo Fixtures Seed
-- IMPORTANT: These are draft sample fixtures for local and staging development only.
-- Service prices and staff roster must be confirmed with the owner before production publication.

-- Insert Baseline Service Categories
INSERT INTO public.service_categories (id, code, name_en, name_si, description_en, description_si, display_order, is_active)
VALUES
  ('c1000000-0000-0000-0000-000000000001', 'haircuts', 'Haircuts', 'කොණ්ඩ කැපීම', 'Precision cuts and fades tailored to your style', 'ඔබගේ විලාසිතාවට සරිලන කොණ්ඩ කැපීම්', 1, true),
  ('c1000000-0000-0000-0000-000000000002', 'beard', 'Beard & Shaving', 'රැවුල කැපීම සහ සැකසීම', 'Hot towel shaves, beard trimming and contouring', 'උණුසුම් තුවා රැවුල කැපීම සහ හැඩගැන්වීම්', 2, true),
  ('c1000000-0000-0000-0000-000000000003', 'head_massage', 'Head Massage', 'හිස සම්බාහනය', 'Relaxing scalp and traditional herbal oil massage', 'සාම්ප්‍රදායික තෙල් සහ හිස්කබල සම්බාහනය', 3, true),
  ('c1000000-0000-0000-0000-000000000004', 'treatments', 'Hair Treatments', 'හිසකෙස් ප්‍රතිකාර', 'Deep conditioning and scalp repair treatments', 'හිස්කබල පෝෂණය සහ ප්‍රතිකාර', 4, true)
ON CONFLICT (code) DO NOTHING;

-- Insert Baseline Services (Proposed LKR pricing from Brief)
INSERT INTO public.services (id, category_id, code, name_en, name_si, description_en, description_si, price_lkr, duration_minutes, buffer_minutes, is_quote_required, is_active, display_order)
VALUES
  ('s1000000-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000001', 'classic_haircut', 'Classic Men''s Haircut', 'ක්ලැසික් කොණ්ඩ කැපීම', 'Standard consultation, cut and precision finish', 'සාම්ප්‍රදායික කොණ්ඩ කැපීම සහ නිමාව', 1500, 30, 5, false, true, 1),
  ('s1000000-0000-0000-0000-000000000002', 'c1000000-0000-0000-0000-000000000001', 'skin_fade', 'Skin Fade / Taper Fade', 'ස්කින් ෆේඩ් / ටේපර් ෆේඩ්', 'Seamless fade blending down to the skin', 'නිරවද්‍ය ස්කින් ෆේඩ් විලාසිතාව', 1800, 45, 5, false, true, 2),
  ('s1000000-0000-0000-0000-000000000003', 'c1000000-0000-0000-0000-000000000002', 'beard_trim', 'Beard Trim & Shape', 'රැවුල හැඩගැන්වීම', 'Beard detailing with hot towel and balm', 'රැවුල කපා හැඩගැන්වීම සහ තුවා සත්කාරය', 600, 20, 5, false, true, 1),
  ('s1000000-0000-0000-0000-000000000004', 'c1000000-0000-0000-0000-000000000002', 'clean_shave', 'Traditional Clean Shave', 'පිරිසිදු රැවුල කැපීම', 'Classic straight-razor shave with warm lather', 'සාම්ප්‍රදායික පිරිසිදු රේසර් රැවුල කැපීම', 800, 25, 5, false, true, 2),
  ('s1000000-0000-0000-0000-000000000005', 'c1000000-0000-0000-0000-000000000003', 'head_massage', 'Herbal Oil Head Massage', 'තෙල් හිස සම්බාහනය', 'Soothing 20-minute scalp massage with herbal oil', 'සුවපහසු ඖෂධීය තෙල් හිස සම්බාහනය', 900, 20, 5, false, true, 1)
ON CONFLICT (code) DO NOTHING;

-- Insert Business Operating Hours (Tue-Sun 09:00 - 20:00, Monday Closed)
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
