# AI Coding Agent and Git Workflow

## 1. Source of truth

- `master_task.md` is the task status/dependency source of truth.
- `tasks/taskN.md` defines the scope and acceptance criteria for each task.
- `docs/` contains shared architecture and product rules.
- `devPrompt/` contains component-level prompt references supplied by the owner. The agent must inventory it and map relevant prompts to tasks before implementation.

## 2. Per-task loop

For each task:

1. Read the task and all referenced docs/prompts.
2. Inspect current code and database; do not assume a blank repository.
3. Confirm dependencies are `DONE` and identify existing user changes.
4. Write a short implementation plan.
5. Implement only the task scope; reuse existing patterns/components.
6. Run relevant formatting, lint, typecheck, unit/integration/e2e tests and build.
7. Fix failures introduced by the task. Record unrelated failures separately.
8. Update task status, `master_task.md`, progress log, decisions and known issues.
9. Inspect `git diff` and `git status`; stage only task files and necessary documentation.
10. Create a conventional commit and push the agreed branch immediately after verification.
11. Report commit hash and push result. Never claim a push if it did not succeed.

## 3. Commit format

Examples:

- `chore: establish Next.js project foundation`
- `feat(booking): add transactional availability service`
- `feat(membership): implement credit reservation ledger`
- `fix(payments): make PayHere callback idempotent`
- `test: cover concurrent booking conflicts`
- `docs: record RUKA launch and operations runbook`

Use a separate commit for independently verifiable work. A task may need more than one commit if a discrete safe increment is completed, but do not create noisy commits for every tiny keystroke.

## 4. Git safety

- Never use `git add .` blindly.
- Do not commit unrelated user changes.
- Do not commit `.env`, keys, exports, real customer data or secrets.
- Do not force-push or rewrite shared history.
- Do not switch/delete branches or alter remotes without checking current state.
- If push fails, preserve the local commit, report exact reason and retry only when safe.
- If production branch is connected to automatic deployment, work on the agreed development branch.

## 5. Human approval required

Stop and ask the owner before destructive database changes, production data migrations with loss risk, live payment activation, paid provider subscriptions, domain/DNS changes, production deployment, deleting customer data, changing legal/payment terms, force-push/history rewrite or changing business rules that affect customer money/entitlements.

## 6. Completion report

Report: task number/title, result, files changed, tests run and results, commit hash/message, branch, push status, blockers and next eligible task. A task is not `DONE` merely because its UI exists.
