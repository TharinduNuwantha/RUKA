# Testing, Release and Launch Plan

## 1. Test pyramid

- Unit tests: money calculations, service duration, slot generation, phone normalization, membership credit accounting, status transitions and PayHere signature helpers.
- Integration tests: database constraints, RLS policies, booking transaction, webhook idempotency, membership activation/reservation/release and offline payment recording.
- End-to-end tests: guest booking, admin schedule, walk-in, member purchase, member credit booking, cancellation, payment failure/success and bilingual navigation.
- Manual tests: Sinhala font rendering, low-end Android/mobile viewport, reduced motion, keyboard accessibility, real barber workflow and payment sandbox.

## 2. Critical automated scenarios

1. Two concurrent attempts for the same staff/time: only one booking succeeds.
2. Booking with multiple services stores correct duration/price snapshots.
3. Service price changes do not alter past booking records.
4. Cancelled appointment releases only eligible reserved credits once.
5. Completing a booking redeems reserved credits exactly once.
6. Duplicate PayHere callback does not duplicate payment or membership grant.
7. Invalid signature or amount mismatch never activates membership.
8. Browser return success without verified callback remains pending.
9. Customer cannot fetch another customer’s booking, photo or membership.
10. Staff cannot perform owner-only role/payment/refund actions.
11. Inactive service/staff cannot be newly booked.
12. Queue cannot exceed configured capacity or bypass protected appointments.

## 3. Browser / device matrix

Test current Chrome, Edge, Firefox and Safari where available, plus Android and iOS-sized viewports. Test slow network and reduced motion. Verify Sinhala typography at common mobile widths. Do not assume a high-end desktop GPU.

## 4. Pre-launch gates

- Owner-approved services, prices, membership terms, business hours, contact/location and staff roster.
- Production domain and HTTPS configured.
- Supabase production project and least-privilege policies reviewed.
- Environment variables configured and secrets verified.
- PayHere merchant onboarding, domain approval, sandbox tests and live callback verified.
- Backup and restore test completed.
- Privacy notice, terms, cancellation, membership and photo consent reviewed.
- Staff trained on booking states, walk-ins, payment verification and refunds.
- Monitoring, error reporting and rollback/maintenance plan ready.
- Final mobile, Sinhala and accessibility review signed off.

## 5. Release approach

Use separate development/staging/production configurations. Prefer feature branches or a protected development branch. Do not push untested code to the production deployment branch. A completed task should be locally committed and pushed to its agreed development branch; merge/deploy only after relevant verification. Never force-push shared history.
