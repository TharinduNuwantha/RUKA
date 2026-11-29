# TASK 20 — Offline Payments, Deposits, POS and Refund Records

**Stage:** Stage 4 — Finance  
**Status:** NOT STARTED  
**Dependencies:** Tasks 13, 16–19  
**Task file:** `tasks/task20.md`

## Objective

Support in-salon payments and accurate outstanding balances for bookings and memberships.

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

1. Implement payment records for cash, in-person card/POS, LANKAQR, verified bank transfer, PayHere and other owner-approved methods.
2. Allow configured deposits for selected services and track amount paid, remaining balance and due state.
3. Create receptionist/manager POS flow to record payment amount, method, timestamp, staff actor and reference.
4. For LANKAQR/bank transfer, require staff confirmation of settlement; screenshot upload is evidence for review, not automatic proof.
5. Implement refund request/processed/rejected records and reason/actor; do not issue actual gateway refunds unless a verified approved API flow is configured.
6. Add receipt/reference view or printable receipt with salon identity and payment breakdown.
7. Ensure cash and payment totals are auditable and distinguish payment date from booking/service date.

## Out of scope / guardrails

- Do not rewrite unrelated modules or replace the project architecture without a documented reason.
- Do not overwrite user changes, production data or existing configuration blindly.
- Do not hardcode secrets, business contact details, unapproved prices or invented content.
- Follow the applicable component-level prompt(s) found in `devPrompt/`; resolve conflicts against approved project docs and record a decision instead of silently ignoring either source.
- Keep business rules on the server/database. Client-side validation is for usability, not security.
- Keep all human imagery/characters authentically Sri Lankan and properly licensed/commissioned.
- Do not make the core booking/member/payment path depend on 3D or animation.

## Acceptance criteria

- [ ] A booking can show partial payment and remaining balance correctly.
- [ ] Only authorized roles can record, verify or refund payments.
- [ ] Duplicate offline records can be detected and corrected through audit entries.
- [ ] No payment can exceed amount due without an explicit approved overpayment rule.
- [ ] Daily payment report totals reconcile to payment records.

## Verification

- [ ] Test full/partial payments, wrong amount, duplicate payment, deposit balance, role restrictions, refund state and date-based reporting.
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

Do not store card details or claim a refund was processed just because an admin clicked a button.
