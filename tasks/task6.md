# TASK 06 — Public Website Shell and Brand Landing Pages

**Stage:** Stage 2 — Public Experience  
**Status:** NOT STARTED  
**Dependencies:** Tasks 4–5  
**Task file:** `tasks/task6.md`

## Objective

Build the core public-facing RUKA BARBER website shell and principal brand pages using approved content and authentic assets.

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

1. Create public header, footer, navigation, mobile menu, booking CTA, locale switcher and responsive page container.
2. Implement Home, About, Contact/Location and policy page templates; keep content editable/configurable where CMS work is planned later.
3. Create editorial hero and story sections using local/approved image assets. All human characters must be authentically Sri Lankan; do not use generic foreign barber stock photography.
4. Do not invent salon address, opening hours, phone, staff names, testimonials, ratings, awards or business history. Use explicit owner-configurable placeholders until confirmed.
5. Add loading, error, missing-content and image fallback behavior.
6. Ensure the booking entry point is obvious without obstructive popups.

## Out of scope / guardrails

- Do not rewrite unrelated modules or replace the project architecture without a documented reason.
- Do not overwrite user changes, production data or existing configuration blindly.
- Do not hardcode secrets, business contact details, unapproved prices or invented content.
- Follow the applicable component-level prompt(s) found in `devPrompt/`; resolve conflicts against approved project docs and record a decision instead of silently ignoring either source.
- Keep business rules on the server/database. Client-side validation is for usability, not security.
- Keep all human imagery/characters authentically Sri Lankan and properly licensed/commissioned.
- Do not make the core booking/member/payment path depend on 3D or animation.

## Acceptance criteria

- [ ] Main pages render at phone/tablet/desktop breakpoints.
- [ ] No invented operational/business facts appear.
- [ ] Sinhala and English page shells are consistent.
- [ ] Core navigation and booking CTA work with keyboard and touch.
- [ ] Public site remains usable with images/animation disabled.

## Verification

- [ ] Run lint/typecheck/build; test each route in both locales; inspect 360px, tablet and desktop layouts; verify all image rights/source notes.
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

Do not attempt to implement the full CMS in this task; Task 23 will make content management dynamic.
