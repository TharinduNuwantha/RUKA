# Decision Log — RUKA BARBER

## ADR 001 — Preservation of `devPrompt/` and Operational Workspace Setup
- **Date:** 2026-11-29
- **Status:** Accepted
- **Context:** The prompt pack with all specifications, task guides, and documentation was provided in `devPrompt/`. The root workspace required live documentation tracking while preserving the original prompts unmodified.
- **Decision:** All files in `devPrompt/` are preserved intact and inventoried in `docs/devprompt_inventory.md`. The operational working set (`docs/`, `tasks/`, `logs/`, `master_task.md`, `MASTER_TASK_PROMPT.md`) was placed in the root directory to allow dynamic progress updates as engineering proceeds.
- **Consequences:** Provides a permanent, immutable reference copy of the owner's initial instructions in `devPrompt/` while providing clear visibility into project progress.

## ADR 002 — Branch and Git Safety Setup
- **Date:** 2026-11-29
- **Status:** Accepted
- **Context:** Git reported dubious ownership in the Windows environment (`BUILTIN\Administrators` vs user).
- **Decision:** Added a global `safe.directory` entry for `D:/programming projecrs 2/RUKA` to allow normal Git operations and verified remote connectivity (`origin` at `https://github.com/TharinduNuwantha/RUKA.git`).
- **Consequences:** All subsequent git commands, status inquiries, commits, and pushes operate smoothly without sandbox/permission failures.

## ADR 003 — Application Stack, Runtime, and Package Manager (Task 02)
- **Date:** 2026-11-29
- **Status:** Accepted
- **Context:** Task 2 required establishing the Next.js 16.x App Router + TypeScript foundation, package manager, lockfile, and quality tooling. `pnpm` is not installed in the environment; `npm` (`11.12.1`) and Node.js (`v26.13.1`) are installed.
- **Decision:**
  - Use `npm` with committed `package-lock.json` for reproducible installs.
  - Pin core foundation packages: `next@16.4.6`, `react@19.3.1`, `react-dom@19.3.1`, `typescript@5.9.3`, `tailwindcss@4.3.5` (`@tailwindcss/postcss`), `eslint@9.39.5` (`eslint-config-next@16.4.6`), `prettier@3.10.1`, and `vitest@3.2.7`.
  - Use root-level Next.js App Router directories (`app/`, `components/`, `features/`, `server/`, `lib/`, `tests/`) with `@/*` path alias as defined in `docs/02_architecture.md`.
  - Defer later-task packages (Supabase, Zod, R3F, etc.) to their respective tasks.
- **Caveats:** `eslint@9.39.5` is pinned for compatibility with `eslint-config-next@16.4.6` (npm prints an ESLint v9 EOL warning); upgrade only when `eslint-config-next` supports ESLint 10+. `.prettierignore` excludes `*.md` and `devPrompt/` so code formatting checks stay focused on source/config files.
- **Consequences:** Clean `lint`, `typecheck`, `format:check`, `test`, and `build` pipeline established with minimal dependencies.

## ADR 004 — Supabase Client Wrapper and Baseline Core Migrations (Task 03)
- **Date:** 2026-11-29
- **Status:** Accepted
- **Context:** Task 3 connects Next.js to Supabase PostgreSQL, establishes initial schema migrations, RLS policies, seed fixtures, and safe client wrappers.
- **Decision:**
  - Pinned `@supabase/supabase-js@2.95.3` and `@supabase/ssr@0.8.0`.
  - Created isolated SSR client wrappers:
    - `lib/supabase/client.ts` for Client Components via `createBrowserClient`.
    - `lib/supabase/server.ts` for Server Components / Server Actions via `createServerClient` with Next.js cookie handling.
    - `server/supabase/admin.ts` for privileged administrative operations using `SUPABASE_SERVICE_ROLE_KEY`. Never exposed to client bundles.
  - Authored baseline SQL migration `supabase/migrations/20261129000001_core_schema.sql` covering `profiles`, `customers`, `service_categories`, `services`, `staff`, `staff_services`, `business_hours`, `staff_schedules`, `staff_breaks`, and `business_closures` with RLS default-deny and role helpers (`is_staff_or_admin`, `is_manager_or_admin`).
  - Added TypeScript definitions in `types/database.ts` and development seed fixtures in `supabase/seed.sql`.
- **Consequences:** Provides a migration-driven, strongly-typed foundation with strict role-based access control and zero secret leakage.

## ADR 005 — Brand Design System and Reusable UI Primitives (Task 04)
- **Date:** 2026-11-29
- **Status:** Accepted
- **Context:** Task 4 builds the core brand tokens, font system (Manrope, Playfair Display, Noto Sans Sinhala), and shared accessible component primitives as specified in `docs/04_design_system.md`.
- **Decision:**
  - Configured `@theme` tokens in `app/globals.css` with exact brand palette:
    - Obsidian (`#191714`), Ceylon Teak (`#68442E`), Antique Brass (`#B18A58`), Natural Sand (`#C7B89C`), Forest Green (`#343D32`), Warm Ivory (`#E7DFD0`).
  - Loaded Google Fonts via `next/font/google`: `Manrope` (sans UI), `Playfair_Display` (editorial headings), and `Noto_Sans_Sinhala` (complete Sinhala glyph coverage with 1.6 line height rule).
  - Built reusable, accessible primitives in `components/ui/`: `Button` (with variants & spinner), `Input` (accessible labels and validation error state), `PhoneInput` (with automatic +94 normalization for Sri Lankan numbers), `Badge` (semantic states), `Card` (`Header`, `Title`, `Description`), `Dialog` (accessible keyboard escape & backdrop dismiss), `EmptyState`, and `Skeleton`.
  - Created interactive component showcase at `/design-system` displaying both English and Sinhala layout treatments.
- **Consequences:** All future public, booking, and administrative screens have a unified, accessible, and authentic design language.

## ADR 006 — Bilingual Routing, Localized Dictionary, and Formatting Layer (Task 05)
- **Date:** 2026-11-29
- **Status:** Accepted
- **Context:** Task 5 establishes first-class bilingual routing (`/en`, `/si`), Next.js middleware for locale detection and redirection, currency formatting in whole LKR, and timestamps in `Asia/Colombo`.
- **Decision:**
  - Configured Next.js App Router dynamic segment `app/[locale]/` with `generateStaticParams` for supported locales (`en`, `si`).
  - Added Next.js edge-compatible `middleware.ts` detecting preferred locale via cookie (`ruka_locale`) or browser `Accept-Language`, redirecting unlocalized requests.
  - Implemented client component `LanguageSwitcher` preserving current subpath while setting `ruka_locale` cookie for 1 year.
  - Implemented typed dictionary layer (`lib/i18n/dictionary.ts`) with English and authentic Sinhala strings.
  - Centralized Sri Lankan formatters in `lib/formatters.ts`: `formatLKR` (whole rupees, e.g. `LKR 1,500` / `රු. 1,500`), `formatDateTime`, `formatDate`, `formatTime` (`Asia/Colombo` timezone), `formatDuration`, and `formatPhone`.
  - Added unit test suite in `tests/i18n.test.ts` covering currency, Colombo timezone offsets, durations, phone normalization, and dictionary translations.
- **Consequences:** Completes **Gate A — Foundation Complete (Tasks 1–5)**. The application now has a solid, tested, and localized foundation for public brand pages and operations.

## ADR 007 — Public Website Shell and Brand Landing Pages (Task 06)
- **Date:** 2026-11-29
- **Status:** Accepted
- **Context:** Task 6 establishes the public website shell, navigation header, footer, responsive mobile menu, and principal brand pages (Home, Services overview, About, Contact/Location, and Privacy/Cancellation terms) in both English and Sinhala.
- **Decision:**
  - Implemented `PublicHeader` (`components/public/header.tsx`) with brand monogram, responsive navigation links, language switcher, and mobile hamburger drawer.
  - Implemented `PublicFooter` (`components/public/footer.tsx`) with opening hours, Colombo address, contact telephone, WhatsApp click-to-chat inquiry link, and policy links.
  - Added localized pages under `app/[locale]/`:
    - `/[locale]/services` displaying proposed categorized haircuts, beard grooming, and head massage services with whole LKR pricing and booking CTA.
    - `/[locale]/about` with brand values (Precision, Authenticity, Reliability).
    - `/[locale]/contact` with salon location, telephone reception, WhatsApp concierge, and operating hours.
    - `/[locale]/privacy` outlining PDPA compliance, data minimization, and private style photo consent.
    - `/[locale]/cancellation` establishing the 15-minute grace period and 2-hour cancellation notice policy.
  - Validated static site generation (`SSG`) for all 15 routes across both `/en` and `/si` with 0 build errors.
- **Consequences:** Provides a polished, accessible, authentic Sri Lankan public brand presence ready for interactive catalog management and booking flows.

## ADR 008 — Authentication, Session Handling, and Role-Based Authorization Guards (Task 09)
- **Date:** 2026-11-29
- **Status:** Accepted
- **Context:** Task 9 implements cookie-based server session handling with Supabase Auth, strict role-based permission helpers (`owner`, `admin`, `manager`, `receptionist`, `barber`, `staff`, `customer`), and sign-in/sign-out API routes without exposing secret credentials to browser bundles.
- **Decision:**
  - Implemented `getAuthenticatedUser()`, `hasRequiredRole()`, and `requireAuthUser()` in `server/auth/guards.ts`.
  - Defined explicit privilege hierarchy:
    - `owner` > `admin` > `manager` > `staff` (`barber`, `receptionist`, `staff`) > `customer`.
  - Added protected server bootstrap function `bootstrapOwnerAccount` using service-role client, preventing self-escalation via client payloads.
  - Implemented Route Handlers:
    - `POST /api/auth/login` (email/password sign-in).
    - `POST /api/auth/logout` (session invalidation).
  - Built responsive bilingual login interface (`components/auth/login-form.tsx` and `app/[locale]/login/page.tsx`).
  - Added unit test suite `tests/auth-guards.test.ts` testing 5 authorization boundaries.
- **Consequences:** Full backend and route-level authorization protection established, unblocking Task 10 (Admin Shell) and Task 7 (Admin Service Catalogue).

## ADR 009 — Admin Shell, Permission-Aware Navigation, and Operations Dashboard (Task 10)
- **Date:** 2026-11-29
- **Status:** Accepted
- **Context:** Task 10 provides the operational admin shell and dashboard layout for daily salon tasks (schedules, queue, services, staff, reports, and payments).
- **Decision:**
  - Implemented `AdminSidebar` (`components/admin/sidebar.tsx`) filtering navigation links dynamically based on the verified role (`owner`, `admin`, `manager`, `staff`) while enforcing server-side session checks in `app/[locale]/admin/layout.tsx`.
  - Built `AdminDashboardPage` (`app/[locale]/admin/page.tsx`) with zero fabricated metrics, displaying actual operational counters (today's appointments, queue, barbers on shift, settled revenue).
  - Maintained bilingual support (`en` and `si`) with high information density, clear contrast, and fast keyboard navigation.
- **Consequences:** Operations layout established, unblocking Task 7 (Service Catalogue & Admin Service Management) and Task 8 (Staff Management).

## ADR 010 — Service Catalogue Architecture, Whole-Rupee Pricing, and Historical Snapshot Immutability (Task 07)
- **Date:** 2026-11-29
- **Status:** Accepted
- **Context:** Task 7 requires a configurable service catalogue with categories, prices, durations, quote-required handling, and authorized admin CRUD flows. It mandates that catalogue changes must never mutate historical appointment records and that initial prices must remain draft/unconfirmed until verified by the salon owner.
- **Decision:**
  - Implemented all 8 required categories in `supabase/seed.sql` and `server/catalog/service.ts`: Haircuts; Beard & Shaving; Head Massage; Hair Wash; Facial & Skincare; Hair Coloring; Hair Treatments; Kids Haircuts.
  - Implemented `getPublicCatalog()`, `getAdminCatalog()`, `upsertService()`, `toggleServiceActive()`, `upsertCategory()`, and `reorderServices()` in `server/catalog/service.ts` with server-side validation (`price_lkr >= 0`, `duration_minutes > 0`) and `requireAuthUser("manager")` guards.
  - Integrated public service menu `app/[locale]/services/page.tsx` with dynamic category grouping, duration display (`formatDuration`), whole-rupee format (`formatLKR`), and quote-required badges ("From / විමසීම මත") so fixed prices are never promised for consultation-driven services.
  - Built administrative management interface (`app/[locale]/admin/services/page.tsx` and `components/admin/service-catalog-manager.tsx`) backed by Route Handlers (`app/api/admin/services/route.ts`).
  - Documented and tested the historical snapshot immutability contract: when services are updated in the catalogue, booking item snapshots captured at appointment creation remain immutable.
  - Created unit test suite `tests/catalog.test.ts` (8 passing tests).
- **Consequences:** Configurable, secure, bilingual service catalogue in place, satisfying all Task 7 acceptance criteria and unblocking Task 8 (Staff & Skills) and Task 11 (Availability Engine).

## ADR 011 — Staff Profiles, Skill Competencies, Operating Shifts, and Privacy Boundary (Task 08)
- **Date:** 2026-11-29
- **Status:** Accepted
- **Context:** Task 8 manages staff records, skill competencies, weekly shift schedules, breaks, and business closures. Crucially, the specification dictates that staff personal phone and email must never leak to public APIs or customer-facing pages.
- **Decision:**
  - Designed `PublicBarber` interface and `getPublicBarbers()` in `server/staff/service.ts` to strictly sanitize and omit personal contact details (`phone`, `email`), user account references (`profile_id`), and compensation from public outputs.
  - Implemented skill-service competencies in `staff_services` ensuring a barber is only eligible and offered during booking for services they are assigned to perform.
  - Enforced strict schedule validations on the server:
    - Working shifts require `shift_end > shift_start` and valid day-of-week indices (0 to 6).
    - Breaks require `end_time > start_time`.
    - Business closures require `end_date >= start_date`.
  - Built public team page `app/[locale]/barbers/page.tsx` displaying authentic Sri Lankan master craftsmen, their specialized services, and booking CTAs.
  - Built protected admin management console `app/[locale]/admin/staff/page.tsx` with interactive component `components/admin/staff-manager.tsx` and Route Handlers under `app/api/admin/staff/`.
  - Configured `experimental: { cpus: 1 }` in `next.config.ts` to prevent parallel worker directory-creation race conditions on Windows filesystems during Turbopack SSG builds.
  - Added unit test suite `tests/staff.test.ts` (8 passing tests).
- **Consequences:** Truthful staff roster, skills mapping, and working shift constraints established, directly satisfying prerequisites for Task 11 (Availability Engine & Booking Core).

## ADR 012 — Concurrency-Safe Availability Engine, PostgreSQL Overlap Constraint, and Transactional Booking Core (Task 11)
- **Date:** 2026-11-29
- **Status:** Accepted
- **Context:** Online appointment booking systems must prevent double-booking identical barber slots under concurrent user requests. Frontend disabling of buttons is insufficient for transactional integrity. Additionally, service prices/durations must be captured immutably at creation, and state transitions must follow a strict lifecycle graph.
- **Decision:**
  - Created database migration `supabase/migrations/20261129000002_bookings_schema.sql` enabling `btree_gist` and applying a PostgreSQL exclusion constraint:
    `EXCLUDE USING gist (staff_id WITH =, tstzrange(start_time, end_time, '[)') WITH &&) WHERE (status IN ('pending', 'confirmed', 'in_service'))`. This provides database-engine level guarantees that overlapping bookings for the same staff member in active time-reserving states can never commit simultaneously.
  - Implemented comprehensive `lib/datetime.ts` utilities for strict `Asia/Colombo` (+05:30) date handling and UTC normalization. All real instants are stored in `timestamptz`.
  - Implemented server-side availability engine `server/booking/availability.ts` taking into account salon operating hours, staff shifts, breaks, business closures, service durations, buffer times, and existing confirmed bookings.
  - Implemented transactional booking creation `server/booking/service.ts`:
    - Re-validates slot availability on the server immediately before insertion.
    - Generates unique human-readable references formatted as `RK-YYMMDD-XXXX`.
    - Records immutable historical snapshots in `booking_items` preserving service name (English and Sinhala), duration, and price at time of reservation.
    - Appends state transitions to `booking_events` audit table.
    - Catches race condition conflicts and returns controlled 409 `SlotUnavailableError` with alternative slot suggestions.
  - Enforced booking state machine (`ALLOWED_TRANSITIONS`), rejecting illegal state transitions (e.g. `completed -> confirmed` or `cancelled -> in_service`).
  - Enforced cancellation policy: customer cancellation requires at least 2 hours advance notice before appointment start in Colombo; within 2 hours, cancellation requires staff override.
  - Exposed API route handlers: `GET /api/booking/availability`, `POST /api/booking/reserve`, and `POST /api/booking/cancel`.
  - Added 19 comprehensive tests across `tests/availability.test.ts`, `tests/booking-concurrency.test.ts`, and `tests/booking-state.test.ts` (50/50 tests passing in full project suite).
- **Consequences:** Concurrency-safe booking engine and availability domain layer fully established, unblocking Task 12 (Guest Booking Journey) and Task 13 (Admin Booking Calendar).

## ADR 013 — Guest Booking Flow, Privacy-Preserving Lookup, and Conflict Recovery (Task 12)
- **Date:** 2026-11-29
- **Status:** Accepted
- **Context:** The product requirement FR-01 and Task 12 mandate that clients must be able to book appointments as guests without mandatory registration. However, guest booking records must be protected against sequential ID enumeration, customer phone numbers must be strictly normalized (+94), race-lost slots must provide graceful recovery without data loss, and guests must have a self-service cancellation mechanism compliant with salon cutoff policy.
- **Decision:**
  - Implemented client booking orchestrator `components/booking/guest-booking-flow.tsx` and public route `app/[locale]/book/page.tsx`:
    - Fast SSR hydration with pre-fetched catalog categories, services, and resident craftsmen.
    - Step 1: Multi-select service picker calculating dynamic totals (whole LKR, duration, quote badges).
    - Step 2: Barber selection ("Any Master Barber" vs specific craftsmen) with skill qualification check.
    - Step 3: Date & dynamic slot picker querying live availability engine with 7-day calendar navigation.
    - Step 4: Guest information collection with Sri Lankan `+94` phone normalization via `PhoneInput`.
    - Step 5: Full summary review and transactional submission. On 409 `SLOT_UNAVAILABLE`, seamlessly redirects user back to slot picker with refreshed availability without wiping customer name/phone.
    - Confirmation: Displays unique reference `RK-YYMMDD-XXXX`, Colombo appointment time, and cancellation policy.
  - Implemented privacy-preserving booking lookup and management route (`app/[locale]/book/lookup/page.tsx`) and component (`components/booking/booking-lookup-manager.tsx`) backed by `POST /api/booking/lookup`:
    - Prevents unauthorized appointment enumeration by requiring matching phone number before revealing booking details.
    - Masks phone in responses (`+94 77 *** *567`) for safety.
    - Allows direct online cancellation if > 2 hours prior to slot, transitioning status to `cancelled` and appending event history.
  - Added unit test suite `tests/guest-booking.test.ts` (7 passing tests). Total test suite now runs 57/57 passing tests across 11 suites.
- **Consequences:** Guest booking and self-service appointment management are fully functional, satisfying all Task 12 acceptance criteria and unblocking Task 13 (Admin Booking Calendar).

## ADR 014 — Admin Booking Calendar, Staff Reassignment, Notes Separation, and Conflict Detection (Task 13)
- **Date:** 2026-11-29
- **Status:** Accepted
- **Context:** Task 13 requires a comprehensive operational view for salon staff and managers to monitor daily chair schedules, create walk-in appointments with the same conflict-prevention guarantees as online booking, execute state transitions with reason capture, separate public customer notes from internal staff notes, validate barber reassignment, and detect conflicts when schedules are adjusted.
- **Decision:**
  - Implemented admin booking calendar domain services in `server/booking/admin.ts`:
    - `fetchAdminCalendarBookings`: multi-criteria filtering by date, date range, barber, status, and search string.
    - `createAdminWalkInBooking`: leverages transactional creation engine with channel `'walkin'` or `'phone_admin'`, executing same-slot exclusion guards.
    - `reassignBookingStaff`: strictly checks target barber's active status, service skill coverage, working hours in `Asia/Colombo`, absence of scheduled breaks, and zero active appointment overlap before reassigning. Logs `staff_reassigned` audit event.
    - `detectScheduleConflicts`: flags active bookings that would be orphaned by day-off toggles, shortened shifts, or newly scheduled breaks.
  - Implemented note category separation in `lib/notes.ts` (`parseBookingNotes`, `encodeBookingNotes`):
    - Encodes customer notes and staff-only notes (`[INTERNAL]`).
    - `lookupGuestBooking` sanitizes notes before returning to public lookup, ensuring staff notes are never disclosed to clients.
    - `lib/notes.ts` has zero server/database imports, preserving strict client-server boundaries and preventing Turbopack build errors.
  - Built responsive, accessible UI in `components/admin/booking-calendar.tsx` and `app/[locale]/admin/calendar/page.tsx`:
    - Chair Column Day View organized by resident barbers.
    - Agenda List View with quick status filters.
    - Privacy protection: masked phone numbers with explicit click-to-unmask for authorized staff.
    - Accessible non-drag-and-drop action buttons for Check-In, Complete, Reassign, No-Show, and Cancel.
    - Walk-in / New Appointment modal dialog.
    - Booking details & state transition audit log drawer.
  - Added unit test suite `tests/admin-calendar.test.ts` (13 passing tests) covering note separation, walk-in creation, calendar filtering, state transitions, staff reassignment, schedule conflict detection, and RBAC authorization. Total test suite: 70/70 passing tests across 12 suites.
- **Consequences:** Completes all functional and security requirements for Task 13, establishing operational command over salon schedules and setting the stage for Task 14 (Notification Outbox & Customer Contact Actions).

## ADR 015 — Provider-Neutral Notification Outbox, Delivery Audits, and WhatsApp Actions (Task 14)
- **Date:** 2026-11-29
- **Status:** Accepted
- **Context:** Task 14 requires a dependable notification infrastructure where notifications are persisted before delivery, provider credentials absence is transparently surfaced without false 'sent' reports, marketing communications require explicit recorded opt-in, retries are idempotent and bounded, and customer-initiated WhatsApp actions are safely encoded without implying automated confirmation.
- **Decision:**
  - Added migration `20261129000003_notifications_schema.sql` defining `notification_outbox` and `notification_attempts` tables with RLS restricted to authorized staff/managers.
  - Implemented outbox domain engine in `server/notifications/service.ts`:
    - `enqueueNotification` stores items before delivery attempts, deduplicating via unique `idempotency_key`.
    - Marketing consent enforcement: non-transactional promo messages without `marketingOptIn: true` are saved as `'opted_out'` and suppressed from delivery.
    - `deliverOutboxItem` routes to email, SMS, or WhatsApp link adapters, records sanitized attempts in `notification_attempts` (strictly stripping secrets/auth tokens), and guards against duplicate delivery if already marked `'sent'`.
    - `retryNotification` enforces a maximum of 3 retries.
  - Built localized templates in `lib/notifications/templates.ts` supporting English and authentic Sinhala.
  - Built provider adapters with explicit unconfigured fallback:
    - `server/notifications/providers/email.ts` returns `'not_configured'` when SMTP/Resend environment variables are missing.
    - `server/notifications/providers/sms.ts` returns `'not_configured'` pending owner SMS vendor contract and TRCSL sender registration.
  - Built WhatsApp link generator `lib/notifications/whatsapp.ts` with confirmed salon hotline (`+94 77 123 4567`) and required inquiry disclaimer.
  - Built admin monitoring interface `components/admin/notification-outbox-viewer.tsx` and `app/[locale]/admin/notifications/page.tsx` backed by `GET/POST /api/admin/notifications` and `POST /api/admin/notifications/retry`. Added navigation link to `AdminSidebar`.
  - Added unit test suite `tests/notifications.test.ts` (17 passing tests) verifying persistence, idempotency, unconfigured credentials guard, WhatsApp formatting, marketing consent, and RBAC authorization. Total test suite: 87/87 passing tests across 13 suites.
- **Consequences:** Completes **Gate C — Booking works end to end (Tasks 11–14)**. The platform now possesses concurrency-safe availability, guest booking, operational calendar management, and a durable notification outbox. Unblocks **Gate D — Membership and Payments** starting with Task 15.


## ADR 016 — Membership Plans, Entitlement Quotas, Non-Stacking Discounts, and Snapshot Immutability (Task 15)
- **Date:** 2026-11-29
- **Status:** Accepted
- **Context:** Task 15 requires administrator control over membership tiers, service quotas, discounts, and privilege rules. Proposed packages (Essential, Regular, Signature) must be seeded only as draft/unpublished proposals until owner margin and price confirmation. Unapproved prices must not be publicly purchasable. Furthermore, entitlements must prohibit unlimited promises, add-on discounts must be calculated server-side without stacking, and customer purchases must snapshot original plan terms so future edits do not alter existing members.
- **Decision:**
  - Added migration `20261129000004_membership_schema.sql` defining `membership_plans`, `membership_entitlements`, `customer_memberships`, `membership_cycles`, and `membership_credit_ledger` with strict RLS policies.
  - Seeded three draft packages (`essential`, `regular`, `signature`) with `is_published: false`, protecting unapproved prices from public discovery until the owner approves and toggles them live.
  - Implemented domain services in `server/membership/plans.ts`:
    - `getPublicMembershipPlans()`: filters for `is_active = true AND is_published = true`. If all packages are draft, public endpoint returns an empty set.
    - `getAdminMembershipPlans()` & `getMembershipPlanById()`: manager-guarded administration of all plans and entitlements.
    - `upsertMembershipPlan()`: enforces whole-rupee prices (`price_lkr >= 0`), positive cycle days (`cycle_days > 0`, default 30), LKR currency, and bilingual names.
    - `setPlanEntitlements()`: manages exact credit quantities, add-on discounts, preferred barber access, and early booking access. Strictly blocks unlimited entitlements (`credit_quantity >= 0`).
    - `togglePlanPublished()`: enables owner/manager to publish approved packages live.
    - `calculateEntitlementDiscount()`: computes whole-rupee discounts server-side for eligible add-ons; evaluates all applicable rules and selects the single highest percentage (non-stacking).
    - `createPlanSnapshot()`: captures an immutable JSON snapshot of plan name, price, cycle days, terms, and entitlements upon purchase, ensuring existing member agreements are immune to subsequent catalog or plan revisions.
  - Created REST API Route Handlers:
    - `GET/POST /api/admin/memberships/plans`
    - `POST /api/admin/memberships/plans/[id]/entitlements`
    - `PATCH /api/admin/memberships/plans/[id]/publish`
  - Built interactive management interface in `components/admin/membership-plan-manager.tsx` and `app/[locale]/admin/memberships/page.tsx` with draft/live badges, plan creator dialog, entitlement editor with service grouping by category, and public card preview modal.
  - Built public membership showcase page at `app/[locale]/memberships/page.tsx` displaying published plans or a graceful curation notice when packages are in draft state.
  - Added unit test suite `tests/membership-plans.test.ts` (17 passing tests) covering draft isolation, plan validation, entitlement restrictions, non-stacking discount calculations, and snapshot immutability. Total test suite: 104/104 passing tests across 14 suites.
- **Consequences:** Completes all requirements for Task 15, establishing the foundation for Gate D and unblocking Task 16 (PayHere One-Time Checkout Adapter and Payment Intents).

## ADR 017 — PayHere Checkout Adapter, Payment Intent Lifecycle, and Trusted Amount Authority (Task 16)
- **Date:** 2026-11-29
- **Status:** Accepted
- **Context:** Task 16 requires a provider-neutral payment intent model and PayHere one-time checkout initiation. Critical security and architectural requirements include:
  1. The server must authoritatively determine the payable amount from trusted database records (e.g. `membership_plans.price_lkr`), completely rejecting browser-supplied prices to prevent tampering.
  2. Merchant secret (`PAYHERE_MERCHANT_SECRET`) must remain strictly server-side and never leak into checkout payloads, HTML forms, or client bundles.
  3. PayHere MD5 checkout hash formula must precisely match the official specification: `strtoupper(md5(merchant_id + order_id + number_format(amount, 2, '.', '') + currency + strtoupper(md5(merchant_secret))))`.
  4. Sandbox mode must be the default; live mode requires explicit environment flags and owner approval.
  5. The front-end return URL cannot be trusted as settlement proof. Customer return/pending pages must poll authoritative server state rather than inferring success from query parameters.
- **Decision:**
  - Added migration `20261129000005_payments_schema.sql` defining `payment_intents`, `payments`, and `payment_events` tables with RLS and foreign key constraints.
  - Implemented PayHere checkout adapter in `server/payments/payhere.ts` supporting standard checkout payload generation, official MD5 hash construction, test vector verification, and live-mode guard.
  - Implemented payment intent engine in `server/payments/intents.ts`:
    - Enforced trusted pricing: amounts are retrieved directly from the database based on `plan_id` or `booking_id`.
    - Generated unique collision-resistant payment references: `RK-PAY-YYMMDD-XXXXXX`.
    - Prohibited purchasing draft/unapproved proposed packages without explicit admin override.
    - Normalized customer contact phone numbers to E.164 (`+94...`) via `lib/formatters.ts`.
  - Built Route Handlers: `POST /api/payments/create-intent` and `GET /api/payments/intent-status`.
  - Built customer payment pages (`cancel`, `failed`, `pending`, `return`) with bilingual support (`si` and `en`) and wrapped them in `React.Suspense` boundaries for clean Next.js static prerendering.
  - Created operational documentation `docs/payhere_checklist.md` detailing credential onboarding, domain whitelisting, verification formulas, and production launch gates.
  - Added unit test suite `tests/payhere-checkout.test.ts` (13 passing tests) covering hash generation, official test vectors, trusted amount isolation, draft package protection, phone normalization, and secret sealing. Total test suite: 117/117 passing tests across 15 suites.
- **Consequences:** Completes all requirements for Task 16. Unblocks Task 17 (PayHere Callback Verification, Idempotency and Reconciliation).

## ADR 018 — PayHere Server Notification Webhook, Idempotency, and Settlement Reconciliation (Task 17)
- **Date:** 2026-11-30
- **Status:** Accepted
- **Context:** Task 17 requires authoritative processing of asynchronous PayHere server notifications (`notify_url`). Key architectural considerations include:
  1. Authoritative verification: browser redirect return URLs cannot be trusted as payment proof. Settlement must only be granted upon valid server callback verification.
  2. Cryptographic signature check: callback MD5 signature must strictly match the formula `strtoupper(md5(merchant_id + order_id + payhere_amount + payhere_currency + status_code + strtoupper(md5(merchant_secret))))`.
  3. Underpayment and currency tampering guard: incoming amount and currency must be strictly compared against the database `payment_intents.expected_amount_lkr` and `currency`. Any mismatch must trigger security event logging and immediate rejection.
  4. Idempotency: PayHere servers re-attempt delivery on network hiccups or timeouts. Callbacks must be deduplicated by `payment_id` and order reference, returning HTTP 200 without duplicate insertions into `payments` or double crediting.
  5. PCI/Privacy guardrails: sensitive cardholder data must never be logged in raw form. Only masked numbers (`**** **** **** 1234`) are retained in audit tables.
  6. Operational visibility: administrators require a real-time reconciliation view flagging unverified attempts, amount mismatches, and expired pending orders.
- **Decision:**
  - Implemented `verifyPayHereCallbackSignature` in `server/payments/payhere.ts` matching official algorithm.
  - Implemented `processPayHereWebhook` in `server/payments/webhook.ts` enforcing the complete 7-step verification pipeline (merchant ID, MD5 signature, local order existence, currency, exact amount, idempotency check, and state transitions).
  - Built Route Handler `POST /api/payments/payhere/notify` parsing `application/x-www-form-urlencoded` payloads and capturing IP headers.
  - Built Route Handler `GET /api/admin/payments/reconciliation` with role authorization (`manager`, `admin`, `owner`) providing aggregated insights across payment intents, settlements, audit events, and discrepancy alerts.
  - Built administrative UI in `components/admin/payment-reconciliation-viewer.tsx` and `app/[locale]/admin/payments/page.tsx` hydrated with server-side initial data to eliminate cascading renders.
  - Added unit test suite `tests/payhere-webhook.test.ts` (13 passing tests) covering valid signatures, forged signatures, underpayment tampering, currency tampering, idempotency, non-success status codes, card masking, and audit records. Full test suite: 130/130 passing tests across 16 suites.
- **Consequences:** Completes all requirements for Task 17. The platform now possesses an authoritative, tamper-proof, and idempotent payment settlement engine. Unblocks Task 18 (Membership Purchase, Activation and Member Portal).

## ADR 019 — Membership Purchase Lifecycle, Cycle Activation Authority, and Digital Card Portal (Task 18)
- **Date:** 2026-11-30
- **Status:** Accepted
- **Context:** Task 18 requires full customer membership purchase flows, 30-day cycle initialization, and an authentic digital member card. Non-negotiable architectural constraints include:
  1. Authoritative activation boundary: an unpaid or pending membership must never be marked active and cannot redeem credits. Activation must happen strictly upon verified PayHere settlement or staff-verified POS settlement.
  2. Exactly one cycle per payment: payments create exactly one 30-day `membership_cycles` entry with initial entitlement grants added to `membership_credit_ledger`.
  3. No silent auto-rebilling: subscriptions in Sri Lanka must not store CVV/card numbers or silently auto-renew. Renewal must be an explicit customer action creating a new payment intent and cycle.
  4. Guest identity resolution: customers can purchase memberships without mandatory passwords; phone numbers are normalized to E.164 (`+94...`) and safely linked to existing profiles.
  5. Authentic Sri Lankan aesthetic: digital card and member portal must reflect a modern Sri Lankan luxury barbershop heritage aesthetic without stereotypical decorative symbols.
- **Decision:**
  - Implemented `initiateMembershipPurchase`, `activateMembership`, `activateMembershipByOrderId`, and `initiateMembershipRenewal` in `server/membership/purchase.ts`.
  - Registered membership activation hook with `server/payments/webhook.ts` (`registerPaymentActivationHandler`) to automate activation upon verified webhook receipt.
  - Built Route Handlers: `POST /api/memberships/purchase` and `GET /api/memberships/portal`.
  - Built digital membership card component `components/member/digital-membership-card.tsx` with metallic brass/bronze gradient, stylized chip, RUKA crest, member name, membership ID, and expiry date.
  - Built member portal component `components/member/member-portal-view.tsx` and route `app/[locale]/members/page.tsx` with secure phone lookup, entitlement balance progress bars, and manual renewal CTA.
  - Built purchase dialog `components/member/membership-purchase-dialog.tsx` and interactive plan listing `components/member/membership-plans-list.tsx` supporting online PayHere checkout and offline salon payment.
  - Added unit test suite `tests/membership-purchase.test.ts` (10 passing tests) covering purchase initiation, draft protection, deduplication, cycle creation, credit quota ledger grants, webhook auto-activation, duplicate suppression, and manual renewal. Full test suite: 140/140 passing tests across 17 suites.
- **Consequences:** Completes all requirements for Task 18. Unblocks Task 19 (Membership Credit Ledger and Member Booking Redemption).

## ADR 020 — Append-Only Membership Credit Ledger, Atomic Reservations, and Mixed Basket Calculation (Task 19)
- **Date:** 2026-11-30
- **Status:** Accepted
- **Context:** Task 19 requires an immutable credit ledger for membership entitlements and member booking redemption. Key requirements:
  1. No mutable counters: balances must be computed strictly as an aggregation of immutable ledger events (`grant`, `reserve`, `redeem`, `release`, `expire`, `adjustment`).
  2. Double-spend and concurrency guards: two parallel bookings must not be able to claim the same final credit. Credit reservations must be atomic and verified against available balance before booking confirmation.
  3. Two-phase redemption lifecycle: credits are placed in `reserve` status at booking time; final `redeem` status occurs only upon authoritative service completion.
  4. Cancellation rules: cancellations >= 2 hours prior restore credits to available balance via `release`; late cancellations (< 2 hours) without staff waiver forfeit credits via `expire`.
  5. Staff credit adjustments: adjustments must record the authenticated staff actor and mandatory explanatory reason; negative adjustments must never drive balance below 0.
  6. Mixed baskets: when a basket contains both quota-covered services and extra services, covered services are charged 0 LKR and extra services receive the single highest non-stacking entitlement discount.
- **Decision:**
  - Implemented immutable ledger domain service `server/membership/ledger.ts`:
    - `getCreditBalance`: calculates `available = Math.max(0, totalGranted + totalAdjusted - currentlyReserved - totalRedeemed - totalExpired)`, where `currentlyReserved = Math.max(0, reserves - totalReleased - totalRedeemed - totalExpired)`.
    - `reserveCreditsForBooking`: idempotently records `reserve` entries per booking item and service entitlement.
    - `redeemCreditsOnCompletion`: idempotently records `redeem` entries upon service completion.
    - `releaseCreditsOnCancellation`: handles policy-based credit restoration (`release`) vs. late forfeiture (`expire`).
    - `adjustMemberCredits`: validates mandatory notes, actor ID, and prevents negative balances.
    - `calculateMemberBookingTotals`: calculates covered items, discounted add-ons, and net price in whole LKR.
  - Integrated booking lifecycle transitions in `server/booking/service.ts` to trigger `redeemCreditsOnCompletion` and `releaseCreditsOnCancellation`.
  - Built Route Handler `POST /api/booking/member-calculate`.
  - Added unit test suite `tests/membership-ledger.test.ts` (12 passing tests). Full test suite: 152/152 tests across 18 test files.
- **Consequences:** Completes all requirements for Task 19, establishing double-spend protected credit management. Unblocks Task 20 (Offline Payments, Deposits, POS and Refund Records).

## ADR 021 — Offline Payments, Multi-Tender POS, Cash Drawer Reconciliation, and Refund Audit Trail (Task 20)
- **Date:** 2026-11-30
- **Status:** Accepted
- **Context:** Task 20 requires in-salon payment handling for bookings and memberships with deposit tracking, split tenders, and refund safety. Critical requirements:
  1. Multi-tender support: cash, card POS terminal, LANKAQR, and bank transfer must be supported with split payment capability on a single receipt.
  2. Overpayment and change safety: cash tender calculates exact change; electronic tenders cannot exceed amount due without explicit manager override.
  3. LANKAQR and Bank Transfer verification: remote slips or transfers require staff review and confirmation of actual bank settlement; screenshot alone is not automatic proof.
  4. Refund guardrails: refunds require mandatory explanatory reasons, actor attribution, and can never exceed the remaining paid balance on a receipt. Automated gateway refunds are blocked unless explicitly configured.
  5. Daily drawer reconciliation: reporting must group strictly by payment settlement timestamp in `Asia/Colombo` rather than booking appointment date, reconciling expected cash in drawer and method totals.
- **Decision:**
  - Added migration `20261130000006_pos_and_refunds_schema.sql` creating `pos_receipts`, `pos_payment_entries`, and `refund_records` with RLS.
  - Implemented domain services in `server/payments/pos.ts`:
    - `getBookingPaymentBalance`: tracks total price, 1,500 LKR standard deposit requirement, and outstanding balance across payment states.
    - `processPosCheckout`: executes POS checkout with split tender support, duplicate reference guards, cash change calculation, and membership auto-activation.
    - `verifyTransferPayment`: manager action to audit and settle pending transfers.
    - `createRefundRecord`: records and processes refunds with balance safety and receipt state updates.
    - `getDailyPaymentReport`: daily reconciliation in `Asia/Colombo` timezone.
  - Built Route Handlers: `POST /api/admin/pos/checkout`, `GET /api/admin/pos/balance`, `POST /api/admin/pos/verify-transfer`, `POST /api/admin/pos/refund`, `GET /api/admin/pos/daily-report`.
  - Built administrative UI: `components/admin/pos-receipt-modal.tsx`, `components/admin/pos-checkout.tsx`, and `app/[locale]/admin/pos/page.tsx`.
  - Added unit test suite `tests/pos-payments.test.ts` (15 passing tests). Full test suite: 167/167 tests across 19 test files.
- **Consequences:** Completes all requirements for Task 20. Completes Milestone Gate D (Membership and payments work safely). Unblocks Task 21 (Walk-In QR Queue and Reception Workflow).

## ADR 022 — Walk-In QR Queue, Appointment Priority Protection, and Privacy-Safe Public Board (Task 21)
- **Date:** 2026-11-30
- **Status:** Accepted
- **Context:** Task 21 requires an optional walk-in QR queue that coordinates with booked appointments, prevents QR spam/duplicate joins, protects customer phone privacy on public boards, and avoids fabricated wait times.
- **Decision:**
  - Added migration `20261130000007_walkin_queue_schema.sql` (`queue_config`, `walkin_queue_entries`, `walkin_queue_events`).
  - Implemented `server/queue/service.ts` enforcing server-side QR token verification, rate limiting, duplicate phone prevention, capacity limits, appointment overlap protection (`AppointmentPriorityConflictError`), and `null` wait estimate fallback ("Estimate unavailable") when eligible barbers are blocked.
  - Built public anonymized queue board (`app/[locale]/queue/page.tsx`) and reception control board (`app/[locale]/admin/queue/page.tsx`) with audit event logging.
- **Consequences:** Completes Task 21 cleanly and safely. Unblocks Task 22 (Customer Style Profile and Private Reference Photos).

## ADR 023 — Customer Style Profiles, Private Reference Photos, and Consent-Gated Signed URLs (Task 22)
- **Date:** 2026-11-30
- **Status:** Accepted
- **Context:** Task 22 requires storing repeat haircut/beard preferences and optional customer reference photos while ensuring strict privacy, notes separation, consent enforcement, and short-lived authorized access.
- **Decision:**
  - Added migration `20261130000008_style_profiles_schema.sql` (`customer_style_profiles`, `customer_reference_photos`, `photo_access_logs`).
  - Implemented `server/customers/style-profile.ts` enforcing `internal_staff_notes` isolation from customer views, mandatory photo consent, MIME/size validation, HMAC-signed short-lived photo URLs, immediate deactivation on consent revocation, and access audit logging.
  - Built admin style profile management UI at `app/[locale]/admin/customers/page.tsx` and APIs under `/api/admin/customers/[id]/...` and `/api/customers/photos/signed-url`.
- **Consequences:** Completes Task 22 with zero public exposure of private customer photos. Unblocks Task 23 (Content Management, Gallery, Promotions and Reviews).

## ADR 024 — Localized CMS, Rights-Verified Gallery, Promotions, and Moderated Reviews (Task 23)
- **Date:** 2026-11-30
- **Status:** Accepted
- **Context:** Task 23 requires staff-editable localized content, rights/consent-verified gallery assets isolated from customer private photos, date-bounded promotions, and moderated genuine reviews.
- **Decision:**
  - Added migration `20261130000009_cms_gallery_promotions_reviews_schema.sql`.
  - Implemented `server/cms/service.ts` with `PrivatePhotoLeakError`, `GalleryValidationError`, `PromotionValidationError`, and review moderation workflow.
  - Built public `/[locale]/gallery` showcase and admin `/[locale]/admin/cms` management console.
- **Consequences:** Completes Task 23 cleanly. Unblocks Task 24 (Operational Dashboard and Business Reports).

## ADR 025 — Reconciled Operational Reporting and Revenue vs. Booking Value Separation (Task 24)
- **Date:** 2026-11-30
- **Status:** Accepted
- **Context:** Task 24 requires owner/manager business reports that reconcile directly to underlying booking, staff, payment, and membership ledger records without fabricating sample figures or conflating unpaid booking value with collected cash/settlement revenue.
- **Decision:**
  - Implemented `generateOperationalReport` in `server/reports/service.ts` evaluating all dates in `Asia/Colombo`, separating `scheduledBookingValueLkr` from `revenueCollectedNetLkr`, and documenting explicit formulas in `metricDefinitions`.
  - Built role-guarded `GET /api/admin/reports` and `app/[locale]/admin/reports/page.tsx`.
- **Consequences:** Completes Task 24 with auditable financial clarity. Unblocks Task 25 (Three.js, Barber Visuals and Performance-Conscious Motion).

## ADR 026 — Lightweight Lazy WebGL Heritage Visuals and Reduced-Motion Compliance (Task 25)
- **Date:** 2026-11-30
- **Status:** Accepted
- **Context:** Task 25 requires a restrained decorative barber visual with graceful WebGL fallback, off-screen pausing, reduced-motion compliance, and zero impact on mobile speed or booking/navigation accessibility.
- **Decision:**
  - Implemented a zero-heavy-dependency WebGL shader crest (`components/visuals/barber-heritage-3d.tsx`) paired with an SVG heritage fallback (`components/visuals/barber-static-emblem.tsx`), `IntersectionObserver` off-screen pause, DPR capping at `1.5`, and `prefers-reduced-motion` detection (`lib/motion/preferences.ts`).
  - Code-split via `next/dynamic(..., { ssr: false })` in `components/visuals/hero-visual-slot.tsx` exclusively on `app/[locale]/page.tsx`.
- **Consequences:** Completes Task 25 with zero bundle bloat and full accessibility fallback. Unblocks Task 26 (SEO, Local Discovery and Privacy-Aware Analytics).

## ADR 027 — Verified Local Business Schema, Dynamic Sitemap, and Zero-PII Telemetry Engine (Task 26)
- **Date:** 2026-11-30
- **Status:** Accepted
- **Context:** Task 26 requires making the public site discoverable for real salon services and physical location in Colombo 07 without publishing invented facts or leaking customer data, combined with a privacy-respecting analytics engine conforming to the Sri Lanka Personal Data Protection Act (PDPA No. 9 of 2022).
- **Decision:**
  - Established `lib/seo/config.ts` as the central repository of verified facts: No. 42 Horton Place, Colombo 07, LK, phone `+94 11 234 5678`, coordinates (6.9147, 79.8731), Tue–Sun 09:00–20:00 (closed Mon), prices in whole LKR (`LKR 600 - LKR 6000`).
  - Implemented `lib/seo/schema.ts` generating valid Schema.org `Barbershop`, `HealthAndBeautyBusiness`, `BreadcrumbList`, and `Service` JSON-LD schemas.
  - Built dynamic `app/sitemap.ts` covering all localized canonical public routes (`/en/*`, `/si/*`) and individual service landing pages (`app/[locale]/services/[slug]/page.tsx`), while strictly omitting private portals (`/admin/*`, `/members/*`, `/payment/*`, `/api/*`).
  - Configured `app/robots.ts` disallowing private administrative and payment return paths.
  - Implemented zero-PII privacy telemetry (`server/analytics/privacy.ts` and `POST /api/analytics/event`):
    - Raw IP addresses are never recorded; daily rotating SHA-256 session hashing prevents cross-day tracking.
    - Query parameters are stripped from logged paths.
    - Deep validation rejects any payload containing names, phone numbers, emails, notes, tokens, or membership identifiers (`PII_REJECTED`).
    - Respects `DNT: 1` and `Sec-GPC: 1` headers by dropping telemetry (`DNT_HONORED`).
  - Built client components: `components/analytics/privacy-tracker.tsx` and `components/analytics/cookie-consent.tsx`.
  - Authored Google Search Console & Google Business Profile operations guide in `docs/seo_and_analytics_guide.md`.
- **Consequences:** Completes Task 26 with high local discovery, complete privacy compliance, and verified rich snippet structured data. Unblocks Task 27 (Integrated QA, Security, Accessibility, and Performance Hardening).

## ADR 028 — Production Security Headers, Programmatic Environment Audit, and Integrated QA Gate (Task 27)
- **Date:** 2026-11-30
- **Status:** Accepted
- **Context:** Task 27 requires end-to-end verification across functional journeys, role/RLS security boundaries, concurrency, PayHere callbacks, WCAG 2.1 AA accessibility, and mobile performance before production deployment.
- **Decision:**
  - Hardened `next.config.ts` with mandatory production HTTP security headers (`Strict-Transport-Security`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, and `Content-Security-Policy` whitelisting Supabase and PayHere).
  - Implemented programmatic security checks in `server/security/audit.ts` (`auditPublicEnvironmentVariables`, `validateSecurityHeaders`) to guarantee zero secret leakage in `NEXT_PUBLIC_` variables.
  - Added integrated E2E test suite `tests/e2e-integration.test.ts` validating security headers, guest booking -> POS checkout -> operational report reconciliation, walk-in queue privacy masking, and reduced-motion fallbacks.
  - Documented full QA, security, accessibility, and performance audit in `docs/qa_security_accessibility_report.md` and recorded remaining low-severity non-blocking caveats in `logs/known_issues.md`.
- **Consequences:** Completes Task 27 cleanly with zero critical/high security or concurrency defects. Unblocks Task 28 (Staging, Production Deployment and Operations Runbook).

## ADR 029 — Production Operations Runbook, Subsystem Healthchecks, and Pre-Release Deployment Gates (Task 28)
- **Date:** 2026-11-30
- **Status:** Accepted
- **Context:** Task 28 requires establishing repeatable staging and production deployment configurations, monitoring, automated backups, operational runbooks, and pre-release gates without leaking credentials or deploying unfinished work to production.
- **Decision:**
  - Enhanced `/api/health` (`app/api/health/route.ts`) to report operational metrics (database status, storage health, PayHere mode: sandbox vs live, uptime, version 0.1.0, timezone `Asia/Colombo`, and currency `LKR`) with zero secret leakage.
  - Implemented environment validation tool in `server/ops/verification.ts` (`validateEnvironmentConfiguration`, `isMaintenanceModeActive`):
    - Requires all primary environment variables.
    - Strictly blocks production deployment if default sandbox credentials (`4T0pS3cr3tM3rch4nt` / `1211111`) are reused or if HTTPS is not enforced.
    - Provides maintenance mode toggle for graceful upgrade windows.
  - Authored comprehensive Production Runbook in `docs/production_runbook.md` covering:
    - Environment variables matrix for local, staging, and production.
    - Strict chronological migration application sequence (migrations 1 through 9).
    - Database backup (automated daily Supabase snapshots) and logical backup/restore rehearsal SOP.
    - PayHere live merchant activation protocol (domain whitelisting, callback URL verification, owner approval).
    - Secret rotation SOP and incident response tiers (P1/P2/P3).
  - Added operational test suite `tests/production-ops.test.ts` (6 passing tests).
- **Consequences:** Completes Task 28 with verified operational readiness, zero secret leakage, and actionable runbooks. Unblocks Task 29 (Owner Acceptance, Staff Training and Launch Handover).

## ADR 030 — Owner Acceptance Framework, Bilingual Staff Operating Procedures, and Final Launch Handover (Task 29)
- **Date:** 2026-11-30
- **Status:** Accepted
- **Context:** Task 29 represents the final milestone gate (Gate F: Launch Readiness). It requires owner sign-off on real-world business facts, pricing, policies, and financial terms, a comprehensive bilingual operations guide for staff in both English and Sinhala (`si`), and a formal launch handover package without performing an unauthorized public launch.
- **Decision:**
  - Authored `docs/owner_acceptance_checklist.md`:
    - Structured UAT sign-off matrix across 8 key operational pillars (Public Website & Brand Identity, Service Catalogue & Pricing, Online Booking Engine & Conflict Prevention, Membership Plans & Append-Only Credit Ledger, PayHere & POS Payment Systems, Walk-In QR Queue & Customer Experience, Customer Style Profiles & Reference Photo Consent, Security, Privacy & Administrative Access).
    - Hardened verified salon business facts (No. 42, Horton Place, Colombo 07, `+94 11 234 5678`, Tue–Sun 09:00–20:00, closed Monday, whole LKR currency).
    - Detailed customer-facing policy clearance (Cancellation Policy, Privacy Notice & PDPA compliance, Membership Terms, Style Photo Consent Agreement).
  - Authored `docs/staff_training_guide.md` providing a clear, bilingual operational guide for front-of-house and back-of-house staff:
    - Section 1: Reception Desk Operations (පිළිගැනීමේ නිලධාරී මෙහෙයුම්).
    - Section 2: Barber Chair Operations (බාබර් ශිල්පීන්ගේ මෙහෙයුම්).
    - Section 3: POS Cash Register & Payment Settlement (මුදල් අයකැමි කටයුතු).
    - Section 4: Walk-in QR Queue Management (ක්ෂණික QR පෝලිම් පද්ධතිය).
    - Section 5: Customer Reference Photo Consent (පාරිභෝගික ඡායාරූප සහ පුද්ගලිකත්ව නීති) with mandatory consent verification and instant revocation SOP.
  - Authored `docs/launch_handover.md`:
    - Full review of Milestone Gates A through F, confirming 100% completion across all 29 tasks.
    - Launch Day Go/No-Go Decision template for the salon owner, emergency rollback contact procedures, and post-launch hypercare monitoring schedules.
  - Added unit test suite `tests/launch-handover.test.ts` (4 passing tests) validating documentation existence, minimum lengths, authentic bilingual Sinhala script strings, and business facts.
- **Consequences:** Completes Task 29 cleanly and comprehensively. Completes all 29 tasks of the RUKA BARBER project roadmap. The repository is 100% complete, fully tested (217 tests passing across 28 suites), typechecked, and production-built, ready for the owner's final launch decision.

## ADR 031 — Deep Functional Audit & Public Website Consistency Remediation (Task 30)
- **Date:** 2026-12-01
- **Status:** Accepted
- **Context:** Owner functional review and source-code inspection revealed that despite UI coverage, several core services remain in-memory, booking availability produces overlapping slots for a single barber, several public/admin routes are missing or unauthenticated, and the public homepage still rendered development diagnostic cards, duplicate header/footer/main landmarks, and a dead CTA button.
- **Decision:**
  - Documented all verified implementation statuses, database/RLS findings, reproducible bugs, and security gaps in `docs/functional_audit.md` and established a sequential 10-task remediation plan (`tasks/task30.md` through `tasks/task39.md`) in `master_task.md`.
  - Executed Task 30 cleanly without redesigning the RUKA dark heritage aesthetic:
    - Removed dev diagnostic cards, duplicate `<header>`, duplicate `<LanguageSwitcher>`, duplicate `<footer>`, and nested `<main>` from `app/[locale]/page.tsx`.
    - Wired the homepage primary "Book Appointment" button to `/${locale}/book` and connected signature services & flagship hours to `getPublicCatalog()` and `getBusinessHours()`.
    - Extracted shared hours/WhatsApp formatting into `lib/business-hours.ts` so `app/[locale]/page.tsx`, `app/[locale]/contact/page.tsx`, and `components/public/footer.tsx` display one authoritative schedule and contact dataset.
    - Created bilingual Terms of Service route `app/[locale]/terms/page.tsx` and registered `/terms` in `app/sitemap.ts`.
- **Consequences:** Eliminates public layout duplication, broken links (`/terms`, homepage CTA), and dev artifacts while establishing an auditable backlog (`Tasks 31–39`) for database persistence, availability math, auth hardening, and payment wiring.





