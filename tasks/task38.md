# TASK 38 — Supabase-Backed QR Walk-In Queue & Notification Provider Dispatch

**Stage:** Stage 9 — Functional Remediation  
**Status:** NOT STARTED  
**Dependencies:** Tasks 31, 32, 34  
**Task file:** `tasks/task38.md`

## Objective

Persist all walk-in queue configuration, tickets, and audit events to Supabase while honoring live DB schedules/bookings, add real notification delivery integration + triggers, and render printable entrance QR links.

## Scope and implementation steps

1. Refactor `server/queue/service.ts` to read/write `queue_config`, `walkin_queue_entries`, `walkin_queue_events` in Supabase and check real `bookings`, `services`, and `staff` DB tables for priority conflict protection and wait estimation.
2. Enhance `components/queue/public-queue-view.tsx` and `components/admin/queue-board.tsx`:
   - Render printable QR SVG/link for configurable public queue check-in URL (explicitly clarifying it is NOT a LANKAQR payment code).
   - Add required queue terms acceptance checkbox on public QR check-in.
3. Wire `triggerBookingConfirmedNotification`, `triggerBookingCancelledNotification`, and reschedule/reminder notifications into `server/booking/service.ts`.
4. Implement real HTTP/REST dispatch inside `server/notifications/providers/email.ts` (Resend API) and `sms.ts` (Sri Lankan gateway webhook/REST) when credentials are configured, while strictly keeping `not_configured` status when unconfigured.
5. Add tests for queue DB persistence, duplicate/rate-limit protection, appointment priority overlap, and notification triggers/adapters.
