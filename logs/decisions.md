# Decision Log — RUKA BARBER

## ADR 001 — Preservation of `devPrompt/` and Operational Workspace Setup
- **Date:** 2026-11-29
- **Status:** Accepted
- **Context:** The prompt pack with all specifications, task guides, and documentation was provided in `devPrompt/`. The root workspace required live documentation tracking while preserving the original prompts unmodified.
- **Decision:** All files in `devPrompt/` are preserved intact and inventoried in `docs/devprompt_inventory.md`. The operational working set (`docs/`, `tasks/`, `logs/`, `master_task.md`, `MASTER_TASK_PROMPT.md`) was placed in the root directory to allow dynamic progress updates as engineering proceeds.
- **Consequences:** Provides a permanent, immutable reference copy of the owner's initial instructions in `devPrompt/` while providing clear visibility into project progress.

## ADR 002 — Branch and Git Safety Setup
- **Date:** 2026-11-29
- **Status:** Accepted
- **Context:** Git reported dubious ownership in the Windows environment (`BUILTIN\Administrators` vs user).
- **Decision:** Added a global `safe.directory` entry for `D:/programming projecrs 2/RUKA` to allow normal Git operations and verified remote connectivity (`origin` at `https://github.com/TharinduNuwantha/RUKA.git`).
- **Consequences:** All subsequent git commands, status inquiries, commits, and pushes operate smoothly without sandbox/permission failures.
