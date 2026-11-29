# TASK 16 — PayHere One-Time Checkout Adapter and Payment Intents

**Stage:** Stage 4 — Payments  
**Status:** NOT STARTED  
**Dependencies:** Tasks 2–3 and 9  
**Task file:** `tasks/task16.md`

## Objective

Implement a safe provider-neutral payment intent model and PayHere one-time checkout initiation in sandbox-first mode.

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

1. Create payment intent/order schemas with purpose, expected amount/currency, provider, local status, expiry and unique order reference.
2. Build a payment interface/adapter; isolate PayHere-specific request encoding and hash construction.
3. Create server endpoint/action that calculates amount from trusted database records and creates the local payment intent before redirect.
4. Use sandbox by default in development; live mode requires explicit environment configuration and owner approval.
5. Keep merchant secret server-only. Validate domain/URL allowlists and required customer fields.
6. Add customer pending/cancelled/failed payment pages that show state read from the server, never from query params alone.
7. Document PayHere plan/limit/fee validation and merchant-domain approval checklist.

## Out of scope / guardrails

- Do not rewrite unrelated modules or replace the project architecture without a documented reason.
- Do not overwrite user changes, production data or existing configuration blindly.
- Do not hardcode secrets, business contact details, unapproved prices or invented content.
- Follow the applicable component-level prompt(s) found in `devPrompt/`; resolve conflicts against approved project docs and record a decision instead of silently ignoring either source.
- Keep business rules on the server/database. Client-side validation is for usability, not security.
- Keep all human imagery/characters authentically Sri Lankan and properly licensed/commissioned.
- Do not make the core booking/member/payment path depend on 3D or animation.

## Acceptance criteria

- [ ] Server creates amount and order from trusted records, not browser-submitted arbitrary amount.
- [ ] PayHere request hash/payload matches current official docs and is covered by tests.
- [ ] No merchant secret is exposed in browser code/logs.
- [ ] Redirect/cancel/return flow does not independently mark payment successful.
- [ ] Sandbox configuration is clear and repeatable.

## Verification

- [ ] Unit test hash generation with official test vectors/examples where available; test tampered amount/order, invalid currency and disabled/live configuration guard.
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

The online payment integration is not launch-ready until Task 17 callback verification and public sandbox testing are completed.
