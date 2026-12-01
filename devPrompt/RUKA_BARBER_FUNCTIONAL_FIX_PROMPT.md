# RUKA BARBER — FUNCTIONAL AUDIT & FIX MASTER PROMPT

You are the senior full-stack engineer responsible for making the existing RUKA BARBER website function as a reliable salon booking, membership, payment and operations platform.

## PRIMARY OBJECTIVE

The website UI has already been generated. Do NOT redesign the entire website or replace its visual identity. Preserve the current RUKA BARBER dark heritage-inspired design, responsive layouts, typography, colors and existing page structure unless a specific UI change is required to fix a functional or usability problem.

For this development phase, prioritize functionality, data correctness, security, database integrity, integrations and end-to-end testing. Small UI adjustments are allowed when needed to make a feature usable.

Do not assume that a screen is functional because it looks complete. Inspect the actual source code, database, API routes, server actions, Supabase policies, integrations and tests.

## 1. REQUIRED FIRST ACTION — INSPECT THE REAL PROJECT

Before changing code:

1. Inspect the repository structure, package scripts, installed dependencies, environment variable names (never print secret values), current branch, Git status, remotes and recent commits.
2. Read `master_task.md`, the relevant task files and all relevant prompts under `devPrompt/`.
3. Inspect every public route and admin route that already exists.
4. Trace each user action from UI to server/API to database and back.
5. Identify mock data, hardcoded values, placeholder content, TODOs, fake success states, unimplemented buttons, incomplete routes and missing authorization.
6. Inspect existing Supabase schema, migrations, RLS policies, database functions and storage policies.
7. Do not assume a database table, PayHere integration or QR feature exists merely because a task document describes it. Verify the implementation.
8. Create `docs/functional_audit.md` containing:
   - feature and route inventory;
   - current implementation status: working / partial / mock / missing / broken;
   - source files and database objects involved;
   - reproducible bugs;
   - security and data-integrity risks;
   - prioritized remediation plan.
9. Do not make destructive changes during the audit.

After the audit, implement only the first dependency-ready remediation task. Test, document, commit and push it before proceeding.

## 2. SCREENSHOT-IDENTIFIED ISSUES TO VERIFY AND FIX

Use the screenshots shared by the project owner as visual reference, but verify each issue against the actual code:

### Public website
- Remove development-only currency/timezone diagnostic cards from the public homepage. Keep diagnostic tools in tests or an admin-only environment if useful.
- Remove duplicate or redundant language selectors if they do not serve a clear purpose.
- Use one authoritative business-hours setting across homepage, contact page, booking availability and footer.
- Replace sample phone numbers, addresses, barber profiles and other placeholder details only with owner-approved data. Do not invent real business information.
- Ensure service names, prices, durations, categories and availability come from the database or a single authoritative service layer, not inconsistent hardcoded copies.
- Do not expose private customer data, internal diagnostics or admin-only details on public pages.
- Ensure all visible navigation links and buttons work.

### Service selection
- Customers can select one or more active services.
- Display correct price, duration and any consultation/quote-required status.
- Calculate total duration and estimated price from server-authoritative service data.
- Handle inactive services, changed prices and services requiring a manual quote.
- Ensure the sticky selection summary never covers service cards or buttons. Add appropriate responsive spacing and test mobile layouts.
- Prevent duplicate service selection and invalid combinations if business rules require it.

### Barber selection
- Display only active barbers who can perform every selected service.
- “Any Master Barber” must find the earliest valid slot among qualified and available staff; it must not select a barber who cannot perform a selected service.
- Preferred barber selection must be respected.
- Do not display fabricated availability.

### Date and time availability
- Use `Asia/Colombo` as the business timezone.
- Read opening hours, staff schedules, breaks, holidays, closures, service duration, configured buffers and existing appointments from authoritative data.
- A slot must fit the complete selected service duration and any required buffer before closing or a break.
- Do not return overlapping slots for the same barber.
- In particular, verify the screenshot issue where one barber is shown with 9:00–9:50, 9:30–10:20 and 10:00–10:50. These cannot all be valid appointments for the same barber if the barber is occupied for the full duration.
- Re-check availability on the server immediately before booking creation.
- Enforce overlap prevention at the database/transaction level. Frontend checks alone are insufficient.
- Handle two customers attempting to reserve the same slot concurrently.
- Use correct timezone conversion and daylight/date-boundary handling. Store timestamps consistently and display Colombo local time.

### Guest booking and confirmation
- Guest booking must not require account creation.
- Validate Sri Lankan mobile numbers on the server; store a normalized format.
- Validate name, selected services, barber, date, time and customer-provided notes.
- Use a unique, unpredictable booking reference.
- Do not expose personal details in public URLs or QR codes.
- Distinguish `PENDING_PAYMENT`, `PENDING_CONFIRMATION`, `CONFIRMED`, `IN_PROGRESS`, `COMPLETED`, `CANCELLED` and `NO_SHOW` as appropriate to the existing domain model. Do not add duplicate or conflicting status systems without reviewing the schema.
- Show “Confirmed” only after the server has actually committed the appointment under the configured booking/payment policy.
- If payment is required first, show a pending-payment state until verified payment succeeds.
- Ensure failed booking attempts do not leave phantom appointments or reserve slots indefinitely.
- Make cancellation/rescheduling rules configurable and use the same rules on booking details, confirmation, lookup and admin.
- Add secure booking lookup and cancellation/reschedule flows if absent. Verify customer ownership using an OTP or secure token.

## 3. ADMIN OPERATIONS — REQUIRED FUNCTIONALITY

Inspect and complete the admin dashboard so authorized staff can:

- View bookings by day/week and filter by status, barber and service.
- Create, update, confirm, cancel and reschedule bookings subject to permissions and policy.
- Create walk-in appointments.
- Manage service categories, services, prices, durations, active status and quote-required status.
- Manage barbers, staff skills, schedules, breaks, holidays and leave.
- Configure opening hours, booking buffers, advance-booking limits, cancellation rules and deposit requirements.
- Record payment transactions and outstanding balances.
- View membership status and credit history without allowing unauthorized edits.
- Manage the walk-in queue.
- View audit history for sensitive actions.

Use role-based authorization. A hidden admin button is not access control. Enforce authorization on the server and through database policies. Staff should only see the customer information needed for their role.

## 4. PAYHERE — ONLINE PAYMENT INTEGRATION

Inspect the current code and official PayHere integration documentation before implementation. Do not claim PayHere is integrated unless a real sandbox or live transaction flow has been tested.

### Customer-facing locations
1. Booking checkout: offer an explicit “Pay online with PayHere” option when enabled by the owner.
2. Membership purchase: allow a customer to pay for a membership plan online.
3. Optionally support payment of an outstanding balance later, using a secure server-created payment request.

### Required flow
- Create the payment request on the server using the correct merchant configuration.
- Use environment variables for merchant credentials and secrets. Never expose secrets in browser code, public environment variables, source control or logs.
- Use sandbox mode until the owner explicitly approves live mode and provides valid credentials.
- Validate order ID, expected amount, currency, merchant identity and payment status.
- Verify the PayHere notification signature/checksum using the official current specification.
- Process notifications idempotently. Duplicate callbacks must not create duplicate payments, bookings, membership activations or credit grants.
- Treat the browser return/redirect page as user experience only, not proof of payment.
- Only mark a payment successful after valid server-side verification.
- Store provider reference, internal payment ID, order ID, amount, currency, payment method, status and timestamps.
- Handle pending, successful, failed, cancelled, expired, refunded and disputed states as supported by the provider and project design.
- Never store card number or CVV.
- Do not automatically refund or capture live funds during testing.
- Record webhook/notification events safely without logging secrets or unnecessary personal data.

### Booking payment policy
- Support owner-configured full payment, deposit or pay-at-salon options.
- If a deposit is used, store total price, amount paid and outstanding balance separately.
- A verified deposit can confirm the booking only if that is the configured policy.
- Payment failure must not falsely confirm a booking.
- Release temporary slot holds after a configured timeout if payment is not completed.

### Membership payment policy
- Activate membership only after verified payment or an explicitly authorized admin-confirmed offline payment.
- Grant membership entitlements exactly once.
- Do not implement automatic recurring card charging unless the owner separately approves it and the provider/account supports it.
- Initially support manual monthly renewal if that is the selected business policy.

## 5. OFFLINE PAYMENTS, POS AND LANKAQR

These are separate from PayHere hosted online checkout.

Support recording:
- Cash
- Card paid at salon
- LANKAQR paid at salon
- Verified bank transfer, if enabled
- PayHere online payment

For every offline payment, record amount, method, date/time, staff member, reference where available, verification status and related booking/invoice/membership.

### LANKAQR workflow
- The actual merchant LANKAQR code must be supplied by the salon's bank/acquirer or approved payment provider.
- Store/display the owner-provided merchant QR asset securely as appropriate.
- At POS, staff selects LANKAQR, displays the merchant QR and enters the amount due.
- Customer scans using a supported banking app and pays.
- Staff verifies the transaction in the bank/merchant channel and records the verified transaction reference.
- Do not mark a payment as successful merely because the customer uploaded or displayed a screenshot.
- Do not generate a fake LANKAQR merchant code.
- Clearly distinguish “awaiting verification” from “verified/paid”.
- Prevent duplicate recording of the same transaction reference where possible.

### POS and balances
- Support full and partial payments.
- Calculate outstanding balance server-side.
- Prevent overpayment unless the owner explicitly allows credit balances.
- Maintain a payment ledger; do not overwrite historical payment records.
- Support corrections/refunds through auditable adjustment records and authorized roles.

## 6. MEMBERSHIP SYSTEM

The membership page currently appears to show “coming soon” while a member portal is accessible. Resolve this mismatch.

Implement or verify:
- Membership plans and their prices/validity.
- Configurable entitlements and included service quantities.
- Purchase flow with PayHere or approved offline payment.
- Activation only after verified payment.
- Unique membership number and digital membership card.
- Secure member lookup/login using OTP or another secure verification mechanism.
- Current plan, cycle dates, expiry, status and remaining entitlements.
- Manual renewal flow.
- Upgrade/downgrade rules if approved.
- Member booking using eligible credits.
- Additional paid services and member discounts where configured.

### Credit integrity
- Use an auditable append-only credit ledger.
- Grant credits once when a membership cycle activates.
- Reserve credits when a member booking is confirmed, according to the business policy.
- Redeem credits only when the service is completed.
- Release reservations after eligible cancellation.
- Do not restore expired or redeemed credits without an authorized adjustment.
- Handle simultaneous booking/redemption requests transactionally.
- Record every grant, reservation, redemption, release, expiry and manual adjustment.
- Never rely only on a mutable `remaining_credits` number without ledger history.
- Ensure a customer cannot use an entitlement not included in their active plan.

Do not assume proposed membership prices or benefits are final. Keep them owner-configurable and clearly mark draft data.

## 7. QR WALK-IN QUEUE — SEPARATE FROM PAYMENT QR

Implement a separate salon check-in QR feature:

1. Owner/admin configures a public queue check-in URL.
2. Generate a QR code containing only that public URL, not customer information, secrets or a predictable booking identifier.
3. Display/print this QR at the salon entrance or reception.
4. Customer scans it and opens a mobile-friendly RUKA queue page.
5. Customer selects service(s), optionally chooses a barber, enters required contact details and accepts the queue terms.
6. Server validates operating hours, service availability and queue capacity.
7. Create a queue entry with a unique reference and queue position.
8. Show an estimated wait as an estimate, not a guarantee.
9. Admin/staff can call next, mark arrived, start service, complete, cancel or mark no-show, subject to role permissions.
10. Recalculate positions and estimates when queue state changes.
11. Coordinate queue entries with scheduled appointments so walk-ins do not silently delay confirmed bookings.
12. Add rate limiting and abuse protection to public check-in.
13. Prevent duplicate queue entries and spam.
14. Make the QR destination configurable if the public route changes.

This QR is a website link for queue check-in. It is NOT a LANKAQR payment code and must not be described as one.

## 8. NOTIFICATIONS

Implement a reliable notification outbox or equivalent queued approach for:
- Booking confirmation
- Booking pending payment
- Payment success/failure
- Cancellation/reschedule
- Appointment reminders
- Membership activation/renewal/expiry
- Queue status changes where useful

Do not claim SMS or WhatsApp messages are sent unless the relevant provider is configured and delivery is confirmed. A WhatsApp click-to-chat link is customer-initiated and does not automatically confirm a booking. Obtain consent for marketing messages separately from transactional messages.

## 9. SECURITY, PRIVACY AND DATA QUALITY

- Review Supabase RLS for every exposed table.
- Verify server-side authorization for every privileged operation.
- Keep service-role and payment credentials server-only.
- Validate all input with the project's validation library.
- Add rate limits to OTP, booking, queue and public lookup endpoints.
- Avoid leaking whether a phone number has a membership/account through public responses.
- Keep customer style photos in private storage and require explicit consent.
- Use signed URLs or authorized access for private photos.
- Add audit logs for payment, booking, membership, staff and settings changes.
- Do not place personal information in QR payloads, public URLs, analytics events or logs.
- Do not use production customer data in development fixtures.
- Use migrations and backups appropriately; ask before destructive production operations.

## 10. TESTING — REQUIRED BEFORE MARKING A FEATURE DONE

Create or update automated tests appropriate to the existing stack.

At minimum test:
- Guest booking happy path.
- Invalid mobile number and invalid service.
- Service price/duration changed between page load and submission.
- Same barber overlapping appointment prevention.
- Two concurrent booking attempts for one slot.
- Barber unavailable, on break or on leave.
- Booking crossing closing time.
- Colombo timezone display and date boundaries.
- Booking cancellation and reschedule policy.
- PayHere invalid signature/checksum.
- PayHere wrong amount/currency/order ID.
- Duplicate PayHere callback.
- Payment failure does not activate membership.
- Successful payment activates exactly once.
- Offline LANKAQR payment remains unverified until staff verification.
- Duplicate offline transaction reference.
- Partial payment and balance calculation.
- Membership credit reservation, redemption, release and expiry.
- Concurrent credit redemption.
- Unauthorized staff/admin access.
- QR queue duplicate/rate-limit protection.
- Queue and scheduled appointment interaction.
- Private customer photo access restrictions.

Run the project's lint, typecheck, tests and production build. Report exact commands and results. Do not weaken tests or suppress errors just to get a green result.

## 11. GIT AND TASK WORKFLOW — MANDATORY

- Work on one dependency-ready task at a time.
- Follow the task files in `tasks/` and update `master_task.md`.
- Do not start a task if its dependencies are incomplete.
- Preserve existing uncommitted user changes.
- Never use `git add .` blindly. Stage only the intended files.
- Never commit `.env`, secrets, customer data, database dumps or private photos.
- Use a descriptive Conventional Commit for each independently verified task or meaningful subtask.
- After tests pass, commit and push immediately to the agreed development branch.
- Never force-push or rewrite shared history.
- If push fails, keep the local commit, record the error and report `PUSH FAILED`. Do not claim it was pushed.
- Do not deploy to production or enable live payments without explicit owner approval.
- Update `logs/progress.md`, `logs/decisions.md` and `logs/known_issues.md`.
- Stop after the current task and report before starting the next task.

### Completion report format
- Task number/title:
- Status: DONE / PARTIAL / BLOCKED
- What was implemented:
- Files and database objects changed:
- Tests run and exact results:
- Known issues:
- Commit hash/message:
- Branch:
- Push status:
- Owner approval needed:
- Next dependency-ready task:

## 12. EXECUTION ORDER

Use the existing task dependency plan. If the plan does not explicitly cover functional hardening, create a small set of linked tasks rather than mixing unrelated changes.

Recommended order:
1. Functional audit and reproducible bug list.
2. Database and domain integrity review.
3. Booking availability and concurrency fixes.
4. Guest booking and secure booking lookup.
5. Admin booking/staff/service operations.
6. Payment ledger and offline POS.
7. PayHere sandbox integration and callback verification.
8. Membership purchase and member authentication.
9. Membership credit ledger and redemption.
10. LANKAQR POS workflow.
11. QR walk-in queue.
12. Notifications.
13. Security review and end-to-end testing.
14. Production readiness review.

Do not start by polishing the UI. Do not rebuild the website from scratch. Do not claim completion based on screenshots.

## START NOW

Inspect the actual repository, read the task documentation and `devPrompt/`, and produce the functional audit first. Then implement only the first safe, dependency-ready task. Preserve the existing design. Verify the work, update the task records, commit and push it, and stop with a factual report.
