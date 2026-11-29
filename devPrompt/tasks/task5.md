# TASK 05 — Bilingual Routing, Locale Formatting and Navigation

**Stage:** Stage 1 — Foundation  
**Status:** NOT STARTED  
**Dependencies:** Tasks 2 and 4  
**Task file:** `tasks/task5.md`

## Objective

Make Sinhala and English first-class throughout routing, navigation, dates, currency, service content and metadata.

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

1. Implement a maintainable locale strategy for `en` and `si`, using a currently compatible internationalization library or a small documented dictionary/content layer.
2. Create language switching that preserves the current page/context where possible and has accessible labels.
3. Define translation keys and fallback behavior. Missing Sinhala text must not silently render technical keys or mixed broken strings.
4. Centralize LKR formatting, `Asia/Colombo` date/time formatting, phone display and locale-aware text helpers.
5. Configure localized titles/descriptions, canonical URLs and `hreflang` where routes support both locales.
6. Ensure public/admin form labels, errors, status labels, date pickers and notification templates use the correct locale.

## Out of scope / guardrails

- Do not rewrite unrelated modules or replace the project architecture without a documented reason.
- Do not overwrite user changes, production data or existing configuration blindly.
- Do not hardcode secrets, business contact details, unapproved prices or invented content.
- Follow the applicable component-level prompt(s) found in `devPrompt/`; resolve conflicts against approved project docs and record a decision instead of silently ignoring either source.
- Keep business rules on the server/database. Client-side validation is for usability, not security.
- Keep all human imagery/characters authentically Sri Lankan and properly licensed/commissioned.
- Do not make the core booking/member/payment path depend on 3D or animation.

## Acceptance criteria

- [ ] Both locales can navigate the public site and core forms.
- [ ] Language switch preserves the relevant route or safely redirects to its localized equivalent.
- [ ] Prices display as LKR consistently and timestamps display in Asia/Colombo.
- [ ] Missing translations are detectable during development/build or in a content audit.
- [ ] No page exposes raw translation keys.

## Verification

- [ ] Test all public navigation in both locales; test price/date formatting; run route and metadata checks; inspect long Sinhala labels on mobile.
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

Have a fluent Sinhala reviewer validate final marketing and legal copy. Machine translation alone is not launch approval.
