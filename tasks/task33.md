# TASK 33 — Secure Guest Booking Lookup, Cancellation Auth & Rescheduling Flow

**Stage:** Stage 9 — Functional Remediation  
**Status:** NOT STARTED  
**Dependencies:** Task 32  
**Task file:** `tasks/task33.md`

## Objective

Secure unauthenticated booking cancellation and lookup endpoints, enforce customer ownership verification and rate limiting, and implement a policy-enforced customer reschedule workflow.

## Scope and implementation steps

1. Fix `POST /api/booking/cancel`:
   - Require either an authenticated staff/admin session OR valid customer ownership proof (`bookingReference` + normalized `phone` verification / signed lookup token) and NEVER trust client-supplied `actorType` or `isStaffOverride`.
2. Harden `POST /api/booking/lookup`:
   - Add per-IP/reference rate limiting and return a short-lived HMAC verification token for subsequent cancel/reschedule actions without leaking PII in URLs or QR codes.
3. Implement `rescheduleBooking()` in `server/booking/service.ts` and `POST /api/booking/reschedule` + UI controls in `BookingLookupManager`:
   - Enforce the configurable 2-hour cutoff policy, staff availability/overlap checks, and audit event logging (`booking_events`).
4. Add security and functional tests for unauthorized cancel attempts, rate limiting, and reschedule transitions.
