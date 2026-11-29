# RUKA BARBER — Master Development Roadmap

**Project:** RUKA BARBER  
**Timezone:** `Asia/Colombo`  
**Locales:** Sinhala (`si`) and English (`en`)  
**Currency:** LKR  
**Current status:** IN PROGRESS — Task 2 Complete; Task 3 or Task 4 is next

## 1. Objective

Deliver a bilingual, mobile-first public barber website and salon operations platform with dependable guest/member booking, staff scheduling, memberships, payment tracking, customer style preferences, walk-in queue, content management and owner reporting.

## 2. How to use this roadmap

- This file is the single source of truth for task status and dependencies.
- Read `MASTER_TASK_PROMPT.md` and paste it into the coding agent before beginning.
- Execute **one task file at a time**, in dependency order. Do not start a dependent task until all dependencies are `DONE`.
- Each task must have its own test/acceptance check and Git commit/push boundary. Do not wait until the complete website is finished before committing.
- Update the status below and the logs after every task. Never mark a task done because only its UI is present.
- If a blocker requires the owner, stop at the safe boundary and record the exact question/impact. Do not guess business-critical prices, policies, credentials or live payment configuration.

## 3. Core architecture

Use the recommendations and constraints in `docs/02_architecture.md`. Preferred stack: supported stable Next.js 16.x App Router, compatible React, TypeScript, Tailwind, Supabase PostgreSQL/Auth/Storage, server-side domain services, PayHere one-time checkout initially, bilingual content, and optional R3F/Three.js for decorative scenes.

Do not force a stack migration if the repository already has a supported, maintainable implementation. Document justified deviations in `docs/decisions.md`.

## 4. Task execution order

| # | Task file | Task | Dependencies | Status |
|---:|---|---|---|---|
| 1 | [task1.md](tasks/task1.md) | Repository Audit and devPrompt Inventory | None | DONE |
| 2 | [task2.md](tasks/task2.md) | Application Foundation and Developer Tooling | Task 1 | DONE |
| 3 | [task3.md](tasks/task3.md) | Supabase Connection and Core Database Foundation | Tasks 1–2 | NOT STARTED |
| 4 | [task4.md](tasks/task4.md) | Brand Tokens and Reusable UI Foundation | Tasks 1–2 | NOT STARTED |
| 5 | [task5.md](tasks/task5.md) | Bilingual Routing, Locale Formatting and Navigation | Tasks 2 and 4 | NOT STARTED |
| 6 | [task6.md](tasks/task6.md) | Public Website Shell and Brand Landing Pages | Tasks 4–5 | NOT STARTED |
| 7 | [task7.md](tasks/task7.md) | Service Catalogue and Admin Service Management | Tasks 3, 5 and 10 | NOT STARTED |
| 8 | [task8.md](tasks/task8.md) | Staff Profiles, Skills and Operating Schedules | Tasks 3, 9 and 10 | NOT STARTED |
| 9 | [task9.md](tasks/task9.md) | Authentication, Sessions and Role-Based Authorization | Tasks 2–3 | NOT STARTED |
| 10 | [task10.md](tasks/task10.md) | Admin Shell, Navigation and Permission-Aware Dashboard Layout | Tasks 4, 5 and 9 | NOT STARTED |
| 11 | [task11.md](tasks/task11.md) | Availability Engine and Transactional Booking Core | Tasks 3, 7, 8 and 9 | NOT STARTED |
| 12 | [task12.md](tasks/task12.md) | Guest Booking Journey | Tasks 5–7, 8 and 11 | NOT STARTED |
| 13 | [task13.md](tasks/task13.md) | Admin Booking Calendar, Walk-in Creation and Booking Operations | Tasks 9–11 | NOT STARTED |
| 14 | [task14.md](tasks/task14.md) | Notification Outbox and Customer Contact Actions | Tasks 11–13 | NOT STARTED |
| 15 | [task15.md](tasks/task15.md) | Membership Plans and Entitlement Administration | Tasks 3, 7, 9 and 10 | NOT STARTED |
| 16 | [task16.md](tasks/task16.md) | PayHere One-Time Checkout Adapter and Payment Intents | Tasks 2–3 and 9 | NOT STARTED |
| 17 | [task17.md](tasks/task17.md) | PayHere Callback Verification, Idempotency and Reconciliation | Task 16 | NOT STARTED |
| 18 | [task18.md](tasks/task18.md) | Membership Purchase, Activation and Member Portal | Tasks 15–17 | NOT STARTED |
| 19 | [task19.md](tasks/task19.md) | Membership Credit Ledger and Member Booking Redemption | Tasks 11, 15 and 18 | NOT STARTED |
| 20 | [task20.md](tasks/task20.md) | Offline Payments, Deposits, POS and Refund Records | Tasks 13, 16–19 | NOT STARTED |
| 21 | [task21.md](tasks/task21.md) | Walk-In QR Queue and Reception Workflow | Tasks 8, 11 and 13 | NOT STARTED |
| 22 | [task22.md](tasks/task22.md) | Customer Style Profile and Private Reference Photos | Tasks 3, 9, 12 and 13 | NOT STARTED |
| 23 | [task23.md](tasks/task23.md) | Content Management, Gallery, Promotions and Reviews | Tasks 4–7 and 10 | NOT STARTED |
| 24 | [task24.md](tasks/task24.md) | Operational Dashboard and Business Reports | Tasks 7–20 | NOT STARTED |
| 25 | [task25.md](tasks/task25.md) | Three.js, Barber Visuals and Performance-Conscious Motion | Tasks 4 and 6 | NOT STARTED |
| 26 | [task26.md](tasks/task26.md) | SEO, Local Discovery and Privacy-Aware Analytics | Tasks 5–6 and 23 | NOT STARTED |
| 27 | [task27.md](tasks/task27.md) | Integrated QA, Security, Accessibility and Performance Hardening | Tasks 1–26 | NOT STARTED |
| 28 | [task28.md](tasks/task28.md) | Staging, Production Deployment and Operations Runbook | Tasks 2–3, 16–17 and 27 | NOT STARTED |
| 29 | [task29.md](tasks/task29.md) | Owner Acceptance, Staff Training and Launch Handover | Tasks 1–28 | NOT STARTED |

## 5. Milestone gates

### Gate A — Foundation complete
Tasks 1–5. Repository and sub-prompts inventoried; application foundation, database connection, design tokens and localization work.

### Gate B — Public and operational shell complete
Tasks 6–10. Public website shell, catalogue, staff scheduling, auth and admin shell exist.

### Gate C — Booking works end to end
Tasks 11–14. Concurrency-safe availability, guest booking, admin operations and notification events are verified.

### Gate D — Membership and payments work safely
Tasks 15–20. Plan configuration, PayHere callback verification, membership purchase/ledger and offline POS are tested.

### Gate E — Customer experience and management complete
Tasks 21–26. Queue, style profile, CMS, reporting, 3D enhancement and SEO are delivered.

### Gate F — Launch readiness
Tasks 27–29. Security/QA, staging-production operations and owner/staff UAT are complete.

## 6. Definition of done

A task can move to `DONE` only when:

1. All task acceptance criteria pass.
2. Relevant unit/integration/E2E checks pass; build, lint and typecheck pass or pre-existing failures are documented and isolated.
3. Database migration and rollback implications are understood.
4. Authorization and privacy checks are completed for sensitive data.
5. Relevant docs and logs are updated.
6. Intended files are committed with a clear Conventional Commit message.
7. The commit is pushed to the agreed branch, or push failure is explicitly recorded while preserving the local commit.

## 7. GitHub rules

- Check `git status`, branch and remote before any work.
- Use the approved development branch if production is automatically deployed.
- Do not commit user changes unrelated to the current task.
- Never use blind `git add .`; stage explicitly.
- Never commit `.env`, secrets, private customer photos, real customer exports or production dumps.
- Never force-push, rewrite shared history or claim a push succeeded without verifying it.
- Commit each verified task immediately; do not wait for all tasks or all components.

## 8. Business decisions requiring owner confirmation

- Final salon address, phone, opening hours, team roster and public staff photographs.
- Final service descriptions, prices, durations and any tax/fee disclosures.
- Final membership prices, benefits, limits, discounts, expiry and renewal/refund terms.
- Cancellation, late arrival, no-show, deposit and reschedule policies.
- Payment methods, PayHere merchant onboarding, payment plan/limits and live activation.
- Email/SMS provider and any paid subscriptions.
- Customer photo consent wording, privacy notice and retention rules.
- Production domain, hosting account and launch approval.

Until confirmed, use clearly marked configuration placeholders or draft/unpublished records.

## 9. Progress log

Record each task in `logs/progress.md` with date, status, test results, commit hash, branch and push status. Record technical choices in `logs/decisions.md`; record blockers and known defects in `logs/known_issues.md`.
