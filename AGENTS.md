# RUKA BARBER — Contributor & Agent Guide

## 1. Before You Start

1. Read `master_task.md` first — it is the single source of truth for task status, execution order, and dependencies.
2. Execute **one task at a time** from `tasks/taskN.md` in dependency order.
3. Read `docs/` (`00_project_brief.md` through `09_reference_links.md`) and `docs/devprompt_inventory.md` for architecture, security, and design rules.
4. Preserve `devPrompt/` intact; do not modify or delete original prompt files.

## 2. Commands

Run with `npm`:

- `npm run dev` — start local Next.js development server
- `npm run build` — build production bundle
- `npm run start` — run production server
- `npm run lint` — run ESLint
- `npm run typecheck` — run TypeScript (`tsc --noEmit`)
- `npm run format:check` — check Prettier formatting
- `npm test` — run Vitest unit/integration tests

## 3. Folder Boundaries

- `app/` — Next.js App Router pages, layouts, and Route Handlers. Keep business rules out of page components.
- `components/` — reusable UI components (`public/`, `admin/`, `booking/`, `member/`, `ui/`).
- `features/` — feature-oriented client/server orchestration.
- `server/` — server-only domain services, auth guards, database transactions, and provider adapters. Never import `server/` or secret env vars into Client Components.
- `lib/` — safe shared helpers, formatters (`Asia/Colombo`, `LKR`), and constants.
- `supabase/` — committed SQL migrations and seed fixtures (never production secrets or real customer data).
- `tests/` — unit, integration, and E2E tests.

## 4. Non-Negotiable Rules

- **Bilingual & Locale:** Sinhala (`si`) and English (`en`), `LKR` whole-rupee currency, `Asia/Colombo` timezone.
- **Server Authority:** Slot availability, booking overlap prevention, membership credit ledger, and PayHere checksum verification must run server-side / in PostgreSQL transactions.
- **Security:** Never expose `SUPABASE_SERVICE_ROLE_KEY` or `PAYHERE_MERCHANT_SECRET` in `NEXT_PUBLIC_` variables or client bundles. Never commit `.env` files.
- **Git Hygiene:** Stage only intended files for the current task (never `git add .` blindly), use Conventional Commits, and never force-push.
