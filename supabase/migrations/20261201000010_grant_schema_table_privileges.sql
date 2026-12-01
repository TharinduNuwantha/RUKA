-- Corrective migration: Grant explicit PostgreSQL schema, sequence, function, and table privileges
-- to Supabase `anon`, `authenticated`, and `service_role` roles so RLS policies and server-side
-- service-role queries are evaluated instead of failing with `permission denied for table ...`,
-- and pin search_path on security-definer helpers.

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;

-- Service role needs full privileges on all public schema objects (it bypasses RLS)
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON FUNCTIONS TO service_role;

-- Pin search_path on security-definer role helper functions
ALTER FUNCTION public.is_staff_or_admin() SET search_path = public;
ALTER FUNCTION public.is_manager_or_admin() SET search_path = public;
GRANT EXECUTE ON FUNCTION public.is_staff_or_admin() TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_manager_or_admin() TO authenticated;

-- Publicly readable catalog, schedule, membership plan, queue config, and CMS tables
GRANT SELECT ON
  public.service_categories,
  public.services,
  public.staff,
  public.staff_services,
  public.business_hours,
  public.staff_schedules,
  public.staff_breaks,
  public.business_closures,
  public.membership_plans,
  public.membership_entitlements,
  public.queue_config,
  public.cms_sections,
  public.gallery_items,
  public.promotions,
  public.customer_reviews
TO anon, authenticated;

-- Staff/admin write privileges on catalog, schedule, membership plan, queue config, and CMS tables
-- (enforced by RLS policies using is_staff_or_admin / is_manager_or_admin)
GRANT INSERT, UPDATE, DELETE ON
  public.service_categories,
  public.services,
  public.staff,
  public.staff_services,
  public.business_hours,
  public.staff_schedules,
  public.staff_breaks,
  public.business_closures,
  public.membership_plans,
  public.membership_entitlements,
  public.queue_config,
  public.cms_sections,
  public.gallery_items,
  public.promotions,
  public.customer_reviews
TO authenticated;

-- User profile & customer operational tables (enforced by RLS policies)
GRANT SELECT, UPDATE ON public.profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE ON
  public.customers,
  public.bookings,
  public.booking_items,
  public.notification_outbox,
  public.customer_memberships,
  public.membership_cycles,
  public.payment_intents,
  public.payments,
  public.pos_receipts,
  public.refund_records,
  public.walkin_queue_entries,
  public.customer_style_profiles
TO authenticated;

GRANT SELECT, INSERT ON
  public.booking_events,
  public.notification_attempts,
  public.membership_credit_ledger,
  public.payment_events,
  public.pos_payment_entries,
  public.walkin_queue_events,
  public.photo_access_logs
TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.customer_reference_photos TO authenticated;

