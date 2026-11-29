# TASK 17 — PayHere Callback Verification, Idempotency and Reconciliation

**Stage:** Stage 4 — Payments  
**Status:** NOT STARTED  
**Dependencies:** Task 16  
**Task file:** `tasks/task17.md`

## Objective

Safely process PayHere server notifications and make verified payment outcomes authoritative.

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

1. Implement public callback Route Handler accepting the documented `application/x-www-form-urlencoded` payload.
2. Verify `md5sig` using current official PayHere algorithm and server-side merchant secret. Validate merchant ID, local order ID, expected amount, currency and permitted status.
3. Persist callback event and signature outcome with safe redacted metadata. Do not log secrets or unnecessary personal/card metadata.
4. Implement idempotency using provider event/payment ID and local payment intent. Handle repeated, delayed and out-of-order callbacks.
5. Only verified successful payment can activate a paid product or settle a payment intent. Handle pending, cancelled, failed and chargeback status paths.
6. Make the browser return page read the database status; PayHere documentation says payment status is not sent to return URL.
7. Add reconciliation/admin view for unresolved or mismatched payment intents and a safe manual review path.

## Out of scope / guardrails

- Do not rewrite unrelated modules or replace the project architecture without a documented reason.
- Do not overwrite user changes, production data or existing configuration blindly.
- Do not hardcode secrets, business contact details, unapproved prices or invented content.
- Follow the applicable component-level prompt(s) found in `devPrompt/`; resolve conflicts against approved project docs and record a decision instead of silently ignoring either source.
- Keep business rules on the server/database. Client-side validation is for usability, not security.
- Keep all human imagery/characters authentically Sri Lankan and properly licensed/commissioned.
- Do not make the core booking/member/payment path depend on 3D or animation.

## Acceptance criteria

- [ ] Invalid signature, merchant, order, amount or currency never activates a membership/booking.
- [ ] Duplicate callbacks do not duplicate payment, membership or credit grants.
- [ ] Browser return redirect cannot forge success.
- [ ] Callback failures are observable and safely retryable.
- [ ] Payment state transitions are recorded and auditable.

## Verification

- [ ] Test valid and invalid signatures; amount/currency tampering; duplicate/reordered events; missing return; pending/failure/chargeback; run sandbox callback through publicly reachable staging URL.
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

This is a financial security boundary. Do not bypass checks to make a demo pass.
