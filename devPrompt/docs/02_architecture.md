# Technical Architecture

## 1. Recommended stack

| Layer | Recommendation | Notes |
|---|---|---|
| Web framework | Next.js 16.x App Router | Use a currently supported stable release and follow the installed version's official migration and deployment guidance. |
| Language | TypeScript | Strict mode; avoid `any` in domain logic. |
| UI | React version supported by chosen Next.js release | Do not independently force an incompatible React version. |
| Styling | Tailwind CSS + CSS variables | Keep design tokens centralized. |
| UI primitives | Accessible component primitives; shadcn/ui selectively | Do not let component defaults dictate brand design. |
| Motion | Motion for UI transitions; GSAP for a few orchestrated editorial sequences | Establish ownership boundaries; avoid double-animating the same element. |
| 3D | Three.js + React Three Fiber + Drei | Decorative and lazy-loaded, with static fallback. |
| Database | Supabase PostgreSQL | Migrations are the source of truth. |
| Authentication | Supabase Auth with server-side cookie session handling | Use official current SSR guidance and isolate auth helpers behind app utilities. |
| File storage | Supabase Storage | Private bucket for customer reference photos; public bucket only for approved website assets. |
| Validation | Zod at input boundaries | Validate all untrusted payloads on the server. |
| Forms | React Hook Form where client form state is useful | Server remains authoritative. |
| Query/state | Server Components for read-heavy pages; TanStack Query only where client cache/realtime is needed | Avoid unnecessary duplicate caches. |
| Dates | date-fns or equivalent | Persist instants as `timestamptz`; display in `Asia/Colombo`. |
| Charts | Recharts or accessible native summaries | Avoid dashboard visualizations that obscure exact values. |
| Payment | PayHere Checkout API, one-time payments initially | No card data is stored by RUKA. Callback signature verification is mandatory. |
| Deployment | A Next.js-compatible hosting provider plus Supabase | Confirm chosen host's route runtime, environment variables, storage and backup constraints before launch. |

Do not blindly upgrade dependencies. At project initialization, inspect the repository, choose compatible stable versions, pin the lockfile and record the versions in `docs/decisions.md`.

## 2. High-level system

```text
Customer browser
   │
   ├── Public bilingual website (Next.js App Router)
   ├── Booking / member portal
   └── Admin / staff portal
          │
          ▼
Next.js server layer
   ├── Auth + authorization
   ├── Zod input validation
   ├── Booking/availability domain services
   ├── Membership ledger domain services
   ├── Payment provider adapter + PayHere callback
   ├── Notification outbox
   └── Audit logging
          │
          ▼
Supabase PostgreSQL / Auth / Storage
          │
          ├── PayHere (external one-time payment)
          ├── Configured email/SMS provider (optional)
          └── WhatsApp click-to-chat (initially customer initiated)
```

## 3. Application layers

Keep business rules out of page components. Suggested boundaries:

- `app/` — route segments, pages, layouts and route handlers.
- `components/` — reusable UI, separated into public, admin, booking and member areas.
- `features/` — feature-oriented UI and orchestration.
- `server/` — server-only services, auth checks, provider adapters and transactions.
- `lib/` — safe shared helpers, formatters and constants.
- `supabase/` — SQL migrations, local config and seed data (never production secrets).
- `messages/` or equivalent — locale dictionaries/content definitions.
- `tests/` — unit, integration and end-to-end tests.

Adapt to an existing repository instead of forcing a full rewrite. Never import server-only secrets or service-role clients into client components.

## 4. Rendering and data flow

- Prefer Server Components for public data and authenticated server-rendered pages.
- Use Client Components only for interactive controls, calendars, forms, visual animation and WebGL.
- Mutations go through validated server actions or Route Handlers; use one consistent pattern per domain and document it.
- Revalidate/cache public content carefully. Never cache user-specific membership balances, private bookings or admin data publicly.
- Use explicit DTOs; do not pass privileged database rows wholesale to the browser.

## 5. Domain service boundaries

- `catalog`: services, categories, prices, staff skills.
- `scheduling`: hours, shifts, breaks, closures, slot generation, conflict check.
- `booking`: guest/member bookings, state transitions, cancellation/reschedule.
- `membership`: plan snapshots, cycles, entitlements, ledger, reservations.
- `payments`: payment intent, PayHere adapter, callback validation, reconciliation, offline payment.
- `queue`: walk-in queue state and appointment-aware capacity.
- `customers`: identity matching, style profile, consent and photo access.
- `content`: localized public pages, gallery, offers, reviews.
- `notifications`: outbox, provider adapters, delivery attempts.
- `reporting`: permission-aware aggregates and explicit date/payment rules.

## 6. Booking integrity

A slot displayed to a user is only a suggestion. During final booking creation, the server must re-read schedule and active bookings and create the appointment inside a database transaction. Prefer a PostgreSQL exclusion constraint using a half-open time range (`[start,end)`) per staff member, with a partial predicate for statuses that reserve time. Confirm required PostgreSQL extension support before migration. Return a controlled conflict response if a concurrent request wins. Never solve collisions only with a frontend availability check.

## 7. Payment integrity

Create a local payment intent/order before redirecting to PayHere. Verify the provider notification on the server using the documented checksum algorithm and compare the expected local order, amount and currency. Process callbacks idempotently. The browser return URL is informational only; it must read server-side payment state. Never activate a membership from a query parameter or front-end success screen.

## 8. Membership integrity

Keep immutable plan/price/entitlement snapshots for each purchase. Represent credits with ledger entries and explicit reservations. Reserve credits atomically during member booking; redeem them when service completion is recorded; release only when the policy allows. Use idempotency/unique references to prevent duplicate grants, redemptions and restorations.

## 9. 3D and motion strategy

- Load R3F scenes dynamically and only where they add value.
- Provide a static image/CSS fallback and respect `prefers-reduced-motion`.
- Pause/stop rendering when a scene is not visible.
- Use compressed assets and mobile quality limits.
- Do not put booking forms, price information or core navigation inside a 3D canvas.
- Limit full-screen motion and do not hijack page scrolling.
