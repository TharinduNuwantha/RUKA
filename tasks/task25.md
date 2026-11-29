# TASK 25 — Three.js, Barber Visuals and Performance-Conscious Motion

**Stage:** Stage 6 — Visual Refinement  
**Status:** NOT STARTED  
**Dependencies:** Tasks 4 and 6  
**Task file:** `tasks/task25.md`

## Objective

Add a distinctive RUKA visual signature through restrained 3D and animation without harming usability or performance.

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

1. Choose one primary 3D concept such as crafted barber scissors, a barber pole, mirror frame or barber tool still-life. Do not build multiple heavy scenes at once.
2. Use React Three Fiber/Drei and compatible stable versions; load scene code/assets dynamically and only on relevant pages.
3. Add static image/CSS fallback and graceful WebGL failure handling.
4. Use compressed/lazy-loaded assets, low mobile resolution, limited lights/shadows and pause rendering when off-screen.
5. Use Motion for interface-level transitions and GSAP for a small number of orchestrated sequences; define clear ownership to prevent conflicts.
6. Respect reduced-motion setting and keep booking, pricing, form controls and navigation outside the 3D canvas.
7. Verify all human imagery/characters are genuinely Sri Lankan in representation and properly licensed/commissioned.

## Out of scope / guardrails

- Do not rewrite unrelated modules or replace the project architecture without a documented reason.
- Do not overwrite user changes, production data or existing configuration blindly.
- Do not hardcode secrets, business contact details, unapproved prices or invented content.
- Follow the applicable component-level prompt(s) found in `devPrompt/`; resolve conflicts against approved project docs and record a decision instead of silently ignoring either source.
- Keep business rules on the server/database. Client-side validation is for usability, not security.
- Keep all human imagery/characters authentically Sri Lankan and properly licensed/commissioned.
- Do not make the core booking/member/payment path depend on 3D or animation.

## Acceptance criteria

- [ ] 3D is decorative and optional; core navigation and booking work without WebGL.
- [ ] Mobile performance remains acceptable and scene is not loaded on pages that do not need it.
- [ ] Reduced-motion users receive a calm non-animated experience.
- [ ] No scroll hijacking or inaccessible canvas-only content.
- [ ] Visual language matches the documented RUKA brand.

## Verification

- [ ] Test WebGL disabled, reduced motion, narrow mobile, slow network, off-screen pause and production build bundle size.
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

Do not optimize for visual spectacle at the expense of mobile speed or conversion.
