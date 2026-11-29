import type { SupportedLocale } from "@/lib/constants";

export const dictionary = {
  common: {
    brandName: { en: "RUKA BARBER", si: "රුකා බාබර්" },
    tagline: {
      en: "Heritage Grooming, Modern Precision",
      si: "සාම්ප්‍රදායික සත්කාරය, නූතන නිරවද්‍යතාවය",
    },
    location: { en: "Colombo, Sri Lanka", si: "කොළඹ, ශ්‍රී ලංකාව" },
    bookNow: { en: "Book Appointment", si: "වේලාවක් වෙන්කරවා ගන්න" },
    viewServices: { en: "View Services", si: "සේවාවන් බලන්න" },
    signIn: { en: "Sign In", si: "ඇතුල් වන්න" },
    myAccount: { en: "My Account", si: "මගේ ගිණුම" },
    admin: { en: "Staff & Admin", si: "කාර්ය මණ්ඩලය" },
    language: { en: "Language", si: "භාෂාව" },
    sinhala: { en: "සිංහල", si: "සිංහල" },
    english: { en: "English", si: "English" },
  },
  nav: {
    home: { en: "Home", si: "මුල් පිටුව" },
    services: { en: "Services", si: "සේවාවන්" },
    barbers: { en: "Barbers", si: "බාබර්වරුන්" },
    memberships: { en: "Memberships", si: "සාමාජිකත්ව" },
    gallery: { en: "Gallery", si: "ඡායාරූප" },
    about: { en: "About", si: "අප ගැන" },
    contact: { en: "Contact", si: "සම්බන්ධ වන්න" },
  },
  booking: {
    title: { en: "Select an Appointment", si: "වේලාවක් තෝරන්න" },
    selectService: { en: "1. Select Service", si: "1. සේවාව තෝරන්න" },
    selectBarber: { en: "2. Choose Barber", si: "2. බාබර්වරයා තෝරන්න" },
    selectTime: { en: "3. Choose Date & Time", si: "3. දිනය සහ වේලාව තෝරන්න" },
    details: { en: "4. Your Information", si: "4. ඔබගේ තොරතුරු" },
    confirmation: { en: "Booking Confirmation", si: "වෙන්කිරීම තහවුරු කිරීම" },
    anyBarber: { en: "Any Available Barber", si: "ඕනෑම බාබර්වරයෙක්" },
    duration: { en: "Duration", si: "කාලසීමාව" },
    price: { en: "Price", si: "මිල" },
    guestCheckout: { en: "Continue as Guest", si: "ආගන්තුකයෙකු ලෙස ඉදිරියට යන්න" },
    memberSignIn: { en: "Sign in with Membership", si: "සාමාජික ගිණුමෙන් ඇතුල් වන්න" },
  },
  footer: {
    rights: {
      en: "© 2026 RUKA BARBER. All rights reserved.",
      si: "© 2026 රුකා බාබර්. සියලුම හිමිකම් ඇවිරිණි.",
    },
    privacy: { en: "Privacy Policy", si: "පෞද්ගලිකත්ව ප්‍රතිපත්තිය" },
    terms: { en: "Terms of Service", si: "සේවා කොන්දේසි" },
    cancellation: { en: "Cancellation Policy", si: "අවලංගු කිරීමේ ප්‍රතිපත්තිය" },
  },
} as const;

export type DictionarySection = keyof typeof dictionary;

export function getDictionary(locale: SupportedLocale) {
  return {
    t: <S extends DictionarySection, K extends keyof (typeof dictionary)[S]>(
      section: S,
      key: K
    ): string => {
      const sectionObj = dictionary[section];
      if (!sectionObj) return `${String(section)}.${String(key)}`;
      const entry = sectionObj[key] as Record<string, string> | undefined;
      if (!entry) return `${String(section)}.${String(key)}`;
      const val = entry[locale] || entry.en;
      return val ?? `${String(section)}.${String(key)}`;
    },
  };
}
