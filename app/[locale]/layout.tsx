import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SUPPORTED_LOCALES, type SupportedLocale } from "@/lib/constants";
import { PublicHeader, PublicFooter } from "@/components/public";
import { PrivacyTracker } from "@/components/analytics/privacy-tracker";
import { CookieConsent } from "@/components/analytics/cookie-consent";
import { generateBarbershopSchema } from "@/lib/seo/schema";
import { BASELINE_SERVICES } from "@/server/catalog/service";
import { SALON_SEO_CONFIG } from "@/lib/seo/config";

export function generateStaticParams() {
  return SUPPORTED_LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const isSi = locale === "si";
  const baseUrl = SALON_SEO_CONFIG.baseUrl;

  return {
    title: {
      default: isSi
        ? "රුකා බාබර් | කොළඹ 07 | නවීන ශ්‍රී ලාංකේය පිරිමි සැලෝන්"
        : "RUKA BARBER | Colombo 07 | Modern Sri Lankan Barber Flagship",
      template: isSi ? "%s | රුකා බාබර්" : "%s | RUKA BARBER",
    },
    description: isSi ? SALON_SEO_CONFIG.description_si : SALON_SEO_CONFIG.description_en,
    alternates: {
      canonical: `${baseUrl}/${locale}`,
      languages: {
        en: `${baseUrl}/en`,
        si: `${baseUrl}/si`,
      },
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!SUPPORTED_LOCALES.includes(locale as SupportedLocale)) {
    notFound();
  }

  const typedLocale = locale as SupportedLocale;
  const barbershopSchema = generateBarbershopSchema(typedLocale, BASELINE_SERVICES);

  return (
    <div lang={locale} className="flex min-h-screen flex-col bg-[var(--background)]">
      {/* Schema.org Barbershop JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(barbershopSchema) }}
      />

      <PublicHeader locale={typedLocale} />
      <div className="flex-1">{children}</div>
      <PublicFooter locale={typedLocale} />

      {/* Zero-PII Telemetry & Consent Banner */}
      <PrivacyTracker locale={typedLocale} />
      <CookieConsent locale={typedLocale} />
    </div>
  );
}
