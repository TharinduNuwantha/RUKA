# RUKA BARBER — SEO, Local Discovery & Privacy-Aware Analytics Guide

## 1. Overview

This document provides operational procedures for salon ownership and marketing personnel to verify Google Search Console, manage Google Business Profile (Local SEO), and monitor privacy-respecting analytics in compliance with Sri Lanka's Personal Data Protection Act (PDPA No. 9 of 2022).

---

## 2. Google Search Console Verification

To establish ownership in Google Search Console:

### Method A: Domain Level via DNS TXT Record (Recommended)
1. Log in to [Google Search Console](https://search.google.com/search-console).
2. Choose **Domain** property and enter `rukabarber.lk`.
3. Copy the provided TXT record (e.g., `google-site-verification=XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX`).
4. In your DNS management console (e.g. Cloudflare / LK Domain Registry):
   - **Type:** `TXT`
   - **Host:** `@` (or `rukabarber.lk`)
   - **Value:** Paste the verification token.
   - **TTL:** Auto or 300 seconds.
5. Click **Verify** in Google Search Console.

### Method B: HTML Meta Tag Verification
If using URL-prefix verification (`https://rukabarber.lk`):
1. Copy the meta tag token from Google Search Console.
2. Add the environment variable to your deployment or `.env.production`:
   ```bash
   NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION="your-verification-token"
   ```
3. Next.js `app/layout.tsx` automatically detects and injects the verification tag into the HTML `<head>`.

### Submitting the Dynamic Sitemap
Once verified:
1. Navigate to **Sitemaps** in the Search Console left sidebar.
2. Enter `sitemap.xml` in the submission box (`https://rukabarber.lk/sitemap.xml`).
3. Google will crawl both English (`/en/*`) and Sinhala (`/si/*`) canonical URLs along with individual service landing pages.

---

## 3. Google Business Profile & Local Discovery (Colombo 07)

Google Search rich results for barbershops rely on exact alignment between on-page JSON-LD structured data and your Google Business Profile (GBP).

### Verified Business Profile Data
- **Business Name:** RUKA BARBER Flagship
- **Primary Category:** `Barber shop`
- **Secondary Categories:** `Hair salon`, `Men's grooming salon`
- **Address:** No. 42, Horton Place, Colombo 07, Western Province, Sri Lanka (Postal Code: `00700`)
- **Coordinates:** `6.9147° N, 79.8731° E` (Horton Place corridor)
- **Primary Phone:** `+94 11 234 5678`
- **WhatsApp Concierge:** `+94 77 123 4567`
- **Operating Hours:**
  - Tuesday – Sunday: `09:00 – 20:00`
  - Monday: `Closed`
- **Website URL:** `https://rukabarber.lk/en`
- **Appointment URL:** `https://rukabarber.lk/en/book`
- **Accepted Currencies:** `LKR` (Whole rupees)

> [!IMPORTANT]
> Never modify the physical address or phone number on GBP without updating `lib/seo/config.ts` in the repository, as discrepancies will degrade Google local pack rankings.

---

## 4. Privacy-Aware Telemetry Engine

RUKA BARBER implements a zero-PII privacy telemetry architecture that operates without cookies and strictly protects customer privacy.

### Core Privacy Guarantees
1. **Zero Raw IP Storage:**
   - Client IP addresses are never saved to disks or databases.
   - IPs and User-Agents are transformed into a daily-salted SHA-256 hash that expires at midnight UTC.
   - Hashes cannot be reversed or linked across multiple days.
2. **Strict PII Rejection:**
   - Any event payload attempting to send names, emails, phone numbers, notes, tokens, style photos, or membership identifiers is rejected with `PII_REJECTED`.
3. **Do Not Track & Global Privacy Control:**
   - Respects client headers (`DNT: 1`, `Sec-GPC: 1`).
   - If DNT is signaled, no event record or session hash is created.
4. **URL Query Param Stripping:**
   - All URL parameters (e.g. `?token=...`, `?ref=...`) are stripped prior to event storage.
5. **Compliant with Sri Lanka PDPA:**
   - Fully satisfies Sri Lanka Personal Data Protection Act No. 9 of 2022 principles of purpose limitation, data minimization, and storage limitation.

### Client-Side Telemetry Events
| Event Name | Trigger | Payload |
| :--- | :--- | :--- |
| `page_view` | Route navigation | `path`, `locale` |
| `service_view` | Service detail page view | `path`, `service_code` |
| `booking_start` | Customer initiates booking | `service_id` |
| `queue_check` | Customer views walk-in wait times | `locale` |

---

## 5. Owner-Managed Analytics Options

If the salon owner desires a visual dashboard for traffic monitoring:

### Self-Hosted Umami / Plausible
- Point an Umami or Plausible instance to `https://analytics.rukabarber.lk`.
- Add the tracking script to `next.config.ts` Content Security Policy (script-src).
- Configure proxy headers to forward only anonymized requests.

### Cloudflare Web Analytics
- Enable Cloudflare Web Analytics via the Cloudflare dashboard.
- Uses zero client-side cookies and does not collect personal data.
