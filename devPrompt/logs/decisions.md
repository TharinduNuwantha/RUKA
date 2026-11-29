# Technical and Product Decision Log

| ID | Date | Decision | Status | Reason / evidence | Revisit condition |
|---|---|---|---|---|---|
| D-001 | 2026-11-29 | Use a supported Next.js App Router + TypeScript architecture unless the inspected repository justifies retaining another supported stack. | Proposed | SEO-friendly public site and unified server-side business logic. | Repository audit finds a sound existing architecture. |
| D-002 | 2026-11-29 | Use Supabase PostgreSQL/Auth/Storage with committed migrations and RLS. | Proposed | Relational booking, payment and membership ledger needs. | Existing infrastructure or project constraint requires change. |
| D-003 | 2026-11-29 | Use PayHere one-time checkout first; membership renewals are manual in the initial release. | Proposed | Avoid recurring billing complexity until account plan, consent and business economics are confirmed. | Owner approves a recurring-billing phase and verifies plan support. |
| D-004 | 2026-11-29 | Booking conflicts are enforced at database/transaction level. | Required | Prevent simultaneous conflicting reservations. | No change; this is an integrity requirement. |
| D-005 | 2026-11-29 | Membership benefits are accounted through an append-only credit ledger. | Required | Prevent double redemption and preserve auditability. | No change; this is an integrity requirement. |
| D-006 | 2026-11-29 | Customer style photos are private and consent-gated. | Required | Personal data minimization and customer trust. | No change; publication requires separate consent. |
