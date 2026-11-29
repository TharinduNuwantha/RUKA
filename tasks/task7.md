# TASK 07 — Service Catalogue and Admin Service Management

**Stage:** Stage 2 — Operations  
**Status:** NOT STARTED  
**Dependencies:** Tasks 3, 5 and 10  
**Task file:** `tasks/task7.md`

## Objective

Deliver the configurable service catalogue and owner/admin workflow for categories, descriptions, prices and service durations.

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

1. Implement categories: Haircuts; Beard & Shaving; Head Massage; Hair Wash; Facial & Skincare; Hair Coloring; Hair Treatments; Kids Haircuts.
2. Implement service fields for bilingual name/description, category, price, currency, duration, buffer, quote-required flag, active status, display order and optional image.
3. Build public catalogue and detail views with explicit price, duration and “from / consultation required” handling.
4. Build authorized admin list/create/edit/deactivate/reorder flows with validation and audit events.
5. Keep historical booking/item snapshots immutable when catalogue price/name/duration changes.
6. Treat all prices from the project brief as unapproved suggestions. Add a seed/demo flag and require owner confirmation before production publication.

## Out of scope / guardrails

- Do not rewrite unrelated modules or replace the project architecture without a documented reason.
- Do not overwrite user changes, production data or existing configuration blindly.
- Do not hardcode secrets, business contact details, unapproved prices or invented content.
- Follow the applicable component-level prompt(s) found in `devPrompt/`; resolve conflicts against approved project docs and record a decision instead of silently ignoring either source.
- Keep business rules on the server/database. Client-side validation is for usability, not security.
- Keep all human imagery/characters authentically Sri Lankan and properly licensed/commissioned.
- Do not make the core booking/member/payment path depend on 3D or animation.

## Acceptance criteria

- [ ] Admin can create, update, deactivate and reorder categories/services.
- [ ] Public pages show active services only and correctly localized content.
- [ ] Quote-required services never promise a fixed final price.
- [ ] Price and duration edits do not mutate historical booking snapshots.
- [ ] Unauthorized roles cannot change service prices or publication state.

## Verification

- [ ] Test CRUD and RLS/authorization; test invalid negative price/duration; verify public display in both locales; test price snapshot behavior.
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

Do not hardcode the catalogue in frontend arrays once database-backed catalogue is available.
