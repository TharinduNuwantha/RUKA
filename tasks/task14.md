# TASK 14 — Notification Outbox and Customer Contact Actions

**Stage:** Stage 3 — Booking  
**Status:** NOT STARTED  
**Dependencies:** Tasks 11–13  
**Task file:** `tasks/task14.md`

## Objective

Create a reliable provider-neutral notification foundation and clear customer contact workflows.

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

1. Implement notification event/outbox/attempt records with idempotency, retries, delivery state and safe payload references.
2. Create localized templates for booking received/confirmed, reschedule, cancellation, reminder, membership activated and payment status.
3. Add an email provider adapter only when a provider is selected/configured; show explicit not-configured state when credentials are absent.
4. Add SMS provider interface but do not choose a paid vendor without owner approval.
5. Implement WhatsApp click-to-chat with safely encoded, minimal prefilled text; explain that messages are customer initiated and not a confirmed booking.
6. Keep service updates distinct from promotional marketing. Check consent/preferences before marketing delivery.
7. Add retry controls and safe redacted logging.

## Out of scope / guardrails

- Do not rewrite unrelated modules or replace the project architecture without a documented reason.
- Do not overwrite user changes, production data or existing configuration blindly.
- Do not hardcode secrets, business contact details, unapproved prices or invented content.
- Follow the applicable component-level prompt(s) found in `devPrompt/`; resolve conflicts against approved project docs and record a decision instead of silently ignoring either source.
- Keep business rules on the server/database. Client-side validation is for usability, not security.
- Keep all human imagery/characters authentically Sri Lankan and properly licensed/commissioned.
- Do not make the core booking/member/payment path depend on 3D or animation.

## Acceptance criteria

- [ ] Events are persisted before delivery attempts.
- [ ] Retries cannot create duplicate user-facing notifications for the same event.
- [ ] Missing provider credentials do not produce false “sent” status.
- [ ] WhatsApp links use the salon’s confirmed number and encode message content safely.
- [ ] Marketing messages require recorded opt-in.

## Verification

- [ ] Test outbox creation, retry/idempotency, locale templates, missing provider configuration and opt-out behavior.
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

Do not implement browser automation or unofficial WhatsApp personal-account sending.
