# Official Technical and Regulatory References

Check these sources again when implementing the relevant task because API details, package versions, payment limits, fees and legal commencement orders can change.

## Next.js
- App Router: https://nextjs.org/docs/app
- Support policy: https://nextjs.org/support-policy

## Supabase
- Next.js quickstart: https://supabase.com/docs/guides/getting-started/quickstarts/nextjs
- SSR authentication: https://supabase.com/docs/guides/auth/server-side
- Row Level Security: https://supabase.com/docs/guides/database/postgres/row-level-security

## PayHere
- Checkout API: https://support.payhere.lk/api-%26-mobile-sdk/checkout-api
- Recurring billing: https://support.payhere.lk/recurring-billing
- Fees and plan limits: https://www.payhere.lk/fees/

## Sri Lanka data protection
- Data Protection Authority background and current implementation notices: https://www.dpa.gov.lk/Background
- DPA guidelines and legal documents: https://www.dpa.gov.lk/guidelines

## Notes captured on 29 November 2026
- Next.js official documentation reports the App Router as the current framework routing model and its support policy lists 16.x as Active LTS. Confirm the latest patch and Node.js compatibility during Task 2.
- Supabase's server-side auth guide recommends cookie-based sessions for SSR and currently labels `@supabase/ssr` beta. Isolate and pin the integration.
- PayHere's fee page currently shows Lite as no monthly fee, 3.30% processing, LKR 50,000 per-payment limit and LKR 200,000 monthly limit; the official page also describes paid plans. Confirm the real merchant account/contract before selecting a plan.
- PayHere Checkout API says payment status is sent to a server notification URL with checksum; return URL does not carry payment status. Verify the current official callback spec during implementation.
- The Sri Lankan DPA reports the 2025 Amendment and a Gazette setting 1 January 2027 for commencement of sections 2 and 3 and Parts I and III. Re-check later commencement orders before launch and obtain local legal guidance.
