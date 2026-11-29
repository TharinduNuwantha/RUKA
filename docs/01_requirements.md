# Requirements and Acceptance Baseline

## 1. Functional requirements

### FR-01 — Discovery
Visitors can browse the salon’s services, prices, descriptions, durations, barbers, gallery, business hours, policies and contact details in Sinhala or English.

### FR-02 — Service selection
A booking may include multiple active services. The server calculates price and total duration using current valid price records, then stores immutable name/price/duration snapshots on the booking.

### FR-03 — Availability
Availability is derived from salon opening hours, staff shifts, staff-specific service skills, breaks, holidays, closures, existing bookings, service duration and configured buffers. The browser's proposed time is never trusted without server validation.

### FR-04 — Guest booking
A customer can book without creating an account. Collect name and normalized mobile number; email and notes are optional. Show clear terms and a booking reference. Avoid collecting unnecessary personal information.

### FR-05 — Member booking
An authenticated or securely verified member can view membership validity and eligible remaining credits, select eligible services, and book. The server re-checks membership status and credit availability during reservation.

### FR-06 — Booking operations
Authorized staff can view daily/weekly schedules, create walk-ins, confirm, check in, start, complete, cancel or mark no-show according to role and policy. Every consequential status change is timestamped and attributed to an actor.

### FR-07 — Membership configuration
Authorized administrators can create/edit plans, cycle duration, price, included service entitlements, quantities, discount rules, restrictions and publication status. Existing purchases retain their purchased plan snapshot.

### FR-08 — Membership accounting
Membership issuance, reservation, redemption, restoration, expiry and manual correction are recorded in an append-only ledger. Transaction rules prevent double spend and negative available credits.

### FR-09 — Payment
The platform supports online PayHere one-time checkout when enabled and approved, plus staff-recorded cash, in-person card, LANKAQR, bank transfer and approved deposits. Payment state is separate from booking state.

### FR-10 — Customer style profile
With customer consent, store haircut preferences, barber preference, reference notes and optional reference photos in private storage. Staff only see information required for service delivery.

### FR-11 — Queue
A walk-in customer can scan a QR code to join a queue when queue mode is enabled. Staff control check-in, call-next, serving, completion and cancellation. Appointment reservations remain protected.

### FR-12 — Content
Authorized roles manage public text, translations, business contact details, team profiles, gallery assets, promotions and moderated reviews without code changes.

### FR-13 — Notifications
Create durable notification events and retryable delivery records. Messages are sent only through configured providers and only where lawful/consented. WhatsApp click-to-chat must not be presented as an automated confirmed booking.

### FR-14 — Reporting
Authorized managers can inspect booking counts, service mix, staff utilization, revenue by recorded payment date, payment method, outstanding balances, member activity and cancellations. Financial reports must state their inclusion rules.

## 2. Non-functional requirements

- Mobile-first responsive layouts with graceful behavior on slow connections.
- Sinhala glyph support and readable line-height/spacing.
- Accessible keyboard navigation, clear focus, semantic forms, sufficient contrast and reduced-motion support.
- Search-friendly public pages with localized metadata and canonical/hreflang strategy.
- All business-critical operations validated server-side.
- RLS on exposed Supabase tables; deny-by-default authorization.
- Secrets kept server-side and outside Git.
- Database migrations committed and reproducible.
- Auditable changes for bookings, payments, membership and role administration.
- Reliable recovery: backups and restore procedure verified before launch.
- Core booking path remains usable if WebGL or decorative animation fails.

## 3. User journeys

### Guest booking
Home/services → choose service(s) → choose barber/any barber → choose available date/time → enter name/mobile → review price/time/policy → submit → server revalidates slot → create booking → show reference/status → send configured confirmation.

### Member purchase
Membership page → select plan → review entitlements, start/end and terms → enter customer/contact details or sign in → choose PayHere one-time checkout or pay-at-salon → verified payment/admin verification → create membership cycle and grant ledger credits → display digital membership card.

### Member credit booking
Sign in / secure member lookup → verify active cycle → show eligible balances → choose eligible service(s) → choose time → server transaction reserves credits and any additional payment amount → confirmation → upon service completion redeem reserved credits; cancellation policy determines release.

### Walk-in
Staff creates walk-in or customer scans queue QR → validate queue availability → assign sequence/estimated wait → staff calls next → check-in/serving/completed → record payment.

### Payment callback
PayHere posts to public server callback → validate signature and expected order/amount/currency → deduplicate provider event → update payment state atomically → activate purchased item only on verified success → customer return page reads server status, never trusts query parameters.

## 4. Essential edge cases

- Two customers attempt the same barber/time simultaneously.
- Service duration changes after a booking is created.
- Staff shift or business closure changes after slots were displayed.
- Customer double-clicks confirmation or reloads during checkout.
- Payment callback is delayed, repeated, malformed or arrives out of order.
- Payment succeeds but browser never returns.
- Payment fails/cancels after a provisional booking is created.
- Member has insufficient credits, expired cycle or already-reserved credits.
- Cancellation restores reserved credits exactly once.
- Service is removed/renamed after historical purchase.
- Staff account is disabled while future appointments exist.
- Customer changes mobile number or uses duplicate contact details.
- Queue QR is shared or abused.
- Uploaded image has an unsafe type, oversized payload or no consent.
- Sinhala translation is missing or a long translation breaks the layout.
- Time zone, daylight saving assumptions or server time cause incorrect slot display.

## 5. Acceptance principle

Every feature must have: a clear owner role, server-side rules, success/failure/empty/loading states, a testable acceptance checklist, and an audit/data-integrity plan where relevant. A visually complete screen without working persistence and authorization is not a completed feature.
