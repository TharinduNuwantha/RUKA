# TASK 18 — Membership Purchase, Activation and Member Portal

**Stage:** Stage 4 — Membership  
**Status:** NOT STARTED  
**Dependencies:** Tasks 15–17  
**Task file:** `tasks/task18.md`

## Objective

Let customers purchase and view a 30-day membership with activation only after verified payment or authorized offline verification.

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

1. Build bilingual membership listing and detail pages from approved plan versions, showing exact included credits, exclusions, price, cycle and terms.
2. Implement purchase flow for PayHere one-time payment or pay-at-salon/manual payment option.
3. Support guest purchase identity capture and safe linkage to an existing customer record; prevent accidental duplicate customer identities where possible.
4. Activate membership only after verified Task 17 success or admin-verified offline payment with actor/reference.
5. Create membership cycle start/end, status and entitlement grant ledger entries transactionally.
6. Build member dashboard/digital membership card with membership number, current cycle, expiry, benefits, remaining/reserved credits, purchase and renewal history.
7. Manual renewal starts a new eligible cycle; do not silently auto-renew or charge a saved card.

## Out of scope / guardrails

- Do not rewrite unrelated modules or replace the project architecture without a documented reason.
- Do not overwrite user changes, production data or existing configuration blindly.
- Do not hardcode secrets, business contact details, unapproved prices or invented content.
- Follow the applicable component-level prompt(s) found in `devPrompt/`; resolve conflicts against approved project docs and record a decision instead of silently ignoring either source.
- Keep business rules on the server/database. Client-side validation is for usability, not security.
- Keep all human imagery/characters authentically Sri Lankan and properly licensed/commissioned.
- Do not make the core booking/member/payment path depend on 3D or animation.

## Acceptance criteria

- [ ] Unpaid/pending membership is not shown as active and cannot redeem credits.
- [ ] Verified online/offline payment activates exactly one membership cycle.
- [ ] Member can see accurate benefits and expiry in local time.
- [ ] Manual renewal is explicit and creates a traceable payment/cycle.
- [ ] Member lookup is securely authenticated/verified.

## Verification

- [ ] Test verified success, failed/cancelled payment, offline pending/verified, duplicate callback, duplicate submit, expiry, manual renewal and unauthorized membership access.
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

Owner must approve displayed price, terms, renewal and refund policy before enabling public purchase.
