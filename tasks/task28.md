# TASK 28 — Staging, Production Deployment and Operations Runbook

**Stage:** Stage 7 — Release  
**Status:** NOT STARTED  
**Dependencies:** Tasks 2–3, 16–17 and 27  
**Task file:** `tasks/task28.md`

## Objective

Prepare repeatable staging/production deployments, monitoring, backups and safe operational procedures.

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

1. Select/confirm a Next.js-compatible host and verify runtime support for Route Handlers, callbacks, scheduled work and environment variables. Obtain owner approval before production account, billing or DNS changes.
2. Create separate environment configuration for local, staging and production. Never reuse test secrets in production.
3. Configure CI checks and deployment preview policy; avoid deploying unfinished commits to the live branch.
4. Apply migrations in documented order with backup/rollback strategy. Do not run destructive migrations on production without approval and tested recovery.
5. Configure health check, error reporting/logging, uptime checks and payment callback failure alerts without logging secrets/personal details.
6. Configure Supabase backup policy and perform a restore rehearsal in a non-production environment.
7. Document domain/HTTPS, DNS, caching, image handling, storage, secret rotation, maintenance mode and incident contacts.
8. Verify public PayHere callback URL with staging before enabling live mode.

## Out of scope / guardrails

- Do not rewrite unrelated modules or replace the project architecture without a documented reason.
- Do not overwrite user changes, production data or existing configuration blindly.
- Do not hardcode secrets, business contact details, unapproved prices or invented content.
- Follow the applicable component-level prompt(s) found in `devPrompt/`; resolve conflicts against approved project docs and record a decision instead of silently ignoring either source.
- Keep business rules on the server/database. Client-side validation is for usability, not security.
- Keep all human imagery/characters authentically Sri Lankan and properly licensed/commissioned.
- Do not make the core booking/member/payment path depend on 3D or animation.

## Acceptance criteria

- [ ] Staging deployment can be reproduced from Git and documented environment values.
- [ ] Production deployment requires owner approval and passes the agreed release gate.
- [ ] Secrets are configured outside source control.
- [ ] Backup restore has been rehearsed and documented.
- [ ] Monitoring and rollback/maintenance steps are actionable.

## Verification

- [ ] Deploy staging, run smoke/E2E tests, test callback endpoint, verify backups/restore and confirm production URLs are not accidentally indexed from staging.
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

Do not change DNS, purchase paid services or switch PayHere to live mode without explicit owner authorization.
