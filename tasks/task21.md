# TASK 21 — Walk-In QR Queue and Reception Workflow

**Stage:** Stage 5 — Customer Experience  
**Status:** NOT STARTED  
**Dependencies:** Tasks 8, 11 and 13  
**Task file:** `tasks/task21.md`

## Objective

Provide an optional walk-in queue that coordinates with appointments and is controlled by salon staff.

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

1. Create queue configuration (enabled state, max queue, service/staff eligibility and operating window).
2. Generate a non-guessable QR/link entry point with rate limiting and anti-abuse controls.
3. Allow customer to select service, enter name/mobile, preferred barber or any eligible barber and join when queue capacity permits.
4. Generate queue token/position and clearly label estimated wait as an estimate, not a guarantee.
5. Build receptionist/staff actions: check in, call next, serving, completed, cancelled, no-show and reassign with audit events.
6. Coordinate available barber capacity with booked appointments so queue operations cannot consume protected appointment slots.
7. Display only minimal queue/customer data publicly; do not expose other customers’ phone numbers.

## Out of scope / guardrails

- Do not rewrite unrelated modules or replace the project architecture without a documented reason.
- Do not overwrite user changes, production data or existing configuration blindly.
- Do not hardcode secrets, business contact details, unapproved prices or invented content.
- Follow the applicable component-level prompt(s) found in `devPrompt/`; resolve conflicts against approved project docs and record a decision instead of silently ignoring either source.
- Keep business rules on the server/database. Client-side validation is for usability, not security.
- Keep all human imagery/characters authentically Sri Lankan and properly licensed/commissioned.
- Do not make the core booking/member/payment path depend on 3D or animation.

## Acceptance criteria

- [ ] Queue can be disabled or paused by staff.
- [ ] Queue capacity and eligibility are enforced server-side.
- [ ] Appointments retain priority according to owner-approved policy.
- [ ] Public queue status reveals no private customer data.
- [ ] All staff actions are timestamped and auditable.

## Verification

- [ ] Test full queue, duplicate joins, QR abuse, appointments arriving during queue, barber unavailable, cancellation and time estimate fallback.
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

If reliable wait estimates cannot be calculated, show queue position and “estimate unavailable” rather than a fabricated minute count.
