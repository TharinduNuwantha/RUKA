import type { Metadata } from "next";
import Link from "next/link";
import { getDictionary } from "@/lib/i18n/dictionary";
import { formatLKR, formatDuration } from "@/lib/formatters";
import type { SupportedLocale } from "@/lib/constants";
import { SALON_SEO_CONFIG } from "@/lib/seo/config";
import { formatBusinessHoursSummary } from "@/lib/business-hours";
import { getPublicCatalog } from "@/server/catalog/service";
import { getBusinessHours } from "@/server/staff/service";
import {
  Button,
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

  const [{ services }, businessHours] = await Promise.all([
    getPublicCatalog(),
    getBusinessHours(),
  ]);

  const featuredServices = services.filter((s) => s.is_active).slice(0, 4);
  const formattedHours = formatBusinessHoursSummary(businessHours, locale);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 flex flex-col gap-12">
      {/* Editorial Hero Section */}
      <section className="py-10 sm:py-16 text-center">
        <HeroVisualSlot />
        <MotionReveal>
          <p className="text-xs uppercase tracking-[0.3em] text-[var(--accent)] font-semibold">
            {t("common", "tagline")}
          </p>
          <h1 className="mt-4 text-4xl sm:text-5xl font-heading font-semibold text-[var(--text-primary)] leading-tight">
            {isSi ? "පිරිමි සත්කාරයේ නව මුහුණුවර" : "Crafted for the Modern Sri Lankan Gentleman"}
          </h1>
          <p className="mt-4 max-w-xl mx-auto text-sm text-[var(--text-muted)] leading-relaxed">
            {isSi
              ? "සාම්ප්‍රදායික සත්කාරය සහ නූතන නිරවද්‍ය කොණ්ඩ මෝස්තර එකට මුසු වූ කොළඹ ප්‍රමුඛතම බාබර් අත්දැකීම."
              : "Editorial barbershop craftsmanship blending traditional Sri Lankan hospitality with sharp contemporary hair design."}
          </p>
        </MotionReveal>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Link href={`/${locale}/book`}>
            <Button size="lg" variant="primary">
              {t("common", "bookNow")}
            </Button>
          </Link>
          <Link href={`/${locale}/services`}>
            <Button size="lg" variant="outline">
              {t("common", "viewServices")}
            </Button>
          </Link>
        </div>
      </section>

      {/* Authoritative Signature Services & Flagship Details */}
      <section className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>
              {isSi ? "ප්‍රධාන සේවා මෙනුව" : "Signature Services"}
            </CardTitle>
            <CardDescription>
              {isSi
                ? "පළපුරුදු ශිල්පීන් වෙතින් නිවැරදි මිල ගණන් යටතේ"
                : "Transparent LKR pricing with personalized consultation"}
            </CardDescription>
          </CardHeader>
          <div className="space-y-2.5 text-sm">
            {featuredServices.map((svc, idx) => (
              <div
                key={svc.id}
                className={`flex items-center justify-between py-1.5 ${
                  idx < featuredServices.length - 1 ? "border-b border-[var(--border)]" : ""
                }`}
              >
                <div>
                  <span className="font-medium text-[var(--text-primary)] block">
                    {isSi ? svc.name_si : svc.name_en}
                  </span>
                  <span className="text-[11px] text-[var(--text-muted)]">
                    {formatDuration(svc.duration_minutes, locale)}
                  </span>
                </div>
                <span className="font-semibold text-[var(--accent)]">
                  {svc.is_quote_required
                    ? isSi
                      ? `සිට ${formatLKR(svc.price_lkr, locale)}`
                      : `From ${formatLKR(svc.price_lkr, locale)}`
                    : formatLKR(svc.price_lkr, locale)}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-3 border-t border-[var(--border)] flex justify-between items-center text-xs">
            <Link href={`/${locale}/services`} className="text-[var(--accent)] hover:underline font-medium">
              {isSi ? "සියලුම සේවාවන් බලන්න →" : "Explore full service menu →"}
            </Link>
            <Link href={`/${locale}/barbers`} className="text-[var(--text-muted)] hover:text-[var(--text-primary)]">
              {isSi ? "අපගේ බාබර්වරුන්" : "Meet the barbers"}
            </Link>
          </div>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>
              {isSi ? "කොළඹ 07 ප්‍රධාන ශාඛාව" : "Colombo 07 Flagship Salon"}
            </CardTitle>
            <CardDescription>
              {SALON_SEO_CONFIG.location.streetAddress}, {SALON_SEO_CONFIG.location.addressLocality}
            </CardDescription>
          </CardHeader>
          <div className="space-y-4 text-sm">
            <div>
              <span className="text-xs uppercase tracking-wider text-[var(--text-muted)] block mb-1.5">
                {isSi ? "සැලෝන් මෙහෙයුම් වේලාවන් (Asia/Colombo)" : "Operating Hours (Asia/Colombo)"}
              </span>
              <div className="space-y-1 text-xs">
                {formattedHours.map((group) => (
                  <div
                    key={group.label}
                    className={`flex justify-between ${
                      group.isClosed ? "text-[var(--accent)] font-medium" : "text-[var(--text-primary)]"
                    }`}
                  >
                    <span>{group.label}</span>
                    <span>{group.timeText}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-2 border-t border-[var(--border)] flex flex-wrap gap-2 text-xs">
              <Link href={`/${locale}/queue`} className="text-[var(--accent)] hover:underline font-medium">
                {isSi ? "සජීවී Walk-In පෝලිම →" : "Live Walk-In Queue →"}
              </Link>
              <span className="text-[var(--border)]">•</span>
              <Link href={`/${locale}/book/lookup`} className="text-[var(--text-muted)] hover:text-[var(--text-primary)]">
                {isSi ? "වෙන්කිරීමක් පරීක්ෂා කරන්න" : "Manage Existing Booking"}
              </Link>
            </div>
          </div>
        </Card>
      </section>
    </div>
  );
}
