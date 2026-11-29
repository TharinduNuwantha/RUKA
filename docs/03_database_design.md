# Database Design Baseline

This is the logical model. The coding agent must inspect the existing database, validate naming/types/constraints, then implement incremental SQL migrations. This document is not permission to replace an existing production schema.

## 1. Global conventions

- Use UUID primary keys unless an existing sound convention already exists.
- Use `timestamptz` for real instants; display in `Asia/Colombo`.
- Store currency as integer minor units or a fixed decimal representation chosen consistently. LKR is normally represented as whole rupees; never use floating-point for money.
- Store historical snapshots for service name, duration, unit price, discounts and purchased membership plan details.
- Add `created_at`, `updated_at`, and actor/audit fields where appropriate.
- Normalize Sri Lankan phone numbers to a consistent international representation (normally `+94...`) and keep original display input only when genuinely needed.
- Use foreign keys, check constraints, unique constraints and indexes based on query patterns.
- RLS must be enabled for every table exposed through Supabase APIs. Default deny.
- Never expose the service-role key to the browser.

## 2. Main entities

### Identity and access

- `profiles`: one profile linked to `auth.users`; display name, account state and optional locale.
- `user_roles` or equivalent: explicit role assignments (`owner`, `admin`, `manager`, `receptionist`, `barber`, `staff`, `customer`); enforce grants server-side.
- `staff`: staff profile, active status, public biography and optional avatar.
- `staff_services`: many-to-many mapping of staff to services they can perform.

### Customers

- `customers`: guest/customer identity, name, normalized phone, optional email, communication preferences and merge/duplicate controls.
- `customer_consents`: purpose, consent status, wording/version, timestamp and source.
- `customer_style_profiles`: preferred haircut/fade/guard/top length/beard style/barber, quiet-appointment preference, notes and timestamps.
- `style_photos`: private storage key, owner/customer, consent record, metadata and deletion state.

### Catalog and operating hours

- `service_categories`: multilingual labels, ordering and active status.
- `services`: category, stable code, translated content, price, duration, optional buffer, quote-required flag and active status.
- `staff_schedules`: staff recurring shifts by weekday and effective dates.
- `staff_breaks`: staff-specific recurring or dated breaks.
- `business_hours`: salon operating hours by weekday/date override.
- `business_closures`: holidays, exceptional closures and partial closures.

### Booking

- `bookings`: customer, selected staff, start/end, status, channel, booking reference, notes and policy snapshot.
- `booking_items`: service and immutable price/duration/name snapshots, quantity, discounts, membership coverage.
- `booking_events`: state transition log and actor/reason.
- `booking_holds` (optional): short-lived provisional holds only if a safe expiry process is implemented.

### Membership

- `membership_plans`: published plan versions, price, duration and terms.
- `membership_entitlements`: plan-version entitlement rules, service/category eligibility, quantity, discount and restrictions.
- `customer_memberships`: customer, purchased plan snapshot, state and source payment.
- `membership_cycles`: 30-day cycle start/end, state and renewal history.
- `membership_credit_ledger`: append-only `grant`, `reserve`, `redeem`, `release`, `expire`, `adjustment` entries with quantity and source reference.
- `membership_reservations` or equivalent: connects a credit reservation to a booking item and tracks lifecycle.

### Payment and finance

- `payment_intents`: local order, expected amount/currency, purpose and provider state.
- `payments`: successful/failed/pending payment records and provider references.
- `payment_events`: raw/minimized callback metadata, signature result, idempotency key and processing state. Do not store card credentials.
- `offline_payment_records`: method, amount, staff actor, reference, verification status and timestamp.
- `refunds` / `payment_adjustments`: requested/processed refunds and reason.
- `cash_sessions` (optional): cashier opening/closing totals if POS workflow requires them.

### Queue, content and operations

- `walkin_queue`: queue number, customer, requested service, selected/preferred barber, status and timestamps.
- `notification_outbox`: event, recipient, channel, template locale, payload reference, retry state.
- `notification_attempts`: provider response summary and attempt time; never log secrets.
- `gallery_items`, `promotions`, `reviews`, `localized_content` or equivalent CMS structures.
- `site_settings`: owner-editable public operational settings, with strict validation.
- `audit_logs`: actor, action, entity, entity id, timestamp and safe before/after summary.

## 3. Critical constraints and indexes

- Unique booking reference.
- Valid phone format after normalization; do not reject all local variants before normalization.
- Positive prices/durations and nonnegative quantities where appropriate.
- Valid membership cycle (`end_at > start_at`).
- Unique provider payment/event identifiers where supplied.
- Unique idempotency key per operation.
- Booking overlap exclusion constraint per staff for time-reserving statuses; verify `btree_gist` availability and migration compatibility.
- Index bookings by staff + time + active status, customer + created time, payment status + created time, membership customer + cycle status, and queue status + position/time.
- Foreign-key delete behavior must preserve financial/history records. Prefer soft deactivation for services, staff and plans referenced by old transactions.

## 4. Transaction boundaries

### Create booking
Validate user/guest, re-read service/staff/schedule, compute duration and price, reserve membership credits if applicable, insert booking and item snapshots, apply overlap constraint, append event and outbox event atomically.

### Complete service
Validate actor permission and booking state, mark completion, redeem reserved credits exactly once, close related queue item, record event and notification.

### Cancel booking
Validate cutoff and actor policy, update booking state, release reservations only when policy permits, record cancellation reason and notification.

### Activate membership
Accept only verified PayHere success or authorized/admin-verified offline payment. Create membership purchase snapshot, cycle and grant ledger entries atomically.

### Process payment callback
Verify signature and expected order values, deduplicate event, update payment/intent state and activate the purchased item once. Never trust a front-end return redirect.

## 5. Data retention and privacy

Define and document retention periods before launch. Provide workflows to correct contact data, revoke consent, remove reference photos and deactivate accounts while preserving legally/operationally required financial records. Never collect or retain more personal information than the booking/service requires.
