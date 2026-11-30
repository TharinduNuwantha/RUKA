import type { Metadata } from "next";
import Link from "next/link";
import { getDictionary } from "@/lib/i18n/dictionary";
import { formatLKR, formatDateTime } from "@/lib/formatters";
import type { SupportedLocale } from "@/lib/constants";
import {
  Button,
  LanguageSwitcher,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui";
import { HeroVisualSlot } from "@/components/visuals/hero-visual-slot";
import { MotionReveal } from "@/components/visuals/motion-reveal";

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
      ? "කොළඹ පිහිටි ප්‍රමුඛ පෙළේ ශ්‍රී ලාංකේය පිරිමි රූපලාවන්‍යාගාරය. නිරවද්‍ය කොණ්ඩ කැපීම්, රැවුල හැඩගැන්වීම සහ සාම්ප්‍රදායික තෙල් සත්කාර."
      : "Premium Sri Lankan men's grooming brand and barbershop in Colombo. Precision cuts, bespoke beard grooming, and traditional herbal treatments.",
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
  const { t } = getDictionary(locale);

  const sampleDate = "2026-11-29T10:00:00.000Z";

  return (
    <main className="min-h-screen px-4 py-8 max-w-5xl mx-auto flex flex-col justify-between">
      {/* Top Bar with Locale Switcher & Brand */}
      <header className="flex items-center justify-between border-b border-[var(--border)] pb-4">
        <div>
          <span className="text-[10px] tracking-[0.25em] uppercase text-[var(--accent)] font-semibold">
            {t("common", "location")}
          </span>
          <h2 className="text-xl font-heading font-semibold text-[var(--text-primary)]">
            {t("common", "brandName")}
          </h2>
        </div>
        <LanguageSwitcher currentLocale={locale} />
      </header>

      {/* Hero Section */}
      <section className="py-16 text-center">
        <HeroVisualSlot />
        <MotionReveal>
          <p className="text-xs uppercase tracking-[0.3em] text-[var(--text-muted)]">
            {t("common", "tagline")}
          </p>
          <h1 className="mt-4 text-4xl sm:text-5xl font-heading font-semibold text-[var(--text-primary)] leading-tight">
            {locale === "si" ? "පිරිමි සත්කාරයේ නව මුහුණුවර" : "Crafted for the Modern Sri Lankan Gentleman"}
          </h1>
          <p className="mt-4 max-w-xl mx-auto text-sm text-[var(--text-muted)] leading-relaxed">
            {locale === "si"
              ? "සාම්ප්‍රදායික සත්කාරය සහ නූතන නිරවද්‍ය කොණ්ඩ මෝස්තර එකට මුසු වූ කොළඹ ප්‍රමුඛතම බාබර් අත්දැකීම."
              : "Editorial barbershop craftsmanship blending traditional hospitality with sharp contemporary hair design."}
          </p>
        </MotionReveal>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Button size="lg" variant="primary">
            {t("common", "bookNow")}
          </Button>
          <Link href={`/${locale}/services`}>
            <Button size="lg" variant="outline">
              {t("common", "viewServices")}
            </Button>
          </Link>
        </div>
      </section>

      {/* Locale Formatting Showcase Cards */}
      <section className="grid gap-4 md:grid-cols-2 my-8">
        <Card>
          <CardHeader>
            <CardTitle>
              {locale === "si" ? "මිල ගණන් නිරූපණය (LKR)" : "LKR Currency Formatting"}
            </CardTitle>
            <CardDescription>
              {locale === "si" ? "සම්පූර්ණ රුපියල් වලින් පමණි" : "Consistent whole-rupee formatting"}
            </CardDescription>
          </CardHeader>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between border-b border-[var(--border)] py-1.5">
              <span>{locale === "si" ? "ක්ලැසික් කොණ්ඩ කැපීම" : "Classic Haircut"}</span>
              <span className="font-semibold text-[var(--accent)]">{formatLKR(1500, locale)}</span>
            </div>
            <div className="flex justify-between border-b border-[var(--border)] py-1.5">
              <span>{locale === "si" ? "ස්කින් ෆේඩ්" : "Skin Fade"}</span>
              <span className="font-semibold text-[var(--accent)]">{formatLKR(1800, locale)}</span>
            </div>
            <div className="flex justify-between py-1.5">
              <span>{locale === "si" ? "රුකා රෙගියුලර් සාමාජිකත්වය" : "RUKA Regular Plan"}</span>
              <span className="font-semibold text-[var(--accent)]">{formatLKR(3290, locale)}</span>
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>
              {locale === "si" ? "දිනය සහ වේලාව (Asia/Colombo)" : "Colombo Timezone Formatting"}
            </CardTitle>
            <CardDescription>
              {locale === "si"
                ? "දේශීය ශ්‍රී ලංකා වේලාව"
                : "Guaranteed Asia/Colombo timestamp presentation"}
            </CardDescription>
          </CardHeader>
          <div className="space-y-3 text-sm">
            <div>
              <span className="text-xs text-[var(--text-muted)] block">
                {locale === "si" ? "වෙන්කළ වේලාව:" : "Sample Appointment:"}
              </span>
              <span className="font-medium">{formatDateTime(sampleDate, { locale })}</span>
            </div>
            <div>
              <span className="text-xs text-[var(--text-muted)] block">
                {locale === "si" ? "සැලෝන් මෙහෙයුම් වේලාවන්:" : "Salon Hours:"}
              </span>
              <span className="font-medium">
                {locale === "si"
                  ? "අඟහරුවාදා - ඉරිදා: පෙ.ව. 09:00 - ප.ව. 08:00"
                  : "Tuesday – Sunday: 09:00 AM – 08:00 PM"}
              </span>
            </div>
          </div>
        </Card>
      </section>

      {/* Footer */}
      <footer className="border-t border-[var(--border)] pt-6 mt-12 flex flex-col sm:flex-row items-center justify-between text-xs text-[var(--text-muted)] gap-4">
        <p>{t("footer", "rights")}</p>
        <div className="flex gap-4">
          <Link href={`/${locale}/privacy`} className="hover:text-[var(--text-primary)]">
            {t("footer", "privacy")}
          </Link>
          <Link href={`/${locale}/terms`} className="hover:text-[var(--text-primary)]">
            {t("footer", "terms")}
          </Link>
        </div>
      </footer>
    </main>
  );
}
