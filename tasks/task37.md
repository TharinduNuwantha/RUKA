# TASK 37 — Secure Member Authentication, Plan Publishing & Credit Ledger Wiring

**Stage:** Stage 9 — Functional Remediation  
**Status:** NOT STARTED  
**Dependencies:** Tasks 32, 36  
**Task file:** `tasks/task37.md`

## Objective

Resolve the membership showcase vs member portal mismatch, secure member lookup/portal access with OTP/token verification and rate limiting, fix DB adjustment constraints, and connect member credit booking/redemption end to end.

## Scope and implementation steps

1. Resolve `app/[locale]/memberships/page.tsx` draft/published UX mismatch cleanly (display clear owner-configurable published plans or explicit member-portal status without contradictory messaging).
2. Secure `GET /api/memberships/portal` & `POST /api/booking/member-calculate`:
   - Require OTP / short-lived HMAC challenge or authenticated customer session before returning member profile, membership number, credit ledger, or membership existence (prevent phone enumeration).
   - Add per-IP/phone rate limiting.
3. Wire `reserveCreditsForBooking()` into `createBookingTransaction()` when `channel === "online_member"` / member credit redemption is requested, ensuring atomic credit reservation, service-completion redemption, cancellation release, and expiry handling.
4. Fix `adjustMemberCredits()` in `server/membership/ledger.ts` so positive/negative adjustments comply cleanly with PostgreSQL `membership_credit_ledger` schema constraints (`migration 010` if `quantity_delta` or signed check is added).
5. Add automated tests for OTP/token member portal protection, concurrent credit redemption, reservation/release/expiry, and invalid-entitlement rejection.
