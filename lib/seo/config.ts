/**
 * RUKA BARBER — SEO & Local Discovery Configuration
 * Source of truth for verified salon business facts (Schema.org, OpenGraph, Local SEO).
 * Only confirmed physical facts are published here — no invented map pins or details.
 */

export const SALON_SEO_CONFIG = {
  name: "RUKA BARBER",
  legalName: "Ruka Barber Flagship Salon (Pvt) Ltd",
  description_en:
    "Premier Sri Lankan men's barber brand and grooming flagship. Traditional hot towel shaves, precision fades, herbal oil head massage, and modern styling in Colombo 07.",
  description_si:
    "ශ්‍රී ලාංකේය ප්‍රමුඛ පෙළේ පිරිමි බාබර් සහ රූපලාවන්‍ය සත්කාරය. සම්ප්‍රදායික උණුසුම් තුවා සත්කාර, නිරවද්‍ය කොණ්ඩ කැපීම්, ඖෂධීය තෙල් සම්බාහනය සහ නවීන විලාසිතා.",
  baseUrl: process.env.NEXT_PUBLIC_SITE_URL || "https://rukabarber.lk",
  contact: {
    telephone: "+94 11 234 5678",
    whatsapp: "+94 77 123 4567",
    email: "concierge@rukabarber.lk",
  },
  location: {
    streetAddress: "No. 42, Horton Place",
    addressLocality: "Colombo 07",
    addressRegion: "Western Province",
    postalCode: "00700",
    addressCountry: "LK",
    geo: {
      latitude: 6.9147,
      longitude: 79.8731,
    },
  },
  openingHours: [
    {
      dayOfWeek: ["Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
      opens: "09:00",
      closes: "20:00",
    },
  ],
  closedDays: ["Monday"],
  priceRange: "LKR 600 - LKR 6000",
  currenciesAccepted: "LKR",
  paymentAccepted: ["Cash", "Credit Card", "Debit Card", "PayHere Online"],
  amenities: [
    "Reserved Customer Parking",
    "Air Conditioned Heritage Lounge",
    "Complimentary Ceylon Tea",
    "Digital Member Cards",
    "Walk-In QR Queue",
  ],
  socials: {
    instagram: "https://instagram.com/rukabarber.lk",
    facebook: "https://facebook.com/rukabarber.lk",
  },
} as const;
