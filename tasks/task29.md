# TASK 29 — Owner Acceptance, Staff Training and Launch Handover

**Stage:** Stage 8 — Launch  
**Status:** NOT STARTED  
**Dependencies:** Tasks 1–28  
**Task file:** `tasks/task29.md`

## Objective

Complete business acceptance and leave the owner with clear operational documentation before public launch.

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

1. Run owner UAT for public content, service list, prices, durations, booking policies, membership benefits, payment methods, refund/cancellation rules and business hours.
2. Run staff scenarios: create walk-in, check-in, reassign barber, complete service, redeem membership credit, record cash/QR/card payment and handle cancellation/no-show.
3. Validate every staff account and permission; remove temporary/demo access.
4. Verify Sinhala translations and final content with a fluent reviewer.
5. Obtain explicit confirmation of real Sri Lankan visual assets and usage rights/consents.
6. Prepare quick guides for reception, barbers, managers and owner, including payment callback exceptions and manual reconciliation.
7. Prepare customer-facing privacy notice, terms, membership terms, cancellation policy and photo consent for owner/legal review.
8. Run launch checklist and record go/no-go decision, known issues, backup date and rollback contact.

## Out of scope / guardrails

- Do not rewrite unrelated modules or replace the project architecture without a documented reason.
- Do not overwrite user changes, production data or existing configuration blindly.
- Do not hardcode secrets, business contact details, unapproved prices or invented content.
- Follow the applicable component-level prompt(s) found in `devPrompt/`; resolve conflicts against approved project docs and record a decision instead of silently ignoring either source.
- Keep business rules on the server/database. Client-side validation is for usability, not security.
- Keep all human imagery/characters authentically Sri Lankan and properly licensed/commissioned.
- Do not make the core booking/member/payment path depend on 3D or animation.

## Acceptance criteria

- [ ] Owner signs off on business facts and all customer-facing financial terms.
- [ ] Staff can complete defined operational scenarios without developer assistance.
- [ ] No test/demo customer data or credentials remain.
- [ ] All production integrations are verified or clearly disabled with an approved manual fallback.
- [ ] Handover docs and launch decision are committed.

## Verification

- [ ] Conduct recorded UAT checklist; run post-deploy smoke test; verify public booking and admin workflow with test accounts; confirm rollback plan.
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

This task does not grant the agent permission to announce or perform a public launch. The owner makes the final launch decision.
