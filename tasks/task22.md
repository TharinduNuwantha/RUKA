# TASK 22 — Customer Style Profile and Private Reference Photos

**Stage:** Stage 5 — Customer Experience  
**Status:** NOT STARTED  
**Dependencies:** Tasks 3, 9, 12 and 13  
**Task file:** `tasks/task22.md`

## Objective

Help customers communicate preferred hairstyles and repeat-service details while protecting personal photos and notes.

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

1. Implement style preferences: haircut name, fade type/height, guard number, top length, beard style, preferred barber, products, quiet-appointment preference and customer/staff notes.
2. Separate customer-visible preferences from internal operational notes. Avoid recording sensitive or unnecessary personal information.
3. Allow customer to add optional reference photos only after clear consent; keep photo bucket private and access through short-lived authorized URLs.
4. Validate file MIME type/extension/size, strip metadata where practical, and prevent public bucket exposure.
5. Provide customer access/update/delete request workflow for photos and consent.
6. Show barbers only the fields needed for the appointment; log sensitive photo access where practical.

## Out of scope / guardrails

- Do not rewrite unrelated modules or replace the project architecture without a documented reason.
- Do not overwrite user changes, production data or existing configuration blindly.
- Do not hardcode secrets, business contact details, unapproved prices or invented content.
- Follow the applicable component-level prompt(s) found in `devPrompt/`; resolve conflicts against approved project docs and record a decision instead of silently ignoring either source.
- Keep business rules on the server/database. Client-side validation is for usability, not security.
- Keep all human imagery/characters authentically Sri Lankan and properly licensed/commissioned.
- Do not make the core booking/member/payment path depend on 3D or animation.

## Acceptance criteria

- [ ] Customer can save/update style preferences.
- [ ] Photo upload requires recorded consent and passes server validation.
- [ ] Unauthenticated users cannot list/download private photos.
- [ ] Revoked consent prevents future photo display and triggers deletion workflow according to retention policy.
- [ ] No photo is reused publicly without separate explicit publication consent.

## Verification

- [ ] Test unauthorized access, signed URL expiry, invalid file upload, consent revoke, delete, and staff least-privilege behavior.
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

Do not automatically publish private style photos in the salon gallery.
