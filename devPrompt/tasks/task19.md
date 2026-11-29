# TASK 19 — Membership Credit Ledger and Member Booking Redemption

**Stage:** Stage 4 — Membership  
**Status:** NOT STARTED  
**Dependencies:** Tasks 11, 15 and 18  
**Task file:** `tasks/task19.md`

## Objective

Implement atomic credit reservation, redemption, release and member booking rules without double-spend risk.

## Read before implementation

- `master_task.md`
- `docs/00_project_brief.md`
- `docs/01_requirements.md`
- `docs/02_architecture.md`
- `docs/03_database_design.md` (for data-related work)
- `docs/04_design_system.md` (for UI-related work)
- `docs/05_security_privacy.md` (for data, access, photos or payments)
- `docs/06_integrations.md` (for external integrations)
- `docs/07_testing_release.md`
- `docs/08_development_workflow.md`
- Relevant entries from `docs/devprompt_inventory.md` produced in Task 1 and the original prompt files under `devPrompt/`.

## Scope and implementation steps

1. Implement append-only membership credit ledger with grant, reserve, redeem, release, expire and adjustment entries.
2. Create a server function/transaction that checks active cycle, eligible service, remaining balance and booking policy before reserving credits.
3. Link each reservation to the exact booking item and entitlement; preserve the monetary price/discount snapshot.
4. On service completion, redeem each reservation exactly once. On cancellation, release only when policy allows. Expiry and manual adjustments require clear reason/actor.
5. Implement member booking UI that shows only applicable entitlements and additional amount due.
6. Support booking with a mixture of included credits and paid extra services; calculate all amounts server-side.
7. Use idempotency keys/unique references and database checks to block negative balances and duplicate ledger operations.

## Out of scope / guardrails

- Do not rewrite unrelated modules or replace the project architecture without a documented reason.
- Do not overwrite user changes, production data or existing configuration blindly.
- Do not hardcode secrets, business contact details, unapproved prices or invented content.
- Follow the applicable component-level prompt(s) found in `devPrompt/`; resolve conflicts against approved project docs and record a decision instead of silently ignoring either source.
- Keep business rules on the server/database. Client-side validation is for usability, not security.
- Keep all human imagery/characters authentically Sri Lankan and properly licensed/commissioned.
- Do not make the core booking/member/payment path depend on 3D or animation.

## Acceptance criteria

- [ ] A member cannot spend more credits than granted.
- [ ] Two concurrent bookings cannot reserve the same final credit twice.
- [ ] Credits are reserved, not finally redeemed, until service completion.
- [ ] Eligible cancellation restores the reservation once; ineligible cancellation follows approved policy.
- [ ] Plan/entitlement edits do not rewrite prior cycle balances.

## Verification

- [ ] Test parallel final-credit reservation; booking completion; cancellation restore; expired cycle; ineligible service; duplicate events; mixed paid/credit booking.
- [ ] Run `lint`, `typecheck`, relevant automated tests and production build (use the actual repository script names).
- [ ] Inspect browser console/server logs for errors introduced by this task.
- [ ] Inspect `git diff` and confirm only intended files changed.
- [ ] Update this task's status and progress records only after all required checks pass.

## Expected files / areas

The exact files depend on the existing repository. Inspect and reuse the established structure. Typical areas include:
- `app/` route segments and Route Handlers
- `components/` shared/public/admin UI
- `features/` feature modules
- `server/` domain services and provider adapters
- `supabase/migrations/` SQL migrations and seed fixtures
- `tests/` unit, integration and E2E tests
- `docs/` updated technical decisions and operating notes

Do not create a parallel duplicate module if an equivalent one already exists.

## Completion and Git requirement

A task is complete only when its acceptance criteria pass, tests are executed and results recorded, relevant docs are updated, and the changes are committed. Stage only the files belonging to this task; never blindly use `git add .`. Use a clear Conventional Commit message, push the verified commit to the agreed development branch immediately, and report the commit hash and push result. If push fails, retain the local commit and report the exact reason. Never force-push.

## Task-specific note

Never implement membership entitlement as a mutable integer counter without an immutable ledger.
