# TASK 02 — Application Foundation and Developer Tooling

**Stage:** Stage 1 — Foundation  
**Status:** NOT STARTED  
**Dependencies:** Task 1  
**Task file:** `tasks/task2.md`

## Objective

Create or carefully adapt the base Next.js App Router + TypeScript application and establish repeatable local development and quality checks.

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

1. Use the existing repository if it already contains an application. Avoid replacement scaffolds or destructive resets.
2. Choose the currently supported stable Next.js 16.x release (or document a justified existing supported version), with the React version supported by that framework release. Pin dependencies in the lockfile.
3. Configure TypeScript strictness, ESLint, formatter, import aliases, Tailwind/CSS pipeline, scripts for dev/build/lint/typecheck/test and a minimal health route.
4. Add `.env.example` with names and safe placeholders only. Add or verify `.gitignore` for secrets, build output, local database files and generated private data.
5. Add a concise root `AGENTS.md` or equivalent contributor guide describing commands, folder boundaries, server/client rules and the requirement to read `master_task.md`.
6. Record selected versions, package manager, runtime and any compatibility caveats in `docs/decisions.md`.

## Out of scope / guardrails

- Do not rewrite unrelated modules or replace the project architecture without a documented reason.
- Do not overwrite user changes, production data or existing configuration blindly.
- Do not hardcode secrets, business contact details, unapproved prices or invented content.
- Follow the applicable component-level prompt(s) found in `devPrompt/`; resolve conflicts against approved project docs and record a decision instead of silently ignoring either source.
- Keep business rules on the server/database. Client-side validation is for usability, not security.
- Keep all human imagery/characters authentically Sri Lankan and properly licensed/commissioned.
- Do not make the core booking/member/payment path depend on 3D or animation.

## Acceptance criteria

- [ ] A fresh clone can install dependencies using the committed lockfile.
- [ ] Development server and production build run successfully.
- [ ] Lint and typecheck commands exist and pass.
- [ ] No secrets are present in tracked files.
- [ ] The foundation respects existing source conventions and does not delete working features.

## Verification

- [ ] Clean install from lockfile if practical; run lint, typecheck and production build. Verify `.env` is ignored and `.env.example` contains no real credentials.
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

Do not add all planned dependencies up front. Install packages only when the task that needs them begins.
