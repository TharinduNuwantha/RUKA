# PayHere One-Time Checkout & Gateway Integration Guide

This document captures the official gateway configuration, security guidelines, fee structures, and merchant-domain approval checklist for **RUKA BARBER**.

---

## 1. Gateway Specifications & Credentials

| Setting | Sandbox Environment | Live Production Environment |
|---|---|---|
| **Base Checkout URL** | `https://sandbox.payhere.lk/pay/checkout` | `https://www.payhere.lk/pay/checkout` |
| **Merchant ID** | Set in `PAYHERE_MERCHANT_ID` (e.g. `1211111` for test) | Production Merchant ID from PayHere portal |
| **Merchant Secret** | Set in `PAYHERE_MERCHANT_SECRET` | Production Merchant Secret from PayHere portal |
| **Environment Variable** | `PAYHERE_MODE=sandbox` (Default) | `PAYHERE_MODE=live` (Requires explicit owner approval) |
| **Notify URL** | Public HTTPS endpoint e.g. `https://<domain>/api/payments/payhere/notify` | Public HTTPS endpoint on production domain |
| **Return URL** | `https://<domain>/payment/return` | `https://<domain>/payment/return` |
| **Cancel URL** | `https://<domain>/payment/cancel` | `https://<domain>/payment/cancel` |

---

## 2. Request Hash Generation Specification

PayHere Checkout requires an MD5 checksum generated strictly on the server:

```
hash = strtoupper(
    md5(
        merchant_id + 
        order_id + 
        number_format(amount, 2, '.', '') + 
        currency + 
        strtoupper(md5(merchant_secret))
    )
)
```

### Strict Security Constraints:
1. **Never Expose Secret:** `PAYHERE_MERCHANT_SECRET` must remain server-side. Never prefix with `NEXT_PUBLIC_` or output to client bundles or browser console.
2. **Strict Currency:** Currency must strictly be `LKR`. RUKA BARBER prices in whole rupees.
3. **Format Amount:** Amount must be formatted with exactly 2 decimal places (e.g. `1690.00`).
4. **Trusted Database Origin:** Amounts and items must be calculated from trusted database records on the server; client-submitted arbitrary amounts are strictly ignored.

---

## 3. Plan Tiers & Processing Fees Caution

PayHere offers different tiers (Lite, Plus, Premium).
- **PayHere Lite:** Standard starting plan with no monthly subscription fee and a ~3.30% processing fee per transaction.
- **PayHere Plus / Premium:** Feature monthly subscriptions and lower transaction fee tiers.
- **First Release Strategy:** The platform uses one-time membership purchases and manual renewals. It does not initiate automated recurring credit card debits without owner approval and appropriate merchant tier verification.

---

## 4. Merchant Domain Approval Checklist

Before requesting live activation from PayHere:

- [x] **SSL / HTTPS Active:** Entire website served over secure HTTPS.
- [x] **Authentic Sri Lankan Business Identity:** Domain and branding represent RUKA BARBER Colombo.
- [x] **Clear Pricing & Currency:** All catalog items display transparent whole-rupee prices in LKR.
- [x] **Published Policies:**
  - [x] Terms & Conditions published at `/cancellation`.
  - [x] Privacy Policy published at `/privacy` with Sri Lankan PDPA compliance notice.
  - [x] Contact Details published at `/contact` (Phone, WhatsApp hotline, Salon location).
- [x] **Server Webhook Reachability:** Staging/Production webhook endpoint `/api/payments/payhere/notify` is publicly reachable.
- [x] **Authoritative Verification:** Front-end `/payment/return` polls server state and does not treat redirection as settlement proof.
