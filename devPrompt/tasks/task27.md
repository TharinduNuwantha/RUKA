# TASK 27 — Integrated QA, Security, Accessibility and Performance Hardening

**Stage:** Stage 7 — Readiness  
**Status:** NOT STARTED  
**Dependencies:** Tasks 1–26  
**Task file:** `tasks/task27.md`

## Objective

Run system-wide verification and resolve launch-blocking defects across functional, security and experience requirements.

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

1. Complete automated unit, integration and E2E coverage for guest booking, member booking, staff workflow, queue, payments, credits and reports.
2. Run role/RLS security matrix and attempt direct API access to every sensitive entity.
3. Run concurrency testing for booking conflicts and membership credit reservation.
4. Run PayHere sandbox callback tests using public staging; validate duplicate, invalid, delayed and failure cases.
5. Run accessibility audit for keyboard, focus, labels, errors, contrast and reduced motion.
6. Run performance audit on key pages and mobile devices; optimize JS bundles, images, 3D, fonts and database queries.
7. Review privacy consent, private storage, log redaction, retention and staff least privilege.
8. Record remaining non-blocking issues with severity and owner.

## Out of scope / guardrails

- Do not rewrite unrelated modules or replace the project architecture without a documented reason.
- Do not overwrite user changes, production data or existing configuration blindly.
- Do not hardcode secrets, business contact details, unapproved prices or invented content.
- Follow the applicable component-level prompt(s) found in `devPrompt/`; resolve conflicts against approved project docs and record a decision instead of silently ignoring either source.
- Keep business rules on the server/database. Client-side validation is for usability, not security.
- Keep all human imagery/characters authentically Sri Lankan and properly licensed/commissioned.
- Do not make the core booking/member/payment path depend on 3D or animation.

## Acceptance criteria

- [ ] No open critical/high security issue remains.
- [ ] All critical acceptance scenarios pass.
- [ ] No double booking/double-credit redemption/double payment activation occurs in tested cases.
- [ ] Core site/booking flow works on mobile with reduced motion and WebGL off.
- [ ] Known issues are documented with severity and a deliberate go/no-go decision.

## Verification

- [ ] Run full CI suite, build, end-to-end browser tests, RLS tests, concurrency tests, dependency audit and manual device/accessibility review.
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

Do not hide failing tests or lower assertions just to get a green build. Escalate unresolved financial or privacy issues as launch blockers.
