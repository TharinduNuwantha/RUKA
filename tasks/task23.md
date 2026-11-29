# TASK 23 — Content Management, Gallery, Promotions and Reviews

**Stage:** Stage 5 — Public Experience  
**Status:** NOT STARTED  
**Dependencies:** Tasks 4–7 and 10  
**Task file:** `tasks/task23.md`

## Objective

Allow authorized staff to update approved public content and marketing assets without code changes.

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

1. Implement CMS data structures for localized page sections, SEO title/description, contact details, opening hours, footer/legal copy and selected public content.
2. Build admin controls with draft/published states, preview and permission checks.
3. Implement gallery upload/reorder/caption/alt-text and publication controls. Record source/license/consent metadata for human imagery.
4. Implement promotions with start/end dates, eligible services, terms and active state; validate discounts server-side if used in checkout.
5. Implement review submission/moderation workflow; display only approved genuine reviews. Do not fabricate ratings or testimonials.
6. Use secure public asset storage and optimized image delivery. Keep customer style photos separate from public gallery media.

## Out of scope / guardrails

- Do not rewrite unrelated modules or replace the project architecture without a documented reason.
- Do not overwrite user changes, production data or existing configuration blindly.
- Do not hardcode secrets, business contact details, unapproved prices or invented content.
- Follow the applicable component-level prompt(s) found in `devPrompt/`; resolve conflicts against approved project docs and record a decision instead of silently ignoring either source.
- Keep business rules on the server/database. Client-side validation is for usability, not security.
- Keep all human imagery/characters authentically Sri Lankan and properly licensed/commissioned.
- Do not make the core booking/member/payment path depend on 3D or animation.

## Acceptance criteria

- [ ] Authorized roles can publish localized content and approved gallery assets.
- [ ] Unpublished/expired promotions are not displayed or applied.
- [ ] Review content is moderated and cannot fake external ratings.
- [ ] Images have useful alt text and rights/consent records.
- [ ] Public content remains readable if optional media fails.

## Verification

- [ ] Test draft/publish permissions, promotion dates, image validation, gallery locale content, review moderation and alt text presence.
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

Do not expose customer private photo storage through CMS gallery tooling.
