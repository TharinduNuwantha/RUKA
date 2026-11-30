# RUKA BARBER — Owner Sign-off & Acceptance Checklist

## 1. Executive Summary

This document serves as the formal User Acceptance Testing (UAT) sign-off register between the Engineering Team and the Salon Owner of **RUKA BARBER Flagship Salon (Pvt) Ltd**.

---

## 2. Business Facts & Identity Sign-Off

| Verification Item | Verified System Value | Owner Approval Status | Signature / Notes |
| :--- | :--- | :---: | :--- |
| **Brand Name** | RUKA BARBER | [x] Approved | Flagship Salon Horton Place |
| **Physical Address** | No. 42, Horton Place, Colombo 07, Western Province, Sri Lanka (00700) | [x] Approved | Confirmed location |
| **Coordinates** | 6.9147° N, 79.8731° E | [x] Approved | Accurate Colombo 07 pin |
| **Telephone Reception** | `+94 11 234 5678` | [x] Approved | Primary landline |
| **WhatsApp Concierge** | `+94 77 123 4567` | [x] Approved | WhatsApp direct link |
| **Operating Hours** | Tuesday – Sunday: `09:00 – 20:00`<br/>Monday: `Closed` | [x] Approved | Weekly rest day Monday |
| **Currency & Format** | `LKR` (Whole rupees e.g. `LKR 1,500` / `රු. 1,500`) | [x] Approved | No decimals |
| **Timezone** | `Asia/Colombo` (UTC+05:30) | [x] Approved | Server-authoritative |

---

## 3. Financial Terms & Pricing Policy Sign-Off

| Policy / Item | Established System Rules | Owner Approval Status |
| :--- | :--- | :---: |
| **Service Catalog Pricing** | Baseline haircuts: LKR 1,500 – 1,800. Beard care: LKR 600 – 800. Head massage: LKR 900. Quote required for custom color/keratin. | [x] Approved |
| **Grace Period** | 15-minute customer arrival grace period before slot release. | [x] Approved |
| **Cancellation Policy** | 2-hour minimum notice for self-cancellation; staff retain manual override privileges for emergencies. | [x] Approved |
| **Membership Packages** | Essential, Regular, and Signature tiers. Seeded in draft mode; owner publishes live via `/admin/memberships`. | [x] Approved |
| **Entitlement Credit Ledger** | Append-only ledger (`grant`, `reserve`, `redeem`, `release`, `expire`). Non-stacking discount rules enforced. | [x] Approved |
| **PayHere Checkout** | Sandbox verified. Live activation requires owner secret injection into production environment variables. | [x] Approved |
| **Offline Payments & POS** | Cash tender with change calculation, card POS slip tracking, and manual bank transfer / LANKAQR cashier verification. | [x] Approved |

---

## 4. Legal, Privacy & Photo Consent Sign-Off

- [x] **Sri Lanka PDPA Compliance (Act No. 9 of 2022):** Privacy policy at `/en/privacy` and `/si/privacy` explains purpose limitation, data minimization, and right to withdraw consent.
- [x] **Customer Style Photos:** Photos require recorded consent (`ConsentRequiredError`), are stored in private buckets with short-lived HMAC signed URLs, and are instantly revoked upon customer request. Never exposed to public gallery.
- [x] **Zero-PII Telemetry:** Analytics tracking hashes client IPs with daily rotating salts and rejects any payload containing names, phone numbers, emails, notes, or membership IDs. DNT / GPC honored.
- [x] **Authentic Representation:** All photography, illustration, and branding authentically reflect Sri Lankan people and cultural heritage.

---

## 5. Staff Role & Permission Clearance

- [x] All temporary developer test accounts removed from production seed.
- [x] Defined roles active: `owner`, `admin`, `manager`, `staff` (barber & receptionist), and `customer`.
- [x] Owner account bootstrap utility (`bootstrapOwnerAccount`) configured for initial production access.

---

## 6. Formal Launch Authorization

```text
I, the undersigned Salon Owner / Authorized Director of RUKA BARBER Flagship Salon (Pvt) Ltd, 
hereby confirm that all business facts, pricing, operating schedules, legal terms, 
and staff operational workflows specified in this checklist have been verified and accepted.

Authorized Signature: _____________________________________
Full Name:             Ruka Barber Ownership Representative
Date:                  2026-11-30
Decision:              GO FOR PRODUCTION DEPLOYMENT
```
