# TASK 10 — Admin Shell, Navigation and Permission-Aware Dashboard Layout

**Stage:** Stage 2 — Operations  
**Status:** NOT STARTED  
**Dependencies:** Tasks 4, 5 and 9  
**Task file:** `tasks/task10.md`

## Objective

Create the reusable admin/staff application shell for daily salon operations.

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

1. Implement protected admin layout, sidebar/top navigation, responsive mobile drawer and page title/action patterns.
2. Define module navigation for Dashboard, Bookings, Calendar, Queue, Services, Staff, Memberships, Customers, Payments/POS, Gallery/Content, Reports and Settings. Hide links by permission but always enforce access server-side.
3. Build dashboard summary cards and placeholders backed only by available verified data; do not invent sample revenue or booking counts in production.
4. Implement reusable data table, filter bar, pagination, status badge, date range and confirmation patterns.
5. Provide clear empty/loading/error states and usable keyboard behavior.

## Out of scope / guardrails

- Do not rewrite unrelated modules or replace the project architecture without a documented reason.
- Do not overwrite user changes, production data or existing configuration blindly.
- Do not hardcode secrets, business contact details, unapproved prices or invented content.
- Follow the applicable component-level prompt(s) found in `devPrompt/`; resolve conflicts against approved project docs and record a decision instead of silently ignoring either source.
- Keep business rules on the server/database. Client-side validation is for usability, not security.
- Keep all human imagery/characters authentically Sri Lankan and properly licensed/commissioned.
- Do not make the core booking/member/payment path depend on 3D or animation.

## Acceptance criteria

- [ ] Each role sees only authorized navigation entries.
- [ ] Direct URL access is still protected by server authorization.
- [ ] Admin layout works on desktop and phone.
- [ ] No fabricated operational metrics appear.
- [ ] Reusable table/filter patterns are consistent.

## Verification

- [ ] Test owner, manager, receptionist and barber navigation; test narrow viewport, keyboard and direct URL access.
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

Keep the admin interface fast and readable; do not use the marketing page’s heavy animation style.
