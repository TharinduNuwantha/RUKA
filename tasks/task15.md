# TASK 15 — Membership Plans and Entitlement Administration

**Stage:** Stage 4 — Membership  
**Status:** NOT STARTED  
**Dependencies:** Tasks 3, 7, 9 and 10  
**Task file:** `tasks/task15.md`

## Objective

Build administrator control over membership products and the exact service benefits included in each plan.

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

1. Create plan/version/entitlement schema and migrations.
2. Implement editable plan fields: bilingual title/description, price, currency, cycle length, visibility, active dates, terms, purchase status and display order.
3. Implement entitlement rules: eligible service/category, credit quantity, discount percentage, discount eligibility/exclusions and preferred-barber/early-access flags.
4. Create plan admin CRUD with validation and preview of public presentation.
5. Snapshot plan name, price, entitlements and terms on purchase so future plan edits do not alter existing members.
6. Seed the three named packages only as draft/unpublished proposed plans until owner confirms price and margin: ESSENTIAL, REGULAR, SIGNATURE.

## Out of scope / guardrails

- Do not rewrite unrelated modules or replace the project architecture without a documented reason.
- Do not overwrite user changes, production data or existing configuration blindly.
- Do not hardcode secrets, business contact details, unapproved prices or invented content.
- Follow the applicable component-level prompt(s) found in `devPrompt/`; resolve conflicts against approved project docs and record a decision instead of silently ignoring either source.
- Keep business rules on the server/database. Client-side validation is for usability, not security.
- Keep all human imagery/characters authentically Sri Lankan and properly licensed/commissioned.
- Do not make the core booking/member/payment path depend on 3D or animation.

## Acceptance criteria

- [ ] Owner/admin can define a plan without code changes.
- [ ] Public plan information is generated from approved data.
- [ ] Existing membership purchases keep original purchased plan terms.
- [ ] Discounts/exclusions are calculated server-side and never stack unexpectedly.
- [ ] Draft/unapproved prices are not publicly purchasable.

## Verification

- [ ] Test plan versioning, entitlement validation, discount rules and permission restrictions.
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

No unlimited entitlements. Do not implement recurring billing in this task.
