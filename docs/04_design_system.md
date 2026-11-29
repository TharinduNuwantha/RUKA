# Design System and UX Rules

## 1. Brand direction

RUKA BARBER should feel like a modern Sri Lankan heritage barber: confident, crafted, warm and premium. The design should combine barber craft and material details—timber, brushed metal, mirrors, paper, leather and carefully framed photography—without turning into a costume-like or stereotype-heavy theme.

## 2. Tokens

| Token | Hex | Use |
|---|---|---|
| Obsidian | `#191714` | Main dark backgrounds, footer, navigation |
| Ceylon Teak | `#68442E` | Wood-inspired surfaces and secondary emphasis |
| Antique Brass | `#B18A58` | Restrained accent, selected states, fine lines |
| Natural Sand | `#C7B89C` | Muted text and warm neutral surfaces |
| Forest Green | `#343D32` | Secondary accent / selected feature panels |
| Warm Ivory | `#E7DFD0` | Primary text on dark surfaces and light backgrounds |

Define semantic tokens (`background`, `surface`, `text`, `muted`, `border`, `accent`, `success`, `warning`, `danger`, `focus`) rather than applying raw hex codes in every component. Maintain WCAG contrast.

## 3. Typography

- English: Manrope or another high-legibility sans-serif for UI; Playfair Display may be used for a limited set of editorial headings.
- Sinhala: Noto Sans Sinhala or a verified equivalent with complete glyph coverage.
- Use real Sinhala copy, not phonetic English. Have a fluent reviewer verify final content.
- Test text expansion, line breaks, mixed Sinhala/English service names and mobile button widths.

## 4. Public website experience

- Mobile-first, editorial layouts, expressive typography and confident photography.
- Avoid defaulting every section to identical three-card grids.
- Use a clear booking call-to-action on all relevant pages.
- Service price, duration and “from” quote state must be explicit.
- Avoid fake customer counts, invented ratings, unverified awards or fabricated testimonials.
- Use genuine, licensed/commissioned assets. Human characters in photos/illustrations/3D must represent Sri Lankan people authentically; do not use generic foreign stock barber imagery.
- Avoid stereotypical national symbols or excessive gold decoration.

## 5. Admin experience

- Separate visual system from the public marketing site while preserving brand tokens.
- High information density is acceptable when hierarchy remains clear.
- Keep primary actions visible and destructive actions confirmed.
- Use tables or calendar views with clear status labels, filter persistence and keyboard operation.
- Never rely on color alone to communicate booking/payment/membership states.

## 6. Shared component inventory

Build/reuse: Button, IconButton, Link, Badge/Status, Card, Dialog, Sheet/Drawer, Tabs, Select, TextInput, PhoneInput, Textarea, DatePicker, TimeSlot, Calendar, PriceDisplay, DurationDisplay, ServicePicker, StaffPicker, BookingSummary, PaymentStatus, MembershipCreditBalance, DataTable, EmptyState, ErrorState, Skeleton, Toast, ConfirmDialog, LanguageSwitcher, WhatsAppContactLink.

## 7. Interaction states

Every data-driven screen/form needs loading, empty, validation-error, server-error, success and disabled states. Booking needs slot-unavailable recovery. Payment needs pending/verified/failed/cancelled states. Membership needs inactive/active/expired/insufficient-credit states.

## 8. Motion and 3D

Use subtle image reveals, restrained parallax and a few crafted page transitions. Respect reduced motion; do not animate every item. Three.js concepts may include scissors, barber tools, a mirror frame or barber pole, but avoid heavy scenes on low-powered mobile devices. Lazy-load scenes, pause when off-screen and supply a static fallback. No 3D dependency in the booking, membership or checkout path.

## 9. Accessibility and responsive behavior

- Semantic headings and landmarks.
- Keyboard accessible navigation, dialogs and calendars.
- Visible focus rings.
- Accessible error announcements and labels.
- Contrast checked in both themes if a light theme is added.
- Touch targets appropriate for phones.
- Forms remain usable at narrow widths and high zoom.
- Respect `prefers-reduced-motion` and avoid motion-sensitive effects.
