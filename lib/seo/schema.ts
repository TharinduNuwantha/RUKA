import { SALON_SEO_CONFIG } from "./config";
import type { Service } from "@/server/catalog/service";
import type { SupportedLocale } from "@/lib/constants";

/**
 * Generates Schema.org JSON-LD for the RUKA BARBER flagship salon.
 * Complies with Google Search rich results for LocalBusiness / Barbershop.
 */
export function generateBarbershopSchema(
  locale: SupportedLocale = "en",
  services: Service[] = []
) {
  const isSi = locale === "si";
  const baseUrl = SALON_SEO_CONFIG.baseUrl;

  return {
    "@context": "https://schema.org",
    "@type": ["Barbershop", "HealthAndBeautyBusiness"],
    "@id": `${baseUrl}#salon`,
    name: SALON_SEO_CONFIG.name,
    legalName: SALON_SEO_CONFIG.legalName,
    description: isSi ? SALON_SEO_CONFIG.description_si : SALON_SEO_CONFIG.description_en,
    url: `${baseUrl}/${locale}`,
    telephone: SALON_SEO_CONFIG.contact.telephone,
    email: SALON_SEO_CONFIG.contact.email,
    image: [
      `${baseUrl}/images/brand/ruka-flagship-facade.jpg`,
      `${baseUrl}/images/brand/ruka-barber-station.jpg`,
    ],
    priceRange: SALON_SEO_CONFIG.priceRange,
    currenciesAccepted: SALON_SEO_CONFIG.currenciesAccepted,
    paymentAccepted: SALON_SEO_CONFIG.paymentAccepted.join(", "),
    address: {
      "@type": "PostalAddress",
      streetAddress: SALON_SEO_CONFIG.location.streetAddress,
      addressLocality: SALON_SEO_CONFIG.location.addressLocality,
      addressRegion: SALON_SEO_CONFIG.location.addressRegion,
      postalCode: SALON_SEO_CONFIG.location.postalCode,
      addressCountry: SALON_SEO_CONFIG.location.addressCountry,
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: SALON_SEO_CONFIG.location.geo.latitude,
      longitude: SALON_SEO_CONFIG.location.geo.longitude,
    },
    openingHoursSpecification: SALON_SEO_CONFIG.openingHours.map((h) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: h.dayOfWeek,
      opens: h.opens,
      closes: h.closes,
    })),
    sameAs: [SALON_SEO_CONFIG.socials.instagram, SALON_SEO_CONFIG.socials.facebook],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: isSi ? "රුකා බාබර් සේවා නාමාවලිය" : "RUKA BARBER Grooming Services",
      itemListElement: services.map((s, index) => ({
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: isSi ? s.name_si : s.name_en,
          description: isSi ? s.description_si : s.description_en,
        },
        price: s.price_lkr,
        priceCurrency: "LKR",
        position: index + 1,
      })),
    },
  };
}

/**
 * Generates Schema.org BreadcrumbList for hierarchical SEO navigation.
 */
export function generateBreadcrumbSchema(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

/**
 * Generates Schema.org Service specification for individual service detail pages.
 */
export function generateServiceSchema(service: Service, locale: SupportedLocale = "en") {
  const isSi = locale === "si";
  const baseUrl = SALON_SEO_CONFIG.baseUrl;

  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: isSi ? service.name_si : service.name_en,
    description: isSi ? service.description_si : service.description_en,
    provider: {
      "@type": "Barbershop",
      name: SALON_SEO_CONFIG.name,
      url: `${baseUrl}/${locale}`,
      telephone: SALON_SEO_CONFIG.contact.telephone,
    },
    areaServed: {
      "@type": "AdministrativeArea",
      name: "Colombo, Western Province, Sri Lanka",
    },
    offers: {
      "@type": "Offer",
      price: service.price_lkr,
      priceCurrency: "LKR",
      availability: "https://schema.org/InStock",
      validFrom: service.created_at,
      url: `${baseUrl}/${locale}/book?service=${service.id}`,
    },
  };
}
