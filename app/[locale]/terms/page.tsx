import type { Metadata } from "next";
import Link from "next/link";
import type { SupportedLocale } from "@/lib/constants";
import { SALON_SEO_CONFIG } from "@/lib/seo/config";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return {
    title:
      locale === "si"
        ? "සේවා කොන්දේසි | රුකා බාබර්"
        : "Terms of Service | RUKA BARBER",
    description:
      locale === "si"
        ? "රුකා බාබර් වෙන්කිරීම්, සාමාජිකත්ව සහ ගෙවීම් සේවා කොන්දේසි."
        : "Appointments, memberships, walk-in queue, and payment terms of service at RUKA BARBER Colombo.",
  };
}

export default async function TermsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = (await params) as { locale: SupportedLocale };
  const isSi = locale === "si";

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="mb-8 border-b border-[var(--border)] pb-4">
        <h1 className="font-heading text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]">
          {isSi ? "සේවා කොන්දේසි" : "Terms of Service"}
        </h1>
        <p className="mt-1 text-xs text-[var(--text-muted)]">
          {SALON_SEO_CONFIG.legalName} — {SALON_SEO_CONFIG.location.streetAddress},{" "}
          {SALON_SEO_CONFIG.location.addressLocality}
        </p>
      </div>

      <div className="space-y-6 text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            {isSi ? "1. හමුවීම් වෙන්කිරීම සහ මිල ගණන්" : "1. Appointments & LKR Pricing"}
          </h2>
          <p>
            {isSi
              ? "සියලුම මිල ගණන් ශ්‍රී ලංකා රුපියල් (LKR) වලින් දක්වා ඇත. 'Quote Required' ලෙස සඳහන් සේවාවන් සඳහා කොණ්ඩයේ දිග සහ තත්ත්වය අනුව සේවාව ආරම්භ කිරීමට පෙර අවසන් මිල තහවුරු කෙරේ."
              : "All listed prices are in whole Sri Lankan Rupees (LKR). Services marked as consultation or quote-required are confirmed in person prior to starting treatment."}
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            {isSi ? "2. අවලංගු කිරීම සහ වේලාව වෙනස් කිරීම" : "2. Cancellations & Rescheduling"}
          </h2>
          <p>
            {isSi
              ? "වෙන්කළ හමුවීමකට අවම වශයෙන් පැය 2කට පෙර අවලංගු කිරීම නොමිලේ සිදු කළ හැක. සම්පූර්ණ විස්තර සඳහා අවලංගු කිරීමේ ප්‍රතිපත්තිය බලන්න."
              : "Appointments may be cancelled or rescheduled up to 2 hours before the reserved start time without penalty. See our Cancellation Policy for complete details."}
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            {isSi ? "3. සාමාජිකත්ව සැලසුම් සහ ක්‍රෙඩිට්" : "3. Memberships & Service Credits"}
          </h2>
          <p>
            {isSi
              ? "සාමාජිකත්ව සේවා වාර වලංගු වන්නේ සක්‍රීය දින 30ක චක්‍රය තුළ පමණි. භාවිත නොකළ වාර චක්‍රය අවසානයේදී කල් ඉකුත් වන අතර වෙනත් අයෙකුට පැවරිය නොහැක."
              : "Membership service credits are valid within the active 30-day cycle shown on your digital card, are non-transferable, and activate only after verified online PayHere or salon desk payment."}
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            {isSi ? "4. ගෙවීම් සහ ආරක්ෂාව" : "4. Payments & Settlement"}
          </h2>
          <p>
            {isSi
              ? "සැලෝන් පරිශ්‍රයේදී මුදල්, කාඩ්පත් සහ LANKAQR මගින්ද, මාර්ගගතව PayHere ඔස්සේද ගෙවීම් සිදු කළ හැක."
              : "Accepted payment methods include Cash, Card POS, LANKAQR at reception, and verified online checkout via PayHere. Bank transfers and LANKAQR require reception reference verification before final settlement."}
          </p>
        </section>
      </div>

      <div className="mt-10 pt-6 border-t border-[var(--border)] flex flex-wrap gap-4 text-xs">
        <Link href={`/${locale}/cancellation`} className="text-[var(--accent)] hover:underline">
          {isSi ? "අවලංගු කිරීමේ ප්‍රතිපත්තිය →" : "Cancellation Policy →"}
        </Link>
        <Link href={`/${locale}/privacy`} className="text-[var(--accent)] hover:underline">
          {isSi ? "පෞද්ගලිකත්ව ප්‍රතිපත්තිය →" : "Privacy Policy →"}
        </Link>
        <Link href={`/${locale}/contact`} className="text-[var(--accent)] hover:underline">
          {isSi ? "සම්බන්ධ වන්න →" : "Contact Us →"}
        </Link>
      </div>
    </div>
  );
}
