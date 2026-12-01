# TASK 34 — Complete Admin Operations, Settings, Categories, Breaks & Calendar Filters

**Stage:** Stage 9 — Functional Remediation  
**Status:** NOT STARTED  
**Dependencies:** Tasks 31–33  
**Task file:** `tasks/task34.md`

## Objective

Close missing admin management features, fix authorization HTTP status handling, remove 404 admin routes, and add Week view, Service filter, and Reschedule controls to the Admin Calendar.

## Scope and implementation steps

1. Fix HTTP 401/403 status detection in all admin API routes (`services`, `staff`, `pos`, etc.) and isolate test-only header bypasses strictly behind explicit non-production/test guardrails.
2. Create `app/[locale]/admin/settings/page.tsx` and API routes (`/api/admin/settings`, `/api/admin/staff/breaks`, `/api/admin/catalog/categories`) so authorized admins/managers can configure:
   - Opening hours (`business_hours`) & holiday closures (`business_closures`)
   - Staff breaks (`staff_breaks`)
   - Service categories (`service_categories`)
   - Booking buffers, advance-booking limits, cancellation cutoff hours, and deposit policies.
3. Enhance `components/admin/booking-calendar.tsx`:
   - Add **Week view**, **Service filter**, and **Reschedule** modal/action.
4. Add unit/integration tests for admin authorization and settings/calendar operations.
