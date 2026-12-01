# TASK 35 — Real Supabase POS Persistence, Balance Calculation & LANKAQR Verification Flow

**Stage:** Stage 9 — Functional Remediation  
**Status:** NOT STARTED  
**Dependencies:** Tasks 31, 34  
**Task file:** `tasks/task35.md`

## Objective

Replace in-memory POS/refund storage with persistent Supabase tables, integrate settled PayHere payments into booking balances, and implement a compliant LANKAQR awaiting-verification -> staff-verified workflow.

## Scope and implementation steps

1. Refactor `server/payments/pos.ts` to read/write `pos_receipts`, `pos_payment_entries`, and `refund_records` in Supabase PostgreSQL (keeping in-memory fallback strictly for unconfigured test environments).
2. Update `getBookingPaymentBalance()` to aggregate verified `pos_payment_entries` AND settled `payments` from `payment_intents` linked to the booking.
3. Enforce LANKAQR & bank transfer verification policy:
   - Support owner-configured merchant LANKAQR asset display in POS without generating fake LANKAQR codes.
   - Default `lanka_qr` / `bank_transfer` remote slips to `pending_verification` until staff explicitly records/verifies the bank/acquirer transaction reference; reject duplicate transaction references against DB records.
   - Surface pending-verification entries in `components/admin/pos-checkout.tsx` / `app/[locale]/admin/payments/page.tsx` with one-click Verify / Reject actions.
4. Add integration tests for POS DB persistence, LANKAQR unverified-vs-verified states, duplicate references, and partial balance calculations.
