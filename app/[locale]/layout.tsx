import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SUPPORTED_LOCALES, type SupportedLocale } from "@/lib/constants";
import {
  PublicHeader,
  PublicFooter,
  MobileBookBar,
  SmoothScrollProvider,
} from "@/components/public";
import { PrivacyTracker } from "@/components/analytics/privacy-tracker";
import { CookieConsent } from "@/components/analytics/cookie-consent";
import { generateBarbershopSchema } from "@/lib/seo/schema";
import { BASELINE_SERVICES } from "@/server/catalog/service";
import { SALON_SEO_CONFIG } from "@/lib/seo/config";
import { getBusinessHours } from "@/server/staff/service";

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
  const [barbershopSchema, businessHours] = await Promise.all([
    Promise.resolve(generateBarbershopSchema(typedLocale, BASELINE_SERVICES)),
    getBusinessHours(),
  ]);

  return (
    <div lang={locale} className="flex min-h-screen flex-col bg-[var(--ebony)] text-[var(--ivory)]">
      {/* WCAG 2.1 AA Skip Link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[70] focus:rounded-sm gold-gradient-bg focus:px-4 focus:py-2 focus:font-semibold focus:text-[#120D09] focus:shadow-lg focus:outline-none"
      >
        {typedLocale === "si" ? "ප්‍රධාන අන්තර්ගතයට යන්න" : "Skip to main content"}
      </a>

      {/* Schema.org Barbershop JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(barbershopSchema) }}
      />

      <PublicHeader locale={typedLocale} />
      <main id="main-content" className="flex-1">
        <SmoothScrollProvider>{children}</SmoothScrollProvider>
      </main>
      <PublicFooter locale={typedLocale} businessHours={businessHours} />
      <MobileBookBar locale={typedLocale} />

      {/* Zero-PII Telemetry & Consent Banner */}
      <PrivacyTracker locale={typedLocale} />
      <CookieConsent locale={typedLocale} />
    </div>
  );
}
