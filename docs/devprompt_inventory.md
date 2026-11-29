# devPrompt Inventory and Task Mapping

**Generated:** 2026-11-29  
**Source Directory:** `devPrompt/`  
**Total Identified Prompts / Documents:** 46 files across 4 directories  
**Audit Status:** Fully Audited and Mapped

---

## 1. Inventory Summary

The `devPrompt/` folder contains the canonical project specification, master roadmap, execution prompt, technical documentation, operational task breakdown (Tasks 01 to 29), and operational log templates for the **RUKA BARBER** brand and salon management platform.

Every file in `devPrompt/` has been recursively audited, preserved intact without modification or deletion, and mapped to its respective task number(s) below.

---

## 2. Root Files

| File Path | Description / Component | Intent & Key Constraints | Applicable Tasks |
|---|---|---|---|
| `devPrompt/master_task.md` | Master Development Roadmap | Single source of truth for task statuses, execution order, dependency graph (Tasks 1–29), and milestone gates. Must be updated after each task. | All Tasks (Tasks 1–29) |
| `devPrompt/MASTER_TASK_PROMPT.md` | AI Development Agent Master Instruction | Comprehensive rules of engagement: Git hygiene, Sri Lankan brand identity, verification rules, security boundaries, and strict task-by-task execution. | All Tasks (Tasks 1–29) |
| `devPrompt/README.md` | Development Pack Overview | High-level starting instructions, status vocabulary, and foundational principles (LKR currency, `Asia/Colombo` timezone, bilingual support). | Tasks 1–2 |

---

## 3. Architecture & Technical Documentation (`devPrompt/docs/`)

| File Path | Area / Domain | Key Constraints & Requirements | Applicable Tasks |
|---|---|---|---|
| `devPrompt/docs/00_project_brief.md` | Product Brief & Scope | Bilingual (Sinhala/English), LKR pricing, mobile-first, authentic Sri Lankan imagery, roles & permissions, proposed service catalogue and membership packages. | Tasks 1, 4, 5, 6, 7, 15 |
| `devPrompt/docs/01_requirements.md` | Functional & Non-Functional Requirements | Detailed requirements FR-01 through FR-14, user journeys (guest booking, member purchase, walk-in, callbacks), edge cases, and acceptance baselines. | Tasks 1, 5, 7, 8, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 27 |
| `devPrompt/docs/02_architecture.md` | System Architecture | Next.js 16 App Router, TypeScript, Supabase PostgreSQL/Auth/Storage, server-side domain services, strict boundaries, Zod validation, transactional booking integrity. | Tasks 2, 3, 9, 11, 16, 17, 19, 25, 27, 28 |
| `devPrompt/docs/03_database_design.md` | Database Schema & Data Integrity | Relational entities, UUID PKs, `timestamptz`, whole LKR currency, immutable price/duration snapshots, RLS default deny, booking exclusion constraints, append-only credit ledger. | Tasks 3, 7, 8, 9, 11, 13, 15, 16, 17, 19, 20, 21, 22, 23, 24, 27 |
| `devPrompt/docs/04_design_system.md` | Design System & UX Standards | Tokens (Obsidian `#191714`, Ceylon Teak `#68442E`, Antique Brass `#B18A58`, Natural Sand `#C7B89C`, Forest Green `#343D32`, Warm Ivory `#E7DFD0`), Manrope + Noto Sans Sinhala, accessible UI components. | Tasks 4, 5, 6, 7, 10, 12, 18, 21, 22, 23, 25 |
| `devPrompt/docs/05_security_privacy.md` | Security, Privacy & Safety | Least privilege, server-side secret isolation, RLS on all exposed tables, PayHere MD5 checksum verification, private storage for style photos, Sri Lanka PDPA compliance awareness. | Tasks 3, 9, 11, 16, 17, 18, 19, 20, 22, 27, 28 |
| `devPrompt/docs/06_integrations.md` | External Integrations | PayHere one-time checkout (manual renewals, webhook idempotency), WhatsApp click-to-chat (no scraping), provider-neutral email/SMS outbox, private asset storage. | Tasks 14, 16, 17, 18, 20, 28 |
| `devPrompt/docs/07_testing_release.md` | QA, Testing & Release Strategy | Test pyramid, 12 critical automated concurrency and payment test scenarios, browser/device matrix, pre-launch gates, staging-to-production deployment rules. | Tasks 2, 11, 16, 17, 19, 27, 28 |
| `devPrompt/docs/08_development_workflow.md` | Development & Git Workflow | Step-by-step per-task loop, conventional commit conventions, Git safety rules (no blind staging, no force pushing, branch hygiene), owner escalation gates. | All Tasks (Tasks 1–29) |
| `devPrompt/docs/09_reference_links.md` | Official Technical Links | Next.js LTS references, Supabase SSR auth docs, PayHere Checkout API & fee schedules, Sri Lanka DPA notices. | Tasks 2, 3, 9, 16, 17, 28 |

---

## 4. Operational Logs (`devPrompt/logs/`)

| File Path | Purpose | Applicable Tasks |
|---|---|---|
| `devPrompt/logs/progress.md` | Running chronological changelog and task completion log | All Tasks (Tasks 1–29) |
| `devPrompt/logs/decisions.md` | Architecture Decision Records (ADRs) and trade-off tracking | All Tasks (Tasks 1–29) |
| `devPrompt/logs/known_issues.md` | Known issues, technical debt, pre-existing errors, and owner blockers | All Tasks (Tasks 1–29) |

---

## 5. Detailed Task Files (`devPrompt/tasks/`)

| File Path | Task Title | Key Focus & Milestones |
|---|---|---|
| `devPrompt/tasks/README.md` | Tasks Overview | Explains task breakdown structure and verification criteria. |
| `devPrompt/tasks/task1.md` | Task 1 — Repository Audit & devPrompt Inventory | Starting point: audit repo, map prompts, produce inventory, verify Git state. |
| `devPrompt/tasks/task2.md` | Task 2 — Application Foundation & Developer Tooling | Setup Next.js 16 App Router, TypeScript, Tailwind, testing harness, lint/format. |
| `devPrompt/tasks/task3.md` | Task 3 — Supabase Connection & Core Database Foundation | Database migrations, baseline schema, RLS enablement, seed script. |
| `devPrompt/tasks/task4.md` | Task 4 — Brand Tokens & Reusable UI Foundation | Brand color tokens, typography, shared UI components (buttons, dialogs, inputs). |
| `devPrompt/tasks/task5.md` | Task 5 — Bilingual Routing, Locale Formatting & Navigation | Sinhala (`si`) and English (`en`) routing, currency/date formatters (`Asia/Colombo`). |
| `devPrompt/tasks/task6.md` | Task 6 — Public Website Shell & Brand Landing Pages | Homepage, about, services overview, gallery teaser, authentic brand aesthetic. |
| `devPrompt/tasks/task7.md` | Task 7 — Service Catalogue & Admin Service Management | Service CRUD, pricing, duration, categories, quote-based services. |
| `devPrompt/tasks/task8.md` | Task 8 — Staff Profiles, Skills & Operating Schedules | Staff profiles, assigned services, shifts, breaks, holidays, salon hours. |
| `devPrompt/tasks/task9.md` | Task 9 — Authentication, Sessions & Role-Based Authorization | Supabase Auth SSR cookies, role guards (owner, manager, staff, customer). |
| `devPrompt/tasks/task10.md` | Task 10 — Admin Shell, Navigation & Dashboard Layout | Responsive admin sidebar, header, role-based navigation, tenant shell. |
| `devPrompt/tasks/task11.md` | Task 11 — Availability Engine & Transactional Booking Core | Concurrency-safe slot generator, database overlap constraint (`[start, end)`). |
| `devPrompt/tasks/task12.md` | Task 12 — Guest Booking Journey | Step-by-step guest booking flow, mobile normalization, instant confirmation. |
| `devPrompt/tasks/task13.md` | Task 13 — Admin Booking Calendar & Walk-in Creation | Daily/weekly calendar view, appointment state transitions, manual walk-in entry. |
| `devPrompt/tasks/task14.md` | Task 14 — Notification Outbox & Customer Contact Actions | Outbox queue, retry logic, WhatsApp click-to-chat deep links. |
| `devPrompt/tasks/task15.md` | Task 15 — Membership Plans & Entitlement Administration | Membership tier configuration (Essential, Regular, Signature), entitlement rules. |
| `devPrompt/tasks/task16.md` | Task 16 — PayHere One-Time Checkout Adapter & Payment Intents | Payment intent generation, server-side payload hash generation, redirect handling. |
| `devPrompt/tasks/task17.md` | Task 17 — PayHere Callback Verification, Idempotency & Reconciliation | Webhook endpoint, MD5 signature check, duplicate event suppression. |
| `devPrompt/tasks/task18.md` | Task 18 — Membership Purchase, Activation & Member Portal | Membership checkout, cycle creation, digital card, entitlement display. |
| `devPrompt/tasks/task19.md` | Task 19 — Membership Credit Ledger & Member Booking Redemption | Append-only credit ledger (`grant`, `reserve`, `redeem`, `release`), booking redemption. |
| `devPrompt/tasks/task20.md` | Task 20 — Offline Payments, Deposits, POS & Refund Records | Cash, LANKAQR, manual card entry, deposits, refund records. |
| `devPrompt/tasks/task21.md` | Task 21 — Walk-In QR Queue & Reception Workflow | Walk-in QR scan check-in, queue status page, staff call-next board. |
| `devPrompt/tasks/task22.md` | Task 22 — Customer Style Profile & Private Reference Photos | Style preferences (fade, guard, beard), consent-based private photo storage. |
| `devPrompt/tasks/task23.md` | Task 23 — Content Management, Gallery, Promotions & Reviews | Public gallery management, promotional banner, customer review moderation. |
| `devPrompt/tasks/task24.md` | Task 24 — Operational Dashboard & Business Reports | Revenue reports, staff utilization, service breakdown, membership metrics. |
| `devPrompt/tasks/task25.md` | Task 25 — Three.js, Barber Visuals & Motion | Subtle 3D scissor/mirror elements, lazy-loading, reduced-motion fallbacks. |
| `devPrompt/tasks/task26.md` | Task 26 — SEO, Local Discovery & Privacy-Aware Analytics | Bilingual metadata, JSON-LD schema (Barbershop), OpenGraph, sitemaps. |
| `devPrompt/tasks/task27.md` | Task 27 — Integrated QA, Security, Accessibility & Hardening | Full suite verification, WCAG audit, penetration testing, performance benchmarks. |
| `devPrompt/tasks/task28.md` | Task 28 — Staging, Production Deployment & Operations Runbook | Production environment setup, secrets verification, backup/restore runbook. |
| `devPrompt/tasks/task29.md` | Task 29 — Owner Acceptance, Staff Training & Launch Handover | Owner sign-off checklist, staff operating guide, handover documentation. |

---

## 6. Audit Findings & Reconciliations

1. **Self-Contained Specification**: The documentation set is thorough and internally consistent. Task dependencies defined in `master_task.md` match the prerequisites declared across individual `task*.md` files.
2. **Preservation**: The original files in `devPrompt/` remain untouched as the master reference library.
3. **Working Copy**: The root workspace has been initialized with corresponding `docs/`, `tasks/`, `logs/`, `master_task.md`, and `MASTER_TASK_PROMPT.md` to serve as live project tracking artifacts during ongoing engineering.
