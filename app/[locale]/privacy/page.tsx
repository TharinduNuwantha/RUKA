import type { Metadata } from "next";
import type { SupportedLocale } from "@/lib/constants";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return {
    title:
      locale === "si"
        ? "පෞද්ගලිකත්ව ප්‍රතිපත්තිය | රුකා බාබර්"
        : "Privacy Notice & Data Protection | RUKA BARBER",
    description: "Personal Data Protection and customer privacy policy at RUKA BARBER Sri Lanka.",
  };
}

export default async function PrivacyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = (await params) as { locale: SupportedLocale };
  const isSi = locale === "si";

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="mb-8 border-b border-[var(--border)] pb-4">
        <h1 className="font-heading text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]">
          {isSi ? "පෞද්ගලිකත්ව සහ දත්ත ආරක්ෂණ ප්‍රතිපත්තිය" : "Privacy Notice & Data Protection Policy"}
        </h1>
        <p className="mt-1 text-xs text-[var(--text-muted)]">
          {isSi
            ? "යාවත්කාලීන කිරීම: නොවැම්බර් 2026 | ශ්‍රී ලංකා PDPA පනතට අනුකූලව"
            : "Last updated: November 2026 | In compliance with Sri Lanka Personal Data Protection Act"}
        </p>
      </div>

      <div className="space-y-6 text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            {isSi ? "1. අප එකතු කරන තොරතුරු" : "1. Information We Collect"}
          </h2>
          <p>
            {isSi
              ? "වේලාවක් වෙන්කරවා ගැනීමේදී අපි ඔබගේ නම සහ දුරකථන අංකය පමණක් ලබා ගනිමු. විද්‍යුත් තැපෑල (Email) විකල්ප වේ. අනවශ්‍ය පුද්ගලික දත්ත කිසිවක් රැස් නොකෙරේ."
              : "When you book an appointment, we collect your full name and normalized mobile phone number. Email address is optional. We do not collect unnecessary personal details or store sensitive credit card credentials."}
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            {isSi ? "2. කොණ්ඩ මෝස්තර ඡායාරූප සහ කැමැත්ත" : "2. Style Profiles & Reference Photos"}
          </h2>
          <p>
            {isSi
              ? "ඔබගේ කොණ්ඩ මෝස්තර සටහන් සහ ඡායාරූප ලබාගන්නේ ඔබගේ පැහැදිලි කැමැත්ත මත පමණි. ඒවා පුද්ගලික ආරක්ෂිත ගබඩාවක තබා ගන්නා අතර කිසිඳු විටෙක ප්‍රසිද්ධියේ ප්‍රදර්ශනය නොකෙරේ."
              : "Reference photos and styling notes are stored only with explicit, recorded customer consent. Reference photos remain in private, encrypted cloud storage and are never published to public marketing galleries without a separate signed release."}
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            {isSi ? "3. ගෙවීම් ආරක්ෂාව" : "3. Payment Security"}
          </h2>
          <p>
            {isSi
              ? "අන්තර්ජාල ගෙවීම් PayHere ද්වාරය ඔස්සේ ආරක්ෂිතව සිදු කෙරේ. ඔබගේ කාඩ්පත් අංක හෝ CVV අපගේ සේවාදායකයේ ගබඩා නොකෙරේ."
              : "Online payments are processed directly through PayHere (Central Bank of Sri Lanka approved service provider). We do not store card numbers, expiration dates, or CVV codes."}
          </p>
        </section>
      </div>
    </div>
  );
}
