# TASK 09 — Authentication, Sessions and Role-Based Authorization

**Stage:** Stage 2 — Access Control  
**Status:** NOT STARTED  
**Dependencies:** Tasks 2–3  
**Task file:** `tasks/task9.md`

## Objective

Securely implement staff/admin authentication and the role/permission model, while keeping guest bookings possible.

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

1. Implement Supabase Auth session handling for the chosen Next.js version using cookie-based server session guidance.
2. Define permission helpers for owner, admin, manager, receptionist, barber/staff and customer. Enforce permissions on every server mutation and protected read.
3. Create first-owner bootstrap procedure that does not leave an open public admin-registration endpoint.
4. Implement sign-in, sign-out, reset/recovery flow and protected route handling. Add rate-limits/bot mitigation where supported.
5. Separate customer/guest booking identity from staff login. Guest booking must not require an account.
6. Prevent role self-escalation. Role changes require authorized server operation and audit log.

## Out of scope / guardrails

- Do not rewrite unrelated modules or replace the project architecture without a documented reason.
- Do not overwrite user changes, production data or existing configuration blindly.
- Do not hardcode secrets, business contact details, unapproved prices or invented content.
- Follow the applicable component-level prompt(s) found in `devPrompt/`; resolve conflicts against approved project docs and record a decision instead of silently ignoring either source.
- Keep business rules on the server/database. Client-side validation is for usability, not security.
- Keep all human imagery/characters authentically Sri Lankan and properly licensed/commissioned.
- Do not make the core booking/member/payment path depend on 3D or animation.

## Acceptance criteria

- [ ] Unauthenticated visitors cannot access admin routes/data.
- [ ] A customer cannot grant themselves staff/admin rights.
- [ ] Each role is denied actions outside its permission set.
- [ ] Sessions survive expected navigation/refresh and are revoked after sign-out.
- [ ] No secrets or privileged data are sent to browser bundles.

## Verification

- [ ] Test login/session expiry/sign-out; test authorization matrix at API/server boundary; test RLS and direct-route access; inspect built client bundle for service-role secrets.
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

Do not implement an unrestricted “sign up as admin” form. Initial owner provisioning must be deliberate and documented.
