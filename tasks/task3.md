# TASK 03 — Supabase Connection and Core Database Foundation

**Stage:** Stage 1 — Foundation  
**Status:** NOT STARTED  
**Dependencies:** Tasks 1–2  
**Task file:** `tasks/task3.md`

## Objective

Connect the application to Supabase safely and create the first migration-backed foundation for users, customers, catalog, staff and operating schedules.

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

1. Set up separate local/development/staging/production environment conventions. Do not create or alter a live project without owner approval.
2. Create server-only and browser-safe Supabase client helpers using the current official Next.js SSR guidance. Isolate `@supabase/ssr` usage behind a small wrapper and pin its exact version because official docs currently label it beta.
3. Add migrations for profiles/user role foundation, customers, service categories, services, staff, staff-service mapping, weekly staff schedules, breaks, business hours and closures. Use the database design document as a baseline and adapt names/types to repository conventions.
4. Add seed data only for clearly labelled development/demo fixtures. Do not insert proposed prices as approved live prices.
5. Enable RLS on exposed tables and create deny-by-default baseline policies. Keep privileged operations in server-only code.
6. Add database type generation or a documented reproducible type workflow.

## Out of scope / guardrails

- Do not rewrite unrelated modules or replace the project architecture without a documented reason.
- Do not overwrite user changes, production data or existing configuration blindly.
- Do not hardcode secrets, business contact details, unapproved prices or invented content.
- Follow the applicable component-level prompt(s) found in `devPrompt/`; resolve conflicts against approved project docs and record a decision instead of silently ignoring either source.
- Keep business rules on the server/database. Client-side validation is for usability, not security.
- Keep all human imagery/characters authentically Sri Lankan and properly licensed/commissioned.
- Do not make the core booking/member/payment path depend on 3D or animation.

## Acceptance criteria

- [ ] Supabase connection works in local/test configuration without leaking secrets.
- [ ] Migrations can be applied from a clean database and are committed.
- [ ] Core entities have primary/foreign keys, basic checks and useful indexes.
- [ ] RLS is enabled for exposed tables and tested with anon/authenticated contexts.
- [ ] Production data/schema is untouched unless the owner explicitly authorized it.

## Verification

- [ ] Apply migrations to a local/test project; run schema/type generation; test anon and authenticated access; run lint/typecheck/build.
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

Do not use a dashboard-only schema change that cannot be reproduced from committed migrations.
