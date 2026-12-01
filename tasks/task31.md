# TASK 31 — Database UUID Integrity, RLS Hardening & Real DB Persistence Layer

**Stage:** Stage 9 — Functional Remediation  
**Status:** NOT STARTED  
**Dependencies:** Task 30  
**Task file:** `tasks/task31.md`

## Objective

Eliminate silent mock fallbacks and PostgreSQL UUID insertion failures across server services, tighten RLS policies, fix database constraint mismatches, and connect operational metrics/reports to real database records.

## Scope and implementation steps

1. Replace all prefixed string IDs (`ev_...`, `pay_...`, `mem_...`, `cyc_...`, `led_...`, `cust_...`, `rec_...`, `entry_...`, `qent_...`, `sty_...`, `cms_...`) with `crypto.randomUUID()` when creating database records.
2. Add a migration fixing `membership_credit_ledger` `adjustment` quantity sign handling (`quantity_delta` or signed adjustment handling matching `CHECK` constraints) and adding missing manager RLS write policies on `gallery_items`, `promotions`, `customer_reviews`, plus scoping `staff_breaks` updates appropriately.
3. Prevent `createBookingTransaction` and payment persistence helpers from swallowing unexpected PostgreSQL errors into silent in-memory fake-success responses when Supabase is configured.
4. Connect `server/reports/service.ts` and `app/[locale]/admin/page.tsx` KPI cards & quick action links to live Supabase queries when configured.
5. Add unit/integration tests covering DB error propagation, UUID format compliance, and report aggregation.
