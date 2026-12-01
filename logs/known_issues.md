# Known Issues and Blockers — RUKA BARBER

## Active Functional Audit Findings (Tasks 31–39 Remediation Backlog)
Full details documented in [docs/functional_audit.md](../docs/functional_audit.md):

| ID | Description | Severity | Remediation Task | Status |
| :--- | :--- | :--- | :--- | :--- |
| **KI-005** | Multiple domain services (`pos.ts`, `queue/service.ts`, `style-profile.ts`, `cms/service.ts`, `reports/service.ts`) operate purely in-memory instead of persisting to Supabase tables, and several services generate non-UUID IDs (`pay_...`, `mem_...`, `rec_...`, etc.) into PostgreSQL UUID columns while catching errors silently. | Critical | Task 31, 35, 38, 39 | Open |
| **KI-006** | `getAvailableSlots` (`server/booking/availability.ts`) steps every 30m regardless of service duration (producing overlapping slots for a single barber), uses `&&` on buffer closing check, and `GuestBookingFlow` uses UTC `.toISOString().slice(0, 10)` dates. | High | Task 32 | Open |
| **KI-007** | `POST /api/booking/cancel` lacks authentication/ownership verification and trusts client-supplied `actorType` / `isStaffOverride`; `GET /api/memberships/portal` exposes member data without OTP/session auth or rate limits; `POST /api/payments/create-intent` trusts client `is_admin_override`; `GET /api/customers/photos/signed-url` omits staff role check. | Critical | Task 33, 36, 37, 39 | Open |
| **KI-008** | PayHere webhook route (`app/api/payments/payhere/notify/route.ts`) does not import/register activation handlers (`membership_purchase`, `booking_deposit`, `booking_full`), and `createPaymentIntent` hardcodes `1500` LKR for booking intents. | High | Task 36 | Open |
| **KI-009** | `app/[locale]/admin/page.tsx` renders hardcoded `0` metrics; `/[locale]/admin/settings` linked in sidebar is 404; admin routes check `"forbidden"` / `"Unauthorized"` with wrong casing causing HTTP `400` instead of `403`/`401`. | High | Task 31, 34 | Open |
| **KI-010** | Pre-existing hardcoded `FUTURE_DATE = "2026-12-01"` in `tests/booking-concurrency.test.ts:15` and `tests/guest-booking.test.ts:16` fails 3 test cases once wall-clock Colombo time passed `2026-12-01 10:00`. | Medium | Task 32 | Open |
| **KI-011** | Pre-existing ESLint `prefer-const` error at `app/[locale]/payment/return/page.tsx:45:9` (`let intervalId`). | Low | Task 36 | Open |

## Non-Blocking Observations & Business Gates
| ID | Description | Severity | Owner | Status / Mitigation |
| :--- | :--- | :--- | :--- | :--- |
| **KI-001** | Next.js 16 logs a deprecation warning for `middleware.ts` recommending the newer `proxy` file convention. | Low | Engineering | Supported in Next.js 16.4.6; schedule migration during maintenance window. |
| **KI-002** | Pre-existing `no-explicit-any` / `set-state-in-effect` items in `app/api/admin/pos/*` and `app/[locale]/payment/return/page.tsx`. | Low | Engineering | Isolated to legacy payment/POS handlers; remediate in Tasks 35–36. |
| **KI-003** | Baseline service prices, membership plans, and barber profiles are seeded as safe placeholders/drafts. | Business Gate | Salon Owner | Must be verified/published via Admin Console (`/admin`) before accepting live bookings. |
| **KI-004** | PayHere integration defaults to Sandbox mode until owner provides live merchant credentials and approval. | Business Gate | Salon Owner | Live activation requires explicit owner sign-off. |
