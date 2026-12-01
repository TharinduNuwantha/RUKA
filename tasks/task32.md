# TASK 32 — Booking Availability Slot-Step, Buffer, Timezone & Concurrency Fixes

**Stage:** Stage 9 — Functional Remediation  
**Status:** NOT STARTED  
**Dependencies:** Task 31  
**Task file:** `tasks/task32.md`

## Objective

Fix overlapping candidate slots for the same barber, closing-time buffer boundary bugs, UTC vs Colombo date handling in the booking flow, and silent baseline fallbacks when real database data is empty.

## Scope and implementation steps

1. Fix `server/booking/availability.ts`:
   - Prevent returning overlapping slots (`9:00–9:50`, `9:30–10:20`, `10:00–10:50`) for the same barber by advancing candidate slots non-overlappingly (`slotEndMin + bufferMinutes`) or configurable slot rules, while ensuring `Any Master Barber` picks the earliest valid slot across qualified active barbers.
   - Fix closing-time check to require `slotEndMin + bufferMinutes <= windowEndMin` (`||` instead of `&&`).
   - Account for `buffer_minutes` of existing bookings in `bookingRanges`.
   - Separate configured DB mode from test offline mode so empty `staff_breaks`/`staff_services` in Supabase are respected rather than silently overwritten by baseline fixtures.
2. Fix `server/booking/service.ts`:
   - Validate Sri Lankan phone numbers strictly with `normalizePhoneNumber()` instead of `formatPhone()`.
   - Prevent duplicate service IDs in `serviceIds`.
   - Handle DB-level `23P01` exclusion conflicts cleanly and propagate non-conflict DB errors.
3. Fix `components/booking/guest-booking-flow.tsx`:
   - Replace UTC `.toISOString().slice(0, 10)` date calculations with `getColomboTodayDateString` / `Asia/Colombo` date math.
   - Ensure sticky bottom selection bar has generous bottom padding so it never covers service cards or buttons on mobile/desktop.
4. Add comprehensive availability and concurrency regression tests.
