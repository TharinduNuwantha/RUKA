# TASK 01 — Repository Audit and devPrompt Inventory

**Stage:** Stage 0 — Discovery  
**Status:** DONE  
**Dependencies:** None  
**Task file:** `tasks/task1.md`

## Objective

Establish the true starting state of the repository and map every component-level instruction in `devPrompt/` to the project roadmap before editing application code.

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

1. Inspect repository root, framework, package manager, lockfile, scripts, current routes, components, tests, environment examples, Supabase files, deployment configuration, Git branch/remotes/status and existing uncommitted changes.
2. Recursively inspect every file under `devPrompt/` (including nested folders). Read each relevant prompt fully; do not only inspect filenames. Record file path, component/feature, intent, mandatory visual/functional constraints, dependencies and any conflicting instructions.
3. Compare existing source and `devPrompt/` requirements with `docs/00_project_brief.md` through `docs/08_development_workflow.md`. Identify conflicts, missing requirements, duplicated prompts and prompts for features not in the agreed scope.
4. Create `docs/devprompt_inventory.md` and `docs/repository_audit.md`. Add exact relative paths and map each prompt to one or more task numbers. Preserve original prompt files; do not rewrite or delete them.
5. Check whether the current branch is safe for work. If production is auto-deployed, recommend/establish an agreed development branch only after inspecting current Git state and repository policy.

## Out of scope / guardrails

- Do not rewrite unrelated modules or replace the project architecture without a documented reason.
- Do not overwrite user changes, production data or existing configuration blindly.
- Do not hardcode secrets, business contact details, unapproved prices or invented content.
- Follow the applicable component-level prompt(s) found in `devPrompt/`; resolve conflicts against approved project docs and record a decision instead of silently ignoring either source.
- Keep business rules on the server/database. Client-side validation is for usability, not security.
- Keep all human imagery/characters authentically Sri Lankan and properly licensed/commissioned.
- Do not make the core booking/member/payment path depend on 3D or animation.

## Acceptance criteria

- [x] Every existing relevant project file and Git state is summarized accurately.
- [x] Every file found in `devPrompt/` is listed and mapped or explicitly marked irrelevant/unresolved.
- [x] No user changes are overwritten, reset or staged.
- [x] A short risk list and any architecture deviations are documented.
- [x] The agent identifies the first eligible implementation task and does not start unrelated coding.

## Verification

- [x] Run no destructive commands. Verify inventory paths exist. Verify `git status` before and after is unchanged except for newly created documentation. Check task links and prompt paths manually.
- [x] Run `lint`, `typecheck`, relevant automated tests and production build (use the actual repository script names). *(N/A for Task 1 discovery; tooling initialized in Task 2)*
- [x] Inspect browser console/server logs for errors introduced by this task.
- [x] Inspect `git diff` and confirm only intended files changed.
- [x] Update this task's status and progress records only after all required checks pass.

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

If `devPrompt/` is missing or empty, record that fact and continue using the shared project docs. Do not block the project merely because optional prompts are absent.
