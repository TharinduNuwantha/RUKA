# RUKA BARBER — Complete Routes & API Paths Reference

**Locales:** `en` (English) and `si` (Sinhala) via `/[locale]/...` (`middleware.ts` redirects unlocalized paths)  
**Timezone:** `Asia/Colombo` | **Currency:** `LKR`

---

## 1. Public Website Routes

| Route Path | Description | Auth / Access |
|---|---|---|
| `/` | Root landing fallback | Public |
| `/[locale]` (`/en`, `/si`) | Flagship homepage with hero, signature services, and salon hours | Public |
| `/[locale]/services` | Full service catalogue grouped by category with LKR pricing | Public |
| `/[locale]/services/[slug]` | Individual service landing page (SEO + Schema.org) | Public |
| `/[locale]/barbers` | Master barbers showcase & specialist skills | Public |
| `/[locale]/memberships` | Membership plans overview & purchase dialog | Public |
| `/[locale]/gallery` | Public curated gallery, promotions & approved reviews | Public |
| `/[locale]/about` | Brand heritage & values | Public |
| `/[locale]/contact` | Colombo 07 address, phone, WhatsApp & operating hours | Public |
| `/[locale]/queue` | Live walk-in queue board & QR check-in (`?t=<qrToken>`) | Public |
| `/[locale]/privacy` | Privacy Notice & Sri Lanka PDPA policy | Public |
| `/[locale]/terms` | Terms of Service (appointments, memberships, payments) | Public |
| `/[locale]/cancellation` | Punctuality, cancellation & reschedule policy | Public |
| `/design-system` | UI component & brand token showcase | Public (Dev/Ref) |

---

## 2. Booking, Member & Payment Routes

| Route Path | Description | Auth / Access |
|---|---|---|
| `/[locale]/book` | Multi-step guest booking flow (`?barber=...&service=...`) | Public |
| `/[locale]/book/lookup` | Self-service booking lookup & cancellation (`?ref=...`) | Public (Ref + Phone) |
| `/[locale]/members` | Member portal & digital membership card | Public lookup (OTP/auth planned in Task 37) |
| `/[locale]/login` | Staff & operations sign-in page | Public (`noindex`) |
| `/[locale]/payment/return` | PayHere return URL (polls server payment intent status) | Public (`noindex`) |
| `/[locale]/payment/cancel` | PayHere user cancellation page | Public (`noindex`) |
| `/[locale]/payment/failed` | PayHere payment failure page | Public (`noindex`) |
| `/[locale]/payment/pending` | PayHere pending settlement page | Public (`noindex`) |

---

## 3. Admin & Operations Routes

Protected by `app/[locale]/admin/layout.tsx` (redirects unauthenticated users or `customer` role to `/[locale]/login`).

| Route Path | Description | Minimum Role |
|---|---|---|
| `/[locale]/admin` | Operations dashboard | `staff` |
| `/[locale]/admin/calendar` | Booking calendar, walk-in creation, status transitions & reassignment | `staff` |
| `/[locale]/admin/queue` | Walk-in QR queue reception & call-next board | `staff` |
| `/[locale]/admin/customers` | Customer style profiles & consent-gated reference photos | `staff` |
| `/[locale]/admin/pos` | Point of Sale checkout (Cash, Card, LANKAQR, Bank Transfer), drawer & refunds | `staff` |
| `/[locale]/admin/services` | Service catalog & pricing management | `manager` |
| `/[locale]/admin/staff` | Staff profiles, skills & weekly schedules | `manager` |
| `/[locale]/admin/memberships` | Membership plans, entitlements & publication controls | `manager` |
| `/[locale]/admin/payments` | PayHere payment intents, settlements & discrepancy reconciliation | `manager` |
| `/[locale]/admin/notifications` | Notification outbox viewer & retry controls | `manager` |
| `/[locale]/admin/cms` | Localized CMS sections, gallery, promotions & review moderation | `manager` |
| `/[locale]/admin/reports` | Operational KPIs, staff utilization & financial reports | `manager` |
| `/[locale]/admin/settings` | Owner settings (linked in sidebar; **404 — planned in Task 34**) | `admin` |

---

## 4. SEO & System Routes

| Route Path | Description |
|---|---|
| `/sitemap.xml` | Dynamic XML sitemap for all public localized routes & service slugs (`app/sitemap.ts`) |
| `/robots.txt` | Crawler rules disallowing `/admin`, `/members`, `/payment`, `/api` (`app/robots.ts`) |

---

## 5. API Route Handlers (`/api/...`)

### Health & Auth
- `GET /api/health` — Operational healthcheck (DB status, storage, PayHere mode, locale/timezone)
- `POST /api/auth/login` — Staff/operations Supabase email+password sign-in
- `POST /api/auth/logout` — Sign-out & session cookie clear

### Public Booking
- `GET /api/booking/availability` — Available slots (`?date=YYYY-MM-DD&serviceIds=...&staffId=...`)
- `POST /api/booking/reserve` — Create guest/member appointment
- `POST /api/booking/lookup` — Lookup booking by `reference` + `phone`
- `POST /api/booking/cancel` — Cancel booking
- `POST /api/booking/member-calculate` — Calculate member credit coverage & add-on discounts

### Memberships & Payments
- `GET /api/memberships/portal` — Retrieve member portal data (`?phone=` or `?membership_number=`)
- `POST /api/memberships/purchase` — Initiate online (PayHere) or pay-at-salon membership purchase
- `POST /api/payments/create-intent` — Create PayHere payment intent & signed checkout payload
- `GET / POST /api/payments/intent-status` — Query authoritative payment intent status (`order_id`)
- `POST /api/payments/payhere/notify` — PayHere server-to-server webhook callback

### Walk-In Queue, CMS, Analytics & Photos
- `GET /api/queue/status` — Public anonymized queue board (`?token=<checkInToken>`)
- `POST /api/queue/join` — Join walk-in queue via QR token
- `GET /api/cms/public` — Published CMS sections, gallery items, promotions & approved reviews
- `POST /api/cms/reviews` — Submit customer review (`pending` moderation)
- `POST /api/analytics/event` — Zero-PII privacy-aware telemetry event ingestion
- `GET /api/customers/photos/signed-url` — Verify signed photo access token (`?id=...&exp=...&sig=...`)

### Admin APIs (`/api/admin/...`)
- `GET / POST /api/admin/bookings` — List/filter calendar bookings or create walk-in/admin booking
- `POST /api/admin/bookings/transition` — Transition booking status (`in_service`, `completed`, `cancelled`, `no_show`)
- `POST /api/admin/bookings/reassign` — Reassign booking to another qualified barber
- `POST /api/admin/bookings/conflicts` — Detect schedule/break conflicts
- `POST / PATCH /api/admin/services` — Upsert service or toggle active status
- `POST / PATCH /api/admin/staff` — Upsert staff member or toggle active status
- `POST /api/admin/staff/skills` — Assign qualified services to staff
- `POST /api/admin/staff/schedule` — Save weekly staff shift schedules
- `GET / POST / PATCH /api/admin/memberships/plans` — Manage membership plans
- `POST /api/admin/memberships/plans/[id]/entitlements` — Configure plan entitlements
- `PATCH /api/admin/memberships/plans/[id]/publish` — Publish/unpublish membership plan
- `GET / POST /api/admin/customers/[id]/style-profile` — Read/update customer style profile
- `POST / DELETE /api/admin/customers/[id]/photos` — Manage photo consent & reference photos
- `POST /api/admin/pos/checkout` — Process POS checkout (Cash, Card, LANKAQR, Bank Transfer, Split)
- `GET /api/admin/pos/balance` — Get booking payment balance
- `POST /api/admin/pos/verify-transfer` — Verify/reject pending LANKAQR or bank transfer entry
- `POST /api/admin/pos/refund` — Record/process refund
- `GET /api/admin/pos/daily-report` — Daily cash drawer & settlement report
- `GET /api/admin/payments/reconciliation` — PayHere intents, payments, webhook events & discrepancies
- `GET / PATCH /api/admin/queue` — Read admin queue or update config / rotate QR token
- `POST /api/admin/queue/transition` — Queue actions (`transition`, `reassign`, `call_next`, `add_walkin`)
- `GET / POST /api/admin/notifications` — List or enqueue notification outbox items
- `POST /api/admin/notifications/retry` — Retry failed/unconfigured outbox item
- `GET / POST /api/admin/cms` — Manage CMS sections, gallery, promotions & review moderation
- `GET /api/admin/reports` — Generate reconciled operational & financial report
