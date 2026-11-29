# RUKA BARBER — Development Pack

This pack is an implementation-ready roadmap for the RUKA BARBER bilingual salon website and operations platform.

## Start here

1. Open the existing project repository in your AI coding agent.
2. Paste the complete contents of `MASTER_TASK_PROMPT.md` into the agent.
3. The agent must begin with `tasks/task1.md`, inspect the repository and every relevant file in `devPrompt/`, then continue one task at a time.
4. Do not ask the agent to implement every task in one uncontrolled change. Each task is a separate verification and Git commit/push boundary.

## Included files

- `master_task.md` — project roadmap, dependency order and completion tracking.
- `MASTER_TASK_PROMPT.md` — copy/paste operating instructions for the coding agent.
- `docs/` — project, requirements, architecture, database, design, security, integrations, QA and workflow reference.
- `tasks/task1.md` ... `tasks/task29.md` — individual task instructions.
- `logs/` — progress, decisions and issue registers.

## Important project decisions

- Product: **RUKA BARBER**, a Sri Lankan men's grooming salon website and operations platform.
- Public experience: Sinhala and English, LKR, mobile-first, authentic Sri Lankan visual representation.
- Recommended architecture: Next.js App Router, TypeScript, Supabase PostgreSQL/Auth/Storage, with server-side business operations.
- Booking and membership credits are financial/operational records. Do not implement them as frontend-only state or simple counters.
- Membership cycles are 30 days. Automatic recurring card charging is **not** part of the initial release; customers manually renew unless a separately approved recurring-payment phase is planned.
- Service and membership prices in the plan are starting proposals only. The owner must confirm them before production publication.
- Decorative 3D must never block booking, checkout, content access or core navigation.

## Status vocabulary

`NOT STARTED` → `IN PROGRESS` → `BLOCKED` (only with a recorded reason) → `READY FOR REVIEW` → `DONE`.

A task is `DONE` only after its acceptance criteria and tests pass, its documentation is updated, and its changes are committed. Push status must be recorded separately.
