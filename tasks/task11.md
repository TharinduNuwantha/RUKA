# TASK 11 — Availability Engine and Transactional Booking Core

**Stage:** Stage 3 — Booking  
**Status:** NOT STARTED  
**Dependencies:** Tasks 3, 7, 8 and 9  
**Task file:** `tasks/task11.md`

## Objective

Build the server/database domain layer that determines valid appointment slots and prevents overlapping appointments under concurrent load.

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

1. Define booking and booking-item migrations, status model, unique human-readable booking reference, event history and immutable snapshots.
2. Generate candidate slots from salon hours, staff schedules, staff skills, breaks, closures, service duration, buffers and existing active bookings.
3. Use `Asia/Colombo` for display and clear timezone handling. Persist instants in timestamptz; never store ambiguous local datetime strings as authoritative time.
4. Implement final booking creation in a server transaction with fresh schedule/availability validation.
5. Add a database-level overlap guard per staff for time-reserving states using a suitable PostgreSQL range/exclusion constraint or an equally strong transaction-safe alternative. Validate extension availability and migration compatibility.
6. Return a controlled conflict response and refreshable alternatives when a slot is taken.
7. Define booking state transitions and cancellation/reschedule policy hooks; reject illegal transitions.

## Out of scope / guardrails

- Do not rewrite unrelated modules or replace the project architecture without a documented reason.
- Do not overwrite user changes, production data or existing configuration blindly.
- Do not hardcode secrets, business contact details, unapproved prices or invented content.
- Follow the applicable component-level prompt(s) found in `devPrompt/`; resolve conflicts against approved project docs and record a decision instead of silently ignoring either source.
- Keep business rules on the server/database. Client-side validation is for usability, not security.
- Keep all human imagery/characters authentically Sri Lankan and properly licensed/commissioned.
- Do not make the core booking/member/payment path depend on 3D or animation.

## Acceptance criteria

- [ ] Concurrent requests for the same barber/time cannot both succeed.
- [ ] All availability rules are enforced on the server.
- [ ] Booking/item snapshots preserve selected service names, duration and price.
- [ ] No booking can be created for inactive staff/service, break, closure or out-of-shift period.
- [ ] State transitions are validated and recorded.

## Verification

- [ ] Unit tests for slot generation; integration tests for overlap constraints, schedule edge cases, time zone handling and two concurrent booking requests.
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

This is a critical task. Do not replace database integrity with a disabled frontend button or a pre-submit availability check.
