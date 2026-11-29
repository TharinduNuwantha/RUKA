# TASK 08 — Staff Profiles, Skills and Operating Schedules

**Stage:** Stage 2 — Operations  
**Status:** NOT STARTED  
**Dependencies:** Tasks 3, 9 and 10  
**Task file:** `tasks/task8.md`

## Objective

Implement barber/staff management and the calendar rules needed to calculate truthful availability.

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

1. Build staff records with public display name, role/title, optional bio/avatar, active status and bookable status. Do not invent staff details.
2. Manage staff-service skills so a barber is only offered for services they are qualified/assigned to perform.
3. Build weekly shift schedules, effective dates, staff breaks, exceptional days off, business hours and closures.
4. Provide admin calendar/list views for schedule editing and staff availability preview.
5. Validate overlapping shifts/breaks, invalid time ranges and inactive staff.
6. Keep private staff data and user account authorization separate from public barber biography.

## Out of scope / guardrails

- Do not rewrite unrelated modules or replace the project architecture without a documented reason.
- Do not overwrite user changes, production data or existing configuration blindly.
- Do not hardcode secrets, business contact details, unapproved prices or invented content.
- Follow the applicable component-level prompt(s) found in `devPrompt/`; resolve conflicts against approved project docs and record a decision instead of silently ignoring either source.
- Keep business rules on the server/database. Client-side validation is for usability, not security.
- Keep all human imagery/characters authentically Sri Lankan and properly licensed/commissioned.
- Do not make the core booking/member/payment path depend on 3D or animation.

## Acceptance criteria

- [ ] Authorized manager can maintain staff and schedules.
- [ ] Public team page displays only approved active public fields.
- [ ] Availability service can consume accurate schedule/skill/closure data.
- [ ] Overlapping or invalid schedule entries are rejected with clear feedback.
- [ ] Past schedule edits do not silently rewrite booking history.

## Verification

- [ ] Test schedule validation, date overrides, break handling, deactivated staff and permission denial.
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

Do not expose staff personal phone/email to the public API.
