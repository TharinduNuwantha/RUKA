# TASK 30 — Functional Audit & Public Website Consistency Fixes

**Stage:** Stage 9 — Functional Remediation  
**Status:** DONE  
**Dependencies:** Tasks 1–29  
**Task file:** `tasks/task30.md`

## Objective

Document all functional, persistence, security, and integration gaps in `docs/functional_audit.md` and resolve all public website structural and navigation defects without changing the RUKA BARBER dark heritage visual identity.

## Scope and implementation steps

1. Complete comprehensive functional audit of codebase, APIs, DB migrations, RLS policies, and integrations (`docs/functional_audit.md`).
2. Clean up `app/[locale]/page.tsx`:
   - Remove development-only LKR currency and `Asia/Colombo` timezone diagnostic cards.
   - Remove duplicate `<header>`, duplicate `<LanguageSwitcher>`, duplicate `<footer>`, and nested `<main>` (all provided by `app/[locale]/layout.tsx`).
   - Fix the unlinked Hero "Book Appointment" button so it navigates directly to `/${locale}/book`.
   - Replace diagnostic cards with authentic RUKA experience & service overview cards linking to live public routes.
3. Create `app/[locale]/terms/page.tsx` so the footer Terms link resolves cleanly in both `en` and `si`.
4. Unify public opening hours, address, and contact lines across homepage, `app/[locale]/contact/page.tsx`, and `components/public/footer.tsx` from authoritative `SALON_SEO_CONFIG` / `getBusinessHours()`.
5. Create automated tests (`tests/public-consistency.test.ts`) verifying these fixes.

## Acceptance criteria

- [x] `docs/functional_audit.md` created with full feature/route inventory, reproducible bugs, security risks, and remediation roadmap.
- [x] `app/[locale]/page.tsx` contains no duplicate header/footer/main, no dev diagnostic cards, and a working booking CTA link.
- [x] `app/[locale]/terms/page.tsx` renders bilingual terms for `/en/terms` and `/si/terms`.
- [x] Opening hours and contact facts derive from a single authoritative source across public views.
- [x] Automated tests, `lint`, `typecheck`, and `build` pass cleanly (pre-existing unrelated lint/date failures documented in `logs/known_issues.md`).
