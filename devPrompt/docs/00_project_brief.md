# RUKA BARBER — Project Brief

## 1. Product vision

Create a premium, modern Sri Lankan men's barber brand with a visually distinctive bilingual website and a practical salon-management system. The platform should help customers discover services, understand prices, book a chosen barber, buy a membership, use included service credits and receive clear booking/payment information. Staff and owners need an operational dashboard for bookings, walk-ins, schedules, services, memberships and payments.

## 2. Product goals

1. Make it easy to book an appointment without forcing a customer account.
2. Reduce uncertainty around appointment times, queues, prices and barber availability.
3. Encourage repeat visits through clear, prepaid 30-day membership packages.
4. Let customers record haircut preferences so repeat visits are more consistent.
5. Give salon staff one source of truth for appointments, walk-ins, member benefits and payments.
6. Support Sinhala and English from the beginning, not as a later cosmetic translation.
7. Establish a fast, accessible and search-friendly public presence.

## 3. Users and roles

| Role | Primary capabilities |
|---|---|
| Visitor / guest | Browse services, team, gallery, packages, policies; create a guest booking; contact the salon |
| Customer / member | View bookings and membership status; book using eligible credits; manage style preferences; manage consents |
| Barber / staff | View assigned schedule and operationally necessary customer/booking details; update permitted booking statuses |
| Receptionist | Create walk-ins and bookings; check in customers; record approved payments; manage queue |
| Manager | Manage staff schedules, services, bookings, memberships and operational reports within assigned permissions |
| Owner / administrator | Full configuration, role management, finance oversight, audit logs, content and business settings |

Do not assume every staff member should see payment details, private notes or customer photos. Apply least privilege.

## 4. Public pages

- Home / brand landing page
- Services and service detail pages
- Barbers / team
- Membership plans and membership details
- Booking flow
- Gallery / work showcase
- About RUKA
- Contact, location and opening hours
- Booking and cancellation policy
- Membership terms
- Privacy notice and consent controls
- Optional customer/member portal

## 5. Main operational modules

- Authentication and role-based access
- Service categories, service pricing and duration
- Staff profiles, barber skills and availability schedules
- Holiday, break and closure management
- Appointment availability and conflict prevention
- Guest booking and member booking
- Walk-in creation and QR-based wait queue
- Membership plan configuration, purchase and cycle management
- Credit ledger and redemption/reservation workflow
- PayHere online payment and offline payment recording
- Deposits, balances, refunds and reconciliation
- Customer style profiles and consent-controlled reference photos
- Notifications and WhatsApp click-to-chat
- Content, gallery, promotions and review moderation
- Dashboard and reports
- Audit logs and business settings

## 6. Service catalogue — initial structure

The owner must confirm the final service list, descriptions, prices, tax treatment and durations before production launch.

| Category | Example services | Initial proposed prices (LKR) |
|---|---|---:|
| Haircuts | Classic men's haircut; skin fade; low/mid/high fade; scissor haircut; styling | 1,500–1,800 haircut; styling from 500 |
| Beard & shaving | Beard trim; beard shaping; clean shave; moustache trim | 300–900 |
| Head massage | Basic head massage; oil head massage | 700–1,000 |
| Hair wash | Hair wash | 400 |
| Facial & skincare | Face cleanup; basic facial; charcoal facial; eyebrow shaping | 400–3,500 |
| Hair coloring | Express color; grey coverage; fashion color; highlights | From 3,000; quote based on length/product |
| Hair treatments | Conditioning; deep conditioning; scalp/oil; repair/keratin | 1,800–3,500+ |
| Kids haircuts | Kids haircut | 1,000 |

All prices are configurable in the admin panel. Keep historical booking price snapshots so later price changes do not rewrite past transactions.

## 7. Membership concepts — proposed, not approved

| Plan | Proposed price / 30 days | Included entitlements |
|---|---:|---|
| RUKA ESSENTIAL | LKR 1,690 | 1 classic haircut, 1 hair wash |
| RUKA REGULAR | LKR 3,290 | 2 classic haircuts, 1 beard trim, 5% eligible add-on discount, early booking access |
| RUKA SIGNATURE | LKR 4,790 | 2 classic haircuts, 2 beard trims, 1 head massage, 1 hair wash, 10% eligible add-on discount, early booking access, preferred barber selection |

These proposed prices must be checked against actual staff time, consumables, overhead, payment charges and expected usage. The system must not hardcode them. Package entitlements and discounts must be editable and effective-dated.

### Membership rules for the first release

- 30-day validity cycle, with clearly shown start and end timestamps in `Asia/Colombo`.
- No automatic card renewal in the initial release; members renew manually.
- No family sharing or transferable credits.
- No unlimited haircut promises.
- Unused credits expire at cycle end unless an owner-approved written policy says otherwise.
- Members may make normal paid bookings after included credits are used.
- A credit is reserved when a booking is confirmed under the applicable policy, redeemed only when the service is completed, and released when an eligible cancellation occurs.
- Never alter a ledger history to correct a mistake; create a compensating ledger entry with actor and reason.

## 8. Booking policy — configurable defaults

Suggested starting defaults, not final policy:

- Require customer name and valid Sri Lankan mobile number; email optional.
- Account creation is optional for normal bookings.
- Allow multiple services in one booking and calculate total estimated duration.
- Select a preferred barber or any eligible available barber.
- 4-hour cancellation/reschedule cutoff, 10-minute late grace period, and reminder targets at 24 hours and 2 hours.
- No universal deposit for standard short appointments. Allow configurable deposits for long color/treatment services.
- A WhatsApp inquiry is not a confirmed booking until the system confirms it.

Owner must approve cancellation, late, no-show, deposit and refund policies before launch.

## 9. Visual identity

- Direction: modern Sri Lankan heritage barber, editorial and cinematic; not a generic salon template.
- Palette: Obsidian `#191714`, Ceylon Teak `#68442E`, Antique Brass `#B18A58`, Natural Sand `#C7B89C`, Forest Green `#343D32`, Warm Ivory `#E7DFD0`.
- Type: Manrope or equivalent for English interface; Playfair Display used sparingly for editorial headings; Noto Sans Sinhala for Sinhala text.
- Use timber, craft, mirror, metal, barber tools and architecture as restrained material references. Avoid stereotypical decorative national symbols and excessive gold.
- Human imagery must be genuinely Sri Lankan in context or commissioned/verified as Sri Lankan representation. Do not use generic foreign barber stock imagery.
- Admin UI prioritizes legibility, speed and clear operational states over cinematic effects.

## 10. Scope boundaries

### Initial launch focus

- Public bilingual site and service catalogue
- Admin and staff authentication/permissions
- Service and staff schedule management
- Reliable guest booking and admin booking operations
- Manual membership purchase/renewal and safe credit accounting
- PayHere one-time payments when merchant credentials and approval are ready
- Cash/card/QR/bank-transfer payment recording with staff verification
- Basic notification framework, WhatsApp click-to-chat
- Essential reports, audit trail, privacy controls and deployment monitoring

### Later or conditional enhancements

- Fully automated recurring payment collection
- WhatsApp Business API automation and paid SMS gateways
- Advanced loyalty/referral campaigns
- Advanced queue forecasting
- Extensive 3D scenes and high-cost visual effects
- Multi-branch / franchise support
- Native mobile applications

Do not build later-phase features into the critical booking path unless the owner approves the additional complexity.
