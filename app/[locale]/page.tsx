import type { Metadata } from "next";
import { getDictionary } from "@/lib/i18n/dictionary";
import type { SupportedLocale } from "@/lib/constants";
import { SALON_SEO_CONFIG } from "@/lib/seo/config";
import { formatBusinessHoursSummary } from "@/lib/business-hours";
import { getPublicCatalog } from "@/server/catalog/service";
import { getBusinessHours, getPublicBarbers } from "@/server/staff/service";
import { getPublicGallery } from "@/server/cms/service";
import { HomeExperience } from "@/components/public/home-experience";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const isSinhala = locale === "si";

  return {
    title: isSinhala
      ? "රුකා බාබර් | නවීන කොණ්ඩ කැපීම සහ රැවුල සත්කාරය - කොළඹ"
      : "RUKA BARBER | Premium Heritage Grooming - Colombo, Sri Lanka",
    description: isSinhala
      ? SALON_SEO_CONFIG.description_si
      : SALON_SEO_CONFIG.description_en,
    alternates: {
      canonical: `/${locale}`,
      languages: {
        en: "/en",
        si: "/si",
      },
    },
  };
}

export default async function LocalizedHomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = (await params) as { locale: SupportedLocale };
  const isSi = locale === "si";
  const { t } = getDictionary(locale);

  const [{ categories, services }, businessHours, barbers, gallery] = await Promise.all([
    getPublicCatalog(),
    getBusinessHours(),
    getPublicBarbers(),
    getPublicGallery(),
  ]);

  const featuredServices = services.filter((s) => s.is_active).slice(0, 4);
  const formattedHours = formatBusinessHoursSummary(businessHours, locale);

  return (
    <HomeExperience
      locale={locale}
      brandName={t("common", "brandName")}
      tagline={t("common", "tagline")}
      bookNowLabel={t("common", "bookNow")}
      viewServicesLabel={t("common", "viewServices")}
      heroTitle={
        isSi ? "පිරිමි සත්කාරයේ නව මුහුණුවර" : "Crafted for the Modern Sri Lankan Gentleman"
      }
      heroSubtitle={
        isSi
          ? "සාම්ප්‍රදායික සත්කාරය සහ නූතන නිරවද්‍ය කොණ්ඩ මෝස්තර එකට මුසු වූ කොළඹ ප්‍රමුඛතම බාබර් අත්දැකීම."
          : "Editorial barbershop craftsmanship blending traditional Sri Lankan hospitality with sharp contemporary hair design."
      }
      featuredServices={featuredServices}
      categories={categories}
      barbers={barbers}
      gallery={gallery}
      businessHours={businessHours}
      formattedHours={formattedHours}
      salonName={SALON_SEO_CONFIG.name}
      streetAddress={SALON_SEO_CONFIG.location.streetAddress}
      addressLocality={SALON_SEO_CONFIG.location.addressLocality}
    />
  );
}
