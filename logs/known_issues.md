# Known Issues and Blockers — RUKA BARBER

## Active Launch Blockers (Critical / High)
*None — all security, concurrency, financial reconciliation, and privacy controls pass automated QA and verification.*

## Non-Blocking Observations & Caveats (Post-Task 27 QA)
| ID | Description | Severity | Owner | Status / Mitigation |
| :--- | :--- | :--- | :--- | :--- |
| **KI-001** | Next.js 16 logs a deprecation warning for `middleware.ts` recommending the newer `proxy` file convention. | Low | Engineering | Fully supported in Next.js 16.4.6; schedule migration during post-launch maintenance window. |
| **KI-002** | Pre-existing `no-explicit-any` lint items in POS API routes (`app/api/admin/pos/*`) and `set-state-in-effect` in `app/[locale]/payment/return/page.tsx`. | Low | Engineering | Does not impact production compilation (`next build` succeeds cleanly) or runtime behavior; refactor in maintenance sprint. |
| **KI-003** | Baseline service prices, membership plans, and barber profiles are seeded as safe placeholders/drafts. | Business Gate | Salon Owner | Must be verified/published via Admin Console (`/admin`) before accepting live customer bookings (Task 29). |
| **KI-004** | PayHere integration is locked to Sandbox mode (`PAYHERE_SANDBOX=true`) by default. | Business Gate | Salon Owner | Live merchant credentials and domain whitelisting require explicit owner sign-off (Task 28/29). |
