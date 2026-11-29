# TASK 04 — Brand Tokens and Reusable UI Foundation

**Stage:** Stage 1 — Foundation  
**Status:** NOT STARTED  
**Dependencies:** Tasks 1–2  
**Task file:** `tasks/task4.md`

## Objective

Build the RUKA BARBER reusable design system without prematurely building all pages.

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

1. Implement semantic color, typography, spacing, radius, border, shadow and focus tokens from `docs/04_design_system.md`.
2. Set up English and Sinhala font loading, including Noto Sans Sinhala; verify the chosen fonts support all required glyphs and load efficiently.
3. Build core components: button, link, input, phone input, select, badge/status, card, dialog, sheet, tabs, skeleton, empty/error state, toast and confirm dialog.
4. Define component variants and accessibility behavior. Do not create multiple competing versions of the same component.
5. Create a component showcase or isolated development page with normal, hover, focus, disabled, loading, validation-error and dark/light surfaces where applicable.
6. Keep admin components legible and operational; do not put animation inside basic controls unless required.

## Out of scope / guardrails

- Do not rewrite unrelated modules or replace the project architecture without a documented reason.
- Do not overwrite user changes, production data or existing configuration blindly.
- Do not hardcode secrets, business contact details, unapproved prices or invented content.
- Follow the applicable component-level prompt(s) found in `devPrompt/`; resolve conflicts against approved project docs and record a decision instead of silently ignoring either source.
- Keep business rules on the server/database. Client-side validation is for usability, not security.
- Keep all human imagery/characters authentically Sri Lankan and properly licensed/commissioned.
- Do not make the core booking/member/payment path depend on 3D or animation.

## Acceptance criteria

- [ ] Tokens are centralized and avoid repeated hardcoded colors throughout components.
- [ ] Core components are keyboard accessible and responsive.
- [ ] Sinhala text renders correctly at phone widths.
- [ ] Components use semantic labels and visible focus states.
- [ ] The public and admin interfaces can share primitives while applying different layouts.

## Verification

- [ ] Run lint/typecheck/build; test keyboard focus and narrow viewport; manually inspect Sinhala glyphs and contrast.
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

Use the palette as a starting point, not a reason to force low-contrast text. Accessibility takes precedence over decorative color.
