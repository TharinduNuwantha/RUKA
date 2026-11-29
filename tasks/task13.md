# TASK 13 — Admin Booking Calendar, Walk-in Creation and Booking Operations

**Stage:** Stage 3 — Booking  
**Status:** NOT STARTED  
**Dependencies:** Tasks 9–11  
**Task file:** `tasks/task13.md`

## Objective

Give staff a reliable operating view for appointments, walk-ins and booking lifecycle management.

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

1. Build day/week calendar and list views with staff filters, service/customer search and clear timezone.
2. Allow authorized staff to create bookings and walk-ins using the same availability/domain rules as public booking.
3. Implement check-in, in-progress, completed, cancelled, rescheduled and no-show transitions with role checks and reason capture.
4. Show customer contact information only to roles that need it. Keep notes separated into customer-visible and internal categories.
5. Support staff reassignment only after checking new staff skill/availability and recording the change.
6. Show a clear conflict state if a manager changes schedule while bookings exist; do not silently delete or move appointments.

## Out of scope / guardrails

- Do not rewrite unrelated modules or replace the project architecture without a documented reason.
- Do not overwrite user changes, production data or existing configuration blindly.
- Do not hardcode secrets, business contact details, unapproved prices or invented content.
- Follow the applicable component-level prompt(s) found in `devPrompt/`; resolve conflicts against approved project docs and record a decision instead of silently ignoring either source.
- Keep business rules on the server/database. Client-side validation is for usability, not security.
- Keep all human imagery/characters authentically Sri Lankan and properly licensed/commissioned.
- Do not make the core booking/member/payment path depend on 3D or animation.

## Acceptance criteria

- [ ] Staff can see their permitted schedule and managers can filter by staff/date.
- [ ] Walk-in and admin-created appointments use the same conflict prevention rules.
- [ ] Every transition records actor, timestamp and relevant reason.
- [ ] Unauthorized users cannot see financial/private customer details.
- [ ] Schedule changes surface affected bookings for explicit handling.

## Verification

- [ ] Test role matrix, state transitions, reschedule/assignment conflict, walk-in creation and calendar timezone display.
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

Avoid relying on drag-and-drop as the only way to change bookings; provide an accessible action-based alternative.
