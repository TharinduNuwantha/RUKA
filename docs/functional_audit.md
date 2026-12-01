# RUKA BARBER — Functional Audit & Remediation Plan

**Audit Date:** 2026-12-01  
**Branch / Commit Audited:** `main` @ `b1fe265`  
**Scope:** End-to-end inspection of Next.js App Router pages, API route handlers, server domain services, Supabase SQL migrations, RLS policies, PayHere integration, POS/LANKAQR workflows, memberships, walk-in queue, notifications, and tests.

---

## 1. Executive Summary

While RUKA BARBER's UI layer, design system, bilingual copy (`en`/`si`), Supabase SQL schema (9 migrations), and unit test suite (`tests/*.test.ts`) are well structured visually and pass offline unit tests, **deep source code inspection reveals major functional gaps between the UI/docs and real runtime execution**:

1. **In-Memory Only Modules (Data Loss on Restart / Serverless Cold Start):**
   POS receipts/payments/refunds (`server/payments/pos.ts`), Walk-in QR Queue (`server/queue/service.ts`), Customer Style Profiles & Private Reference Photos (`server/customers/style-profile.ts`), CMS/Gallery/Promotions/Reviews (`server/cms/service.ts`), Operational Reports (`server/reports/service.ts`), and Admin Dashboard metrics (`app/[locale]/admin/page.tsx`) operate purely in-memory or return hardcoded zeros, completely ignoring Supabase tables (`pos_receipts`, `walkin_queue_entries`, `customer_style_profiles`, `cms_sections`, `bookings`, etc.).
2. **Silent Fallback Faking Success:**
   Core transaction paths like `createBookingTransaction` (`server/booking/service.ts`), `createPaymentIntent` (`server/payments/intents.ts`), and `processPayHereWebhook` (`server/payments/webhook.ts`) catch database errors (including non-UUID `"pay_..."` / `"ev_..."` / `"mem_..."` ID failures when inserting into PostgreSQL `UUID` columns) and silently fall back to returning in-memory "confirmed" or "settled" objects.
3. **Booking Availability Overlapping Slots & Timezone Bugs:**
   - `getAvailableSlots` (`server/booking/availability.ts`) steps every `30` minutes regardless of service duration, returning overlapping candidate slots for the same barber (e.g., `9:00–9:50`, `9:30–10:20`, `10:00–10:50`).
   - Buffer/closing boundary check on line 276 uses `&&` (`slotBlockedEndMin > windowEndMin && slotEndMin > windowEndMin`), allowing slots whose buffer spills past closing time.
   - `GuestBookingFlow` uses `new Date().toISOString().slice(0, 10)` (UTC date instead of `Asia/Colombo`) for initial date and upcoming date selector, causing yesterday's date between 00:00–05:30 Colombo time.
4. **Disconnected Integrations:**
   - PayHere webhook (`app/api/payments/payhere/notify/route.ts`) does not import/register `membership_purchase` activation handlers or any `booking_deposit` / `booking_full` confirmation handler; `createPaymentIntent` hardcodes `1500` LKR for all booking intents instead of reading booking/policy totals; and `app/api/payments/create-intent/route.ts` accepts an unauthenticated `is_admin_override` flag.
   - Member credit reservation (`reserveCreditsForBooking` in `server/membership/ledger.ts`) is never wired into booking creation (`server/booking/service.ts`).
   - Booking confirmation/cancellation notifications (`triggerBookingConfirmedNotification`, `triggerBookingCancelledNotification`) are never invoked during bookings; email/SMS adapters (`email.ts`, `sms.ts`) return mocked `"sent"` responses without calling any provider API.
5. **Security & Authorization Gaps:**
   - `POST /api/booking/cancel` is unauthenticated and trusts client-supplied `actorType` and `isStaffOverride` without checking booking ownership or staff session.
   - `GET /api/memberships/portal` exposes full customer/membership details by querying `?phone=` or `?membership_number=` with zero OTP/token authentication and zero rate limiting.
   - `GET /api/customers/photos/signed-url` checks only for any authenticated user (`!user`) rather than verifying a staff/admin role.
   - Multiple admin API routes (`app/api/admin/pos/refund/route.ts`, `checkout/route.ts`, `verify-transfer/route.ts`, `services/route.ts`, `staff/route.ts`) match error strings case-sensitively (`"forbidden"`, `"Unauthorized"` vs `"FORBIDDEN:"`, `"UNAUTHORIZED:"`), returning HTTP `400` instead of `403`/`401`.
6. **Public Website & Navigation Mismatches:**
   - `app/[locale]/page.tsx` renders duplicate `<header>`, duplicate `<LanguageSwitcher>`, duplicate `<footer>`, nested `<main>`, dev-only LKR/timezone diagnostic cards, and an unlinked Book Appointment button.
   - `components/public/footer.tsx` links to `/${locale}/terms` (404 — missing route), and `components/admin/sidebar.tsx` links to `/${locale}/admin/settings` (404 — missing route).
   - `app/[locale]/memberships/page.tsx` shows "Exclusive Memberships Curating Soon" whenever `is_published = false` in draft baseline/seed data, while `/[locale]/members` is publicly linked right next to it.

---

## 2. Environment & Infrastructure Baseline

- **Package Manager / Scripts:** `npm` (`dev`, `build`, `start`, `lint`, `typecheck`, `format:check`, `test` via Vitest).
- **Framework:** Next.js `16.4.6` (App Router + Turbopack), React `19`, TypeScript `5.7`, Tailwind CSS `v4`.
- **Database & Auth:** `@supabase/supabase-js` `^2.95.3`, `@supabase/ssr` `^0.8.0`.
- **Environment Variable Names Defined (`.env.example`):**
  `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_DEFAULT_LOCALE`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `PAYHERE_MODE`, `PAYHERE_MERCHANT_ID`, `PAYHERE_MERCHANT_SECRET`, `PAYHERE_NOTIFY_URL`, `PAYHERE_RETURN_URL`, `PAYHERE_CANCEL_URL`.
- **Database Migrations:** 9 SQL files in `supabase/migrations/` covering core tables, bookings + `prevent_staff_booking_overlap` (`btree_gist`), notifications, memberships + credit ledger, PayHere payments, POS receipts/refunds, walk-in queue, style profiles/photos, and CMS/gallery/promotions/reviews.

---

## 3. Feature & Route Inventory

| Area / Route | Status | Source Files & DB Objects | Key Findings |
|---|---|---|---|
| **Home Page (`/[locale]`)** | **BROKEN / DEV ARTIFACTS** | `app/[locale]/page.tsx`, `app/[locale]/layout.tsx`, `components/public/header.tsx`, `footer.tsx` | Renders duplicate `<header>` + `<LanguageSwitcher>`, duplicate `<footer>`, nested `<main>`, dev diagnostic cards ("LKR Currency Formatting", "Colombo Timezone Formatting"), and a dead CTA `<Button>` not wrapped in `<Link>`. |
| **Terms Page (`/[locale]/terms`)** | **MISSING (404)** | Referenced in `components/public/footer.tsx` & `app/[locale]/page.tsx` | Route does not exist; footer link returns 404. |
| **Services, Barbers, About, Contact, Cancellation, Privacy** | **PARTIAL** | `app/[locale]/services/page.tsx`, `barbers/page.tsx`, `contact/page.tsx`, `about/page.tsx`, `server/catalog/service.ts`, `server/staff/service.ts` | Pages work visually, but `contact/page.tsx` and `footer.tsx` hardcode hours/phone separately instead of sharing authoritative settings (`business_hours` / `SALON_SEO_CONFIG`). `getPublicCatalog()`/`getPublicBarbers()` fall back silently to `BASELINE_*` when Supabase returns empty or fails. |
| **Availability Engine (`/api/booking/availability`)** | **BROKEN / BUGGY** | `server/booking/availability.ts`, `app/api/booking/availability/route.ts`, `lib/datetime.ts`, `business_hours`, `staff_schedules`, `staff_breaks`, `business_closures`, `bookings` | 1) Generates overlapping candidate slots every 30 mins (`9:00–9:50`, `9:30–10:20`, `10:00–10:50`) for the same barber when service duration + buffer > 30m. 2) Line 276 uses `&&` allowing slots whose buffer crosses closing time. 3) Existing bookings do not reserve `buffer_minutes` when checking overlap against next slot's start. 4) Silently falls back to `BASELINE_*` if DB tables return empty arrays (e.g., if admin deletes all breaks for a barber, baseline breaks still block slots!). |
| **Guest Booking UI & Creation (`/[locale]/book`, `/api/booking/reserve`)** | **PARTIAL / RISKY** | `components/booking/guest-booking-flow.tsx`, `server/booking/service.ts`, `bookings`, `booking_items`, `booking_events`, `customers` | 1) Uses UTC `.toISOString().slice(0, 10)` for date picker instead of Colombo date. 2) Sticky footer on step 1 can overlap cards on short mobile viewports. 3) `createBookingTransaction` validates phone via `formatPhone()` (accepts invalid numbers like `12345`) instead of `normalizePhoneNumber()`. 4) `catch` silently fakes a confirmed in-memory booking if DB fails! 5) Does not support PayHere deposit/full payment or member credit booking. |
| **Guest Lookup & Cancellation (`/[locale]/book/lookup`, `/api/booking/lookup`, `/api/booking/cancel`)** | **INSECURE / PARTIAL** | `components/booking/booking-lookup-manager.tsx`, `app/api/booking/lookup/route.ts`, `app/api/booking/cancel/route.ts` | 1) `POST /api/booking/cancel` has **NO authentication or ownership verification** and trusts `actorType` + `isStaffOverride` from JSON body! 2) No rate limiting or OTP/token guard on lookup. 3) No guest reschedule flow. |
| **Admin Dashboard (`/[locale]/admin`)** | **MOCKED** | `app/[locale]/admin/page.tsx` | All 4 metric cards are hardcoded `"0"` / `"LKR 0"`; quick operation cards are non-clickable `<div>` elements. |
| **Admin Calendar & Booking Ops (`/[locale]/admin/calendar`, `/api/admin/bookings/*`)** | **PARTIAL** | `components/admin/booking-calendar.tsx`, `server/booking/admin.ts`, `app/api/admin/bookings/*` | Day/List views, walk-in creation, transitions, and reassignment exist; **missing** Week view, Service filter, Reschedule (date/time change) workflow, and test-only `x-staff-role` header guard lives directly inside production route handlers. |
| **Admin Catalog, Staff, Schedules & Settings (`/[locale]/admin/services`, `/staff`, `/settings`)** | **PARTIAL / MISSING** | `components/admin/service-catalog-manager.tsx`, `staff-manager.tsx`, `server/catalog/service.ts`, `server/staff/service.ts` | `categories`, `staff_breaks`, `business_hours`, `business_closures`, and booking rules/buffers/advance limits have **no API routes or UI editors**! `/[locale]/admin/settings` linked in `AdminSidebar` returns **404**. |
| **PayHere Online Payments (`/api/payments/*`, `/[locale]/payment/*`)** | **PARTIAL / BROKEN** | `server/payments/payhere.ts`, `intents.ts`, `webhook.ts`, `app/api/payments/*`, `payment_intents`, `payments`, `payment_events` | 1) `recordPayment` & `recordPaymentEvent` generate `"pay_..."` / `"ev_..."` IDs for PostgreSQL `UUID` columns (DB insert fails silently!). 2) `createPaymentIntent` hardcodes `1500` LKR for all booking intents and trusts client `is_admin_override`. 3) Webhook route never imports/registers activation handlers (`membership_purchase`, `booking_deposit`, `booking_full`). 4) Unlocalized `return_url` / `cancel_url`. |
| **Offline POS & LANKAQR (`/[locale]/admin/pos`, `/api/admin/pos/*`)** | **MOCKED / IN-MEMORY ONLY** | `components/admin/pos-checkout.tsx`, `server/payments/pos.ts`, `pos_receipts`, `pos_payment_entries`, `refund_records` | **Zero Supabase persistence** (`memoryReceipts`, `memoryPaymentEntries`, `memoryRefunds` only). Non-UUID IDs (`rec_...`, `entry_...`). `getBookingPaymentBalance` ignores online PayHere `payments`. LANKAQR UI has no merchant QR modal/pending-verification flow (`isVerified` defaults to `true`), and `lanka_qr` tenders aren't surfaced on a dedicated pending-verification queue in UI. |
| **Memberships & Member Portal (`/[locale]/memberships`, `/members`, `/admin/memberships`)** | **INSECURE / PARTIAL** | `app/[locale]/memberships/page.tsx`, `members/page.tsx`, `server/membership/plans.ts`, `purchase.ts`, `ledger.ts` | 1) Public plans default to `is_published: false` ("Curating Soon") while `/members` portal is active. 2) `GET /api/memberships/portal` exposes member data by phone/number without OTP/session auth or rate limiting. 3) Non-UUID IDs (`cust_...`, `mem_...`, `cyc_...`, `led_...`) break PostgreSQL inserts silently. 4) `reserveCreditsForBooking` is never wired into booking creation; `adjustMemberCredits` rejects negative adjustments in DB (`CHECK (quantity > 0)` in `migration 004` vs negative `quantityChange` in `ledger.ts`!). |
| **Walk-In QR Queue (`/[locale]/queue`, `/admin/queue`, `/api/queue/*`)** | **MOCKED / IN-MEMORY ONLY** | `components/queue/public-queue-view.tsx`, `admin/queue-board.tsx`, `server/queue/service.ts`, `queue_config`, `walkin_queue_entries` | **Zero Supabase persistence**; hardcoded `BASELINE_STAFF` / `BASELINE_SERVICES` / `MOCK_BOOKINGS_STORE` instead of real DB queries. No printable QR code rendering or configurable base URL; no customer terms checkbox on queue check-in. |
| **Notifications (`/[locale]/admin/notifications`, `/api/admin/notifications/*`)** | **PARTIAL / MOCKED PROVIDERS** | `server/notifications/service.ts`, `providers/email.ts`, `providers/sms.ts`, `notification_outbox` | 1) Booking confirmation/cancellation never call `triggerBookingConfirmedNotification`/`Cancelled`. 2) `email.ts` and `sms.ts` never make real HTTP/SMTP requests even when env vars are set — they return fake `sent` statuses. |
| **Customer Style Profiles & Photos (`/[locale]/admin/customers`, `/api/customers/photos/signed-url`)** | **MOCKED / INSECURE** | `server/customers/style-profile.ts`, `app/api/customers/photos/signed-url/route.ts` | 1) `style-profile.ts` is purely in-memory (`memoryStyleProfiles`, `memoryReferencePhotos`). 2) `signed-url/route.ts` only checks `if (!user)`, failing to verify staff role (`is_staff_or_admin`), and returns storage metadata JSON rather than issuing/proxying a real Supabase Storage signed URL. |
| **CMS, Gallery, Promotions & Reviews (`/[locale]/gallery`, `/admin/cms`)** | **MOCKED / IN-MEMORY ONLY** | `server/cms/service.ts`, `app/api/cms/*`, `supabase/migrations/009` | 1) `server/cms/service.ts` is 100% in-memory. 2) Homepage quotes/testimonials don't pull from CMS. 3) Migration `009` lacks manager RLS write policies on `gallery_items`, `promotions`, `customer_reviews`. |
| **Operational Reports (`/[locale]/admin/reports`, `/api/admin/reports`)** | **MOCKED / IN-MEMORY ONLY** | `server/reports/service.ts`, `components/admin/reports-dashboard.tsx` | Reads exclusively from `MOCK_BOOKINGS_STORE`, `memoryReceipts`, `memoryPayments`, `memoryMemberships` instead of Supabase tables. |

---

## 4. Reproducible Bugs & Root Causes

1. **Overlapping Time Slots for Single Barber (`server/booking/availability.ts` lines 267–278):**
   - For a 45-minute service (`Skin Fade`, buffer `5m`), `getAvailableSlots` loops with fixed `slotIntervalMinutes = 30`, producing `09:00–09:45`, `09:30–10:15`, `10:00–10:45` for the same barber.
   - Line 276 condition `if (slotBlockedEndMin > windowEndMin && slotEndMin > windowEndMin)` uses `&&` instead of `||`, letting a slot pass even when `slotEndMin + bufferMinutes > windowEndMin`.
   - `fetchStaffBookingsForDate` does not add buffer minutes after existing bookings when checking overlap (`bookingRanges` ends at `b.end_time`).
2. **Postgres UUID Type Mismatch Errors Swallowed Silently:**
   - `webhook.ts` (`ev_...`, `pay_...`), `purchase.ts` (`cust_...`, `mem_...`, `cyc_...`, `led_...`), `ledger.ts` (`led_...`), `pos.ts` (`rec_...`, `entry_...`, `ref_...`), `queue/service.ts` (`qent_...`, `qevt_...`), `style-profile.ts` (`sty_...`), `cms/service.ts` (`cms_...`) generate string-prefixed IDs, whereas all Supabase migrations declare `id UUID PRIMARY KEY`. All non-UUID inserts fail in PostgreSQL and get swallowed by `try/catch` fallbacks!
3. **Check Constraint Mismatch in Credit Ledger Adjustments (`migration 004` vs `server/membership/ledger.ts`):**
   - `membership_credit_ledger` defines `quantity INT NOT NULL CHECK (quantity > 0)`.
   - `adjustMemberCredits()` in `server/membership/ledger.ts` passes negative `quantityChange` into `entry.quantity` to deduct credits, which violates `CHECK (quantity > 0)` in PostgreSQL!
4. **Colombo Midnight–05:30 AM Date Shift (`components/booking/guest-booking-flow.tsx` lines 60–61, 162):**
   - `.toISOString().slice(0, 10)` uses UTC calendar date rather than `Asia/Colombo` date.
5. **Broken Navigation & Missing Pages:**
   - Homepage CTA button (`app/[locale]/page.tsx` line 85) has no `<Link>` wrapper.
   - Footer link `/${locale}/terms` -> 404.
   - Admin Sidebar link `/${locale}/admin/settings` -> 404.
6. **Unauthorized Admin Error Codes (`400` instead of `401`/`403`):**
   - `requireAuthUser()` throws `"UNAUTHORIZED: ..."` / `"FORBIDDEN: ..."`, but routes like `app/api/admin/services/route.ts`, `staff/route.ts`, `pos/checkout/route.ts`, `pos/refund/route.ts`, `pos/verify-transfer/route.ts` check `.includes("Unauthorized")` or `.includes("forbidden")` with wrong casing.

---

## 5. Security & Data-Integrity Risks

- **[CRITICAL] Unauthenticated Booking Cancellation & Role Escalation (`app/api/booking/cancel/route.ts`):** Any unauthenticated caller can cancel any booking UUID and pass `actorType: "staff", isStaffOverride: true` to bypass the 2-hour policy cutoff.
- **[CRITICAL] Public Member Enumeration & Unauthenticated Portal (`app/api/memberships/portal/route.ts`):** Exposes customer name, phone, email, membership status, and credit ledger without OTP/session authentication or rate limiting.
- **[HIGH] Client-Controlled `is_admin_override` (`app/api/payments/create-intent/route.ts`):** Unauthenticated POST callers can pass `is_admin_override: true` to create PayHere payment intents for unpublished draft plans.
- **[HIGH] Silent Fallback Faking Confirmed Bookings (`server/booking/service.ts`):** Any DB write error other than `23P01` is caught and turned into an in-memory "confirmed" booking, lying to the customer while nothing is saved in PostgreSQL.
- **[HIGH] Unverified Photo Signed-URL Endpoint (`app/api/customers/photos/signed-url/route.ts`):** Does not check staff role (`hasRequiredRole(user.role, "staff")`) after checking `getAuthenticatedUser()`.
- **[MEDIUM] Broad `staff_breaks` RLS Policy (`migration 001`):** `is_staff_or_admin()` allows any staff member to alter breaks for all staff; also `migration 009` lacks manager `FOR ALL` RLS policies on `gallery_items`, `promotions`, `customer_reviews`.

---

## 6. Prioritized Remediation Plan (Tasks 30–39)

| Task # | Title | Dependencies | Target Areas |
|---|---|---|---|
| **Task 30** | Functional Audit & Public Website Consistency Fixes | Tasks 1–29 | `docs/functional_audit.md`, `app/[locale]/page.tsx`, `app/[locale]/terms/page.tsx`, `app/[locale]/contact/page.tsx`, `components/public/footer.tsx` |
| **Task 31** | Database UUID Integrity, RLS Hardening & Real DB Persistence Layer | Task 30 | `supabase/migrations/`, UUID fixes in `server/*`, RLS review, `server/reports/service.ts`, `app/[locale]/admin/page.tsx` |
| **Task 32** | Booking Availability Slot-Step, Buffer, Timezone & Concurrency Fixes | Task 31 | `server/booking/availability.ts`, `server/booking/service.ts`, `components/booking/guest-booking-flow.tsx` |
| **Task 33** | Secure Guest Booking Lookup, Cancellation Auth & Rescheduling Flow | Task 32 | `app/api/booking/cancel/route.ts`, `lookup/route.ts`, `reschedule`, OTP/token verification, rate limiting |
| **Task 34** | Complete Admin Operations, Settings, Categories, Breaks & Calendar Week/Service Filters | Tasks 31–33 | `app/[locale]/admin/settings/page.tsx`, `components/admin/booking-calendar.tsx`, `staff-manager.tsx`, `service-catalog-manager.tsx`, API role error codes |
| **Task 35** | Real Supabase POS Persistence, Balance Calculation & LANKAQR Verification Flow | Tasks 31, 34 | `server/payments/pos.ts`, `components/admin/pos-checkout.tsx`, `app/api/admin/pos/*`, `app/[locale]/admin/payments/page.tsx` |
| **Task 36** | PayHere Sandbox End-to-End Checkout, Server Handlers & Booking Payment Policy | Tasks 32, 35 | `server/payments/payhere.ts`, `intents.ts`, `webhook.ts`, `app/api/payments/*`, `components/booking/guest-booking-flow.tsx` |
| **Task 37** | Secure Member Authentication (OTP/Session), Plan Publishing & Credit Ledger Wiring | Tasks 32, 36 | `app/[locale]/memberships/page.tsx`, `app/api/memberships/portal/route.ts`, `server/membership/*`, `server/booking/service.ts` |
| **Task 38** | Supabase-Backed QR Walk-In Queue & Notification Provider Dispatch Integration | Tasks 31, 32, 34 | `server/queue/service.ts`, `server/notifications/*`, `components/queue/*` |
| **Task 39** | Customer Style Profiles / CMS DB Persistence, End-to-End QA & Final Verification | Tasks 30–38 | `server/customers/style-profile.ts`, `server/cms/service.ts`, `app/api/customers/photos/*`, full regression suite |
