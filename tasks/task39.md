# TASK 39 — Style Profile & CMS DB Persistence, Photo Auth Hardening & Full E2E QA

**Stage:** Stage 9 — Functional Remediation  
**Status:** NOT STARTED  
**Dependencies:** Tasks 30–38  
**Task file:** `tasks/task39.md`

## Objective

Persist customer style profiles, private photos, CMS sections, gallery items, promotions, and reviews to Supabase; lock down private photo signed URLs to authorized staff; and verify the entire platform end to end.

## Scope and implementation steps

1. Refactor `server/customers/style-profile.ts` to persist `customer_style_profiles`, `customer_reference_photos`, and `photo_access_logs` in Supabase PostgreSQL and issue/verify real Supabase Storage signed URLs inside private buckets.
2. Fix `GET /api/customers/photos/signed-url` to verify `hasRequiredRole(user.role, "staff")` (rejecting customer tokens with `403`).
3. Refactor `server/cms/service.ts` to persist `cms_sections`, `gallery_items`, `promotions`, and `customer_reviews` in Supabase PostgreSQL with `PrivatePhotoLeakError` enforcement.
4. Execute comprehensive automated regression & security E2E tests covering all 23 scenarios listed in `RUKA_BARBER_FUNCTIONAL_FIX_PROMPT.md` Section 10, plus `lint`, `typecheck`, and production `build`.
5. Update `docs/qa_security_accessibility_report.md`, `logs/known_issues.md`, and final verification records.
