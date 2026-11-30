# RUKA BARBER — Production Operations Runbook & Deployment Guide

## 1. System Overview & Architecture

RUKA BARBER is built on Next.js 16 (App Router + Server Components + Route Handlers), Supabase PostgreSQL with Row Level Security (RLS), and PayHere (Sri Lanka payment gateway).

- **Primary Domain:** `https://rukabarber.lk`
- **Staging Domain:** `https://staging.rukabarber.lk`
- **Timezone:** `Asia/Colombo` (UTC+05:30)
- **Currency:** `LKR` (Whole rupees)
- **Locales:** English (`/en`), Sinhala (`/si`)

---

## 2. Environment Configuration Matrix

| Environment Variable | Local Development | Staging Environment | Production Environment | Purpose / Security Guard |
| :--- | :--- | :--- | :--- | :--- |
| `NODE_ENV` | `development` | `production` | `production` | Framework optimizations |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` | `https://staging.rukabarber.lk` | `https://rukabarber.lk` | Canonical URLs & OpenGraph |
| `NEXT_PUBLIC_SUPABASE_URL` | Local / Dev URL | Staging Project URL | Production Project URL | Public Supabase endpoint |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Dev Anon Key | Staging Anon Key | Production Anon Key | Client browser auth |
| `SUPABASE_SERVICE_ROLE_KEY` | Dev Service Key | Staging Service Key | **Production Service Key** | **Strictly Server-Only!** |
| `PAYHERE_MODE` | `sandbox` | `sandbox` | `live` (Requires Owner Sign-off) | Payment gateway environment |
| `PAYHERE_MERCHANT_ID` | `1211111` (Sandbox) | Staging Sandbox ID | Verified Live Merchant ID | Official PayHere ID |
| `PAYHERE_MERCHANT_SECRET` | Sandbox Secret | Staging Sandbox Secret | **Live Merchant Secret** | **Strictly Server-Only!** |
| `MAINTENANCE_MODE` | `false` | `false` | `false` (Toggle to `true` during updates) | Graceful maintenance banner |

> [!CAUTION]
> Never copy or reuse Sandbox credentials (`4T0pS3cr3tM3rch4nt`) in production. The system will throw `EnvValidationError` and block deployment if sandbox credentials are detected in production.

---

## 3. Database Migration Sequence

All database migrations must be applied sequentially. In Supabase, migrations are committed in `supabase/migrations/`:

| Step | Migration File | Description & Entities Created |
| :---: | :--- | :--- |
| **01** | `20261129000001_core_schema.sql` | `profiles`, `customers`, `service_categories`, `services`, `staff`, `business_hours`, `staff_schedules` |
| **02** | `20261129000002_bookings_schema.sql` | `bookings`, `booking_items`, `booking_events`, availability slot functions |
| **03** | `20261129000003_notifications_schema.sql` | `notification_outbox`, `notification_attempts` |
| **04** | `20261129000004_membership_schema.sql` | `membership_plans`, `membership_entitlements`, `customer_memberships`, `membership_cycles`, `membership_credit_ledger` |
| **05** | `20261129000005_payments_schema.sql` | `payment_intents`, `payments`, `payment_events` |
| **06** | `20261130000006_pos_and_refunds_schema.sql` | `pos_receipts`, `pos_payment_entries`, `refund_records` |
| **07** | `20261130000007_walkin_queue_schema.sql` | `queue_config`, `walkin_queue_entries`, `walkin_queue_events` |
| **08** | `20261130000008_style_profiles_schema.sql` | `customer_style_profiles`, `customer_reference_photos`, `photo_access_logs` |
| **09** | `20261130000009_cms_gallery_promotions_reviews_schema.sql` | `cms_sections`, `gallery_items`, `promotions`, `customer_reviews` |

### Migration Command (Supabase CLI)
```bash
# Link project to Supabase
supabase link --project-ref <your-production-ref>

# Apply pending migrations
supabase db push
```

---

## 4. Backup & Disaster Recovery Rehearsal (SOP)

### Automated Daily Snapshots
Supabase provides automated daily backups with 7-day retention (or 30-day on Pro plans) and Point-in-Time Recovery (PITR).

### Manual Logical Backup (Before major schema changes)
```bash
# Export schema and data (redacting secrets)
pg_dump -h db.<ref>.supabase.co -U postgres -d postgres -F c -b -v -f ruka_backup_$(date +%Y%m%d).dump
```

### Restore Rehearsal Procedure (Non-Production Validation)
1. Provision a clean staging Supabase database or local PostgreSQL instance.
2. Execute restore command:
   ```bash
   pg_restore -h localhost -p 54322 -U postgres -d postgres -v ruka_backup_YYYYMMDD.dump
   ```
3. Run the automated test suite against the restored database:
   ```bash
   npm test
   ```
4. Verify record counts for `bookings`, `membership_credit_ledger`, and `pos_receipts`.

---

## 5. PayHere Live Merchant Activation Protocol

Before switching `PAYHERE_MODE=live`:

1. **Owner Approval:** Obtain recorded sign-off from the salon owner.
2. **Domain Whitelisting:**
   - Log in to the [PayHere Merchant Portal](https://www.payhere.lk).
   - Navigate to **Settings > Domains and Credentials**.
   - Add production domain: `https://rukabarber.lk`.
3. **Webhook Callback Verification:**
   - Verify Notify URL: `https://rukabarber.lk/api/payments/payhere/notify`.
   - Verify Return URL: `https://rukabarber.lk/en/payment/return`.
   - Verify Cancel URL: `https://rukabarber.lk/en/payment/cancel`.
4. **Secret Injection:**
   - Add `PAYHERE_MODE="live"`.
   - Add `PAYHERE_MERCHANT_ID="<verified-live-id>"`.
   - Add `PAYHERE_MERCHANT_SECRET="<verified-live-secret>"`.
5. **Live Smoke Test:**
   - Process one live LKR 600 transaction (e.g. Beard Trim or test plan).
   - Confirm callback receives status `2`, verifies MD5 signature, and settles in POS reconciliation.

---

## 6. Health Check, Monitoring & Incident Response

### Automated Health Endpoint
Monitor `https://rukabarber.lk/api/health` with UptimeRobot, Datadog, or BetterStack every 60 seconds:
- **Expected Status:** HTTP `200 OK`
- **Payload Verification:** `ok: true`, `status: "healthy"`, `currency: "LKR"`, `timezone: "Asia/Colombo"`.

### Incident Severity Tiers
| Tier | Description | Immediate Action | Escalation Target |
| :--- | :--- | :--- | :--- |
| **P1 — Critical** | Database down, double booking occurring, or PayHere webhook forgery | Activate `MAINTENANCE_MODE="true"`, rollback commit | Tech Lead & Owner |
| **P2 — High** | POS receipt printer offline or SMS outbox delayed > 5 mins | Switch to manual receipt mode, inspect notification retry table | Salon Manager |
| **P3 — Low** | Cosmetic visual defect, 3D WebGL fallback triggered | Log to known issues, schedule fix in next sprint | Frontend Engineer |

---

## 7. Emergency Maintenance Mode

To enable maintenance mode during emergency upgrades:
1. Set hosting environment variable `MAINTENANCE_MODE="true"`.
2. Redeploy or restart instance.
3. Visitors receive an editorial Sri Lankan heritage maintenance notice with direct WhatsApp concierge telephone access (`+94 77 123 4567`).
