# External Integrations and Provider Decisions

## 1. PayHere — initial one-time checkout

PayHere is the proposed online gateway. Implement a provider adapter so payment-domain logic does not depend on PayHere's request field names.

### Required flow

1. Server creates a local order/payment intent with fixed amount, currency and purpose.
2. Server validates customer/order data and creates the PayHere checkout form payload and request hash according to current official documentation.
3. Browser is redirected to PayHere sandbox/live checkout as configured.
4. PayHere sends an `application/x-www-form-urlencoded` server callback to `notify_url`.
5. Server verifies the documented MD5 signature/checksum, merchant, order, amount, currency and status, then deduplicates and updates state atomically.
6. The browser return page polls/reads the local payment status. It does not treat the redirect as proof of payment.

### Environment values

Use server-only variables such as `PAYHERE_MODE`, `PAYHERE_MERCHANT_ID`, `PAYHERE_MERCHANT_SECRET`, `PAYHERE_NOTIFY_URL`, `PAYHERE_RETURN_URL` and `PAYHERE_CANCEL_URL`. Never place the merchant secret in a `NEXT_PUBLIC_` variable.

### Plan / fee caution

The official PayHere fee page currently displays Lite as no monthly fee with a 3.30% processing fee, per-payment and monthly limits, and one-time payment availability. Plus and Premium have different subscription fees, processing fees and limits. Fees and feature access can change and may vary by merchant agreement. The owner must verify the current account dashboard and written agreement before selecting a plan or publishing any customer-facing fee.

The first release should use one-time membership purchases and manual renewal. Do not assume the Lite plan supports automated recurring card charging. If recurring billing is later approved, treat it as a separate consent, cancellation, failure-retry and plan-feasibility project.

### Testing constraint

PayHere documentation states the notification URL must be publicly accessible and that notification parameters are not sent to `return_url`. Localhost-only testing is insufficient for the real callback; use the PayHere sandbox and a secured public staging URL.

## 2. WhatsApp

Initial implementation: customer-initiated click-to-chat with a prefilled message containing service/date/time or booking reference when appropriate. Encode text safely and do not include sensitive member data. A WhatsApp message is an inquiry, not confirmation.

Do not implement unofficial WhatsApp scraping or personal-account automation. WhatsApp Business API is a later integration requiring a legitimate business setup, approved templates/provider and opt-in.

## 3. Email and SMS

Create a provider-neutral notification adapter and durable outbox. Select the actual email/SMS vendor only after the owner confirms budget, sender identity, local delivery coverage, data-processing terms and API credentials. Missing credentials must result in a clearly visible “not configured” state, not fake success.

## 4. Analytics

Use privacy-conscious, consent-aware analytics only after deciding what data is needed. Do not place customer phone numbers, emails, booking notes, style preferences or membership identifiers in analytics events or URLs.

## 5. Storage

Use a public asset bucket for approved website images only. Customer style photos remain private and must be accessed through server-authorized signed URLs.
