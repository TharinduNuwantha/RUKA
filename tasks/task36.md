# TASK 36 — PayHere Sandbox Checkout, Webhook Activation Handlers & Booking Payment Policy

**Stage:** Stage 9 — Functional Remediation  
**Status:** NOT STARTED  
**Dependencies:** Tasks 32, 35  
**Task file:** `tasks/task36.md`

## Objective

Wire PayHere online checkout cleanly for both bookings (deposit/full/outstanding balance) and memberships, fix client override vulnerabilities, register reliable webhook activation handlers, and enforce temporary slot-hold expiry.

## Scope and implementation steps

1. Fix `app/api/payments/create-intent/route.ts` so `is_admin_override` requires verified manager/admin session and cannot be passed by unauthenticated clients.
2. Fix `createPaymentIntent()` in `server/payments/intents.ts` to compute `booking_deposit` / `booking_full` amounts dynamically from authoritative `bookings.total_price_lkr`, settled prior balance, and owner deposit policy rather than a hardcoded `1500` LKR.
3. Fix `server/payments/payhere.ts` localized return/cancel URLs (`/${locale}/payment/return`, `/${locale}/payment/cancel`) and ensure sandbox vs live mode gating works cleanly.
4. Ensure `app/api/payments/payhere/notify/route.ts` explicitly loads and registers activation handlers for `membership_purchase`, `booking_deposit`, and `booking_full`, transitioning `pending` bookings to `confirmed` upon verified PayHere settlement (and never confirming on failed/cancelled callbacks).
5. Integrate optional PayHere online checkout into `GuestBookingFlow` (and outstanding balance payment on Booking Lookup) when enabled by owner settings, plus slot hold expiration cleanup for abandoned `pending` bookings.
6. Add comprehensive PayHere sandbox webhook, tampering, duplicate callback, and slot release tests.
