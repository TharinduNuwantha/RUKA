# Security, Privacy and Operational Safety

## 1. Security principles

- Least privilege: deny access by default and grant only the actions required for each role.
- Validate all input on the server, including IDs, amounts, status transitions, dates and uploaded files.
- Enforce business rules in PostgreSQL transactions/server services, not only React components.
- Keep Supabase service-role keys, PayHere merchant secret and all provider secrets server-only.
- Never commit `.env`, credentials, private keys, real customer exports or production database dumps.
- Use parameterized queries/client libraries; do not build SQL by string concatenation.
- Rate-limit public booking, member lookup, login and payment-intent endpoints; add bot protection where needed.
- Use secure cookies/session handling and CSRF-safe mutation patterns supported by the framework.
- Sanitize/escape user-generated text when rendering; restrict rich-text features.
- Maintain audit history for role changes, price changes, payment actions and membership adjustments.

## 2. Supabase authorization

- Enable RLS for every table exposed through Data API.
- Define and test policies for anonymous, authenticated customer, staff, manager and owner roles.
- Customer access must be limited to their own records; guest booking lookup must use an unguessable reference plus an additional verification factor, not sequential IDs.
- Staff see only assigned/operational records and permitted fields.
- Financial records, private style photos, role administration and audit logs require explicit elevated authorization.
- Use carefully reviewed database functions for atomic transactions. If a `SECURITY DEFINER` function is needed, set a safe search path, schema-qualify objects, revoke unnecessary execute privileges and test privilege boundaries.

## 3. Payments

- Create server-side local payment intents and expected amounts.
- Verify PayHere checksum/signature exactly as documented and compare merchant/order/amount/currency against the local intent.
- Treat callbacks as untrusted until signature and expected values pass.
- Process callbacks idempotently; preserve event outcome and safe metadata.
- Do not activate membership from `return_url` or a browser message.
- Do not store card numbers, CVV or full card data.
- For offline LANKAQR/bank transfer, require staff verification; an uploaded screenshot is not authoritative settlement proof.

## 4. Customer privacy

Collect only name, mobile and optional email needed for the service. Separate operational messages from marketing consent. Record the version and time of consent. Do not send promotional WhatsApp/SMS without an appropriate opt-in. Provide a process to revoke communication preferences.

Style photos are private, optional and require explicit, recorded customer consent. Store in a private bucket, use short-lived signed URLs, restrict access, limit file types/sizes, remove EXIF where practical and support deletion. Never publish customer photos to the gallery without a separate release/consent.

## 5. Sri Lanka PDPA watch item

The Sri Lankan Data Protection Authority states that the Personal Data Protection Act, No. 9 of 2022 was amended by Act No. 22 of 2025, and that Gazette Extraordinary No. 2498/16 appoints 1 January 2027 for commencement of sections 2 and 3 and Parts I and III. The status of other parts may differ. Re-check the latest DPA notices and Gazette orders before launch and obtain suitable local legal guidance; do not claim that this software by itself makes the salon legally compliant.

## 6. Incident and recovery

- Keep secrets out of logs.
- Log security-relevant failures without exposing personal data.
- Define a process for suspected account compromise, leaked credentials, payment callback abuse, data exposure and loss of customer photos.
- Configure database backups and verify a restore in a non-production environment before launch.
- Document who can rotate secrets, disable a provider integration and take the site into maintenance mode.
