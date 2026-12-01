import type { Metadata } from "next";
import Link from "next/link";
import type { SupportedLocale } from "@/lib/constants";
import { getDictionary } from "@/lib/i18n/dictionary";
import { getPublicMembershipPlans } from "@/server/membership/plans";
import { MembershipPlansList } from "@/components/member/membership-plans-list";
import {
  GoldShineButton,
  OrnamentDivider,
  Reveal,
  SectionHeading,
} from "@/components/ui";
import { MembershipCard3D } from "@/components/visuals/membership-card-3d";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: locale === "si" ? "සාමාජිකත්ව සැලසුම් | රුකා බාබර්" : "Membership Plans | RUKA BARBER",
    description:
      locale === "si"
        ? "රුකා බාබර් මාසික සාමාජිකත්ව සැලසුම් - විශේෂිත වරප්‍රසාද සහ සත්කාර."
        : "RUKA BARBER 30-day grooming memberships with included haircut credits, beard care, and priority access.",
  };
}

export default async function MembershipsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = (await params) as { locale: SupportedLocale };
  const isSi = locale === "si";
  const { t } = getDictionary(locale);

  const plans = await getPublicMembershipPlans();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:py-16 sm:px-6">
      <Reveal>
        <SectionHeading
          locale={locale}
          eyebrow={isSi ? "සාමාජිකත්ව සැලසුම්" : "Grooming Subscriptions"}
          title={isSi ? "රුකා සාමාජිකත්ව වරප්‍රසාද" : "RUKA Grooming Club"}
          description={
            isSi
              ? "දින 30ක චක්‍රයක් සඳහා ඇතුළත් කොණ්ඩ කැපීම්, රැවුල සත්කාර සහ ප්‍රමුඛතා වෙන්කිරීම් සමඟින් ඔබේ නඩත්තුව පහසු කරගන්න."
              : "Disciplined 30-day maintenance with guaranteed service quotas, priority booking windows, and add-on courtesies."
          }
          withDivider
        />
      </Reveal>

      {plans.length === 0 ? (
        <div className="mt-12 space-y-12">
          {/* 3D Rotating Gold-Embossed Membership Card Teaser */}
          <Reveal>
            <div className="glass-luxe rounded-2xl p-6 sm:p-12 grid items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <MembershipCard3D
                  brandLabel={t("common", "brandName")}
                  subtitleLabel={isSi ? "රුකා සාමාජිකත්ව වරප්‍රසාද" : "RUKA Grooming Club"}
                />
              </div>

              <div className="lg:col-span-6 space-y-5 text-center lg:text-left">
                <h2 className="font-heading text-2xl sm:text-3xl font-semibold text-[var(--ivory)]">
                  {isSi ? "නව සාමාජිකත්ව පැකේජ ළඟදීම" : "Exclusive Memberships Curating Soon"}
                </h2>
                <p className="text-xs sm:text-sm text-[var(--sand)] leading-relaxed">
                  {isSi
                    ? "අපගේ දින 30ක සාමාජිකත්ව පැකේජ (Essential, Regular, Signature) හිමිකරු විසින් සකස් කරමින් පවතී. සාමාන්‍ය වෙන්කිරීම් සඳහා අපගේ සේවා මෙනුව පරීක්ෂා කරන්න."
                    : "Our 30-day grooming packages (Essential, Regular, Signature) are currently being finalized. In the meantime, you are welcome to book standard appointments directly through our live booking desk."}
                </p>

                <div className="pt-2 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3">
                  <Link href={`/${locale}/book`} className="w-full sm:w-auto">
                    <GoldShineButton size="md" className="w-full">
                      {isSi ? "දැන්ම වේලාවක් වෙන්කරන්න" : "Book an Appointment"}
                    </GoldShineButton>
                  </Link>
                  <Link href={`/${locale}/members`} className="w-full sm:w-auto">
                    <GoldShineButton size="md" variant="outline" className="w-full">
                      {isSi ? "සාමාජික ද්වාරය" : "Member Portal"}
                    </GoldShineButton>
                  </Link>
                </div>
              </div>
            </div>
          </Reveal>

          {/* Wordless Abstract Tier Visuals (3 tiers) */}
          <div aria-hidden="true" className="grid gap-6 sm:grid-cols-3">
            {[1, 2, 3].map((tier) => (
              <div
                key={tier}
                className={`rounded-2xl border p-6 space-y-5 ${
                  tier === 2
                    ? "glass-luxe border-[var(--gold)]/60 shadow-[0_0_32px_-12px_rgba(212,162,76,0.35)]"
                    : "border-[var(--border)] bg-[var(--teak)]/60"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex gap-1.5">
                    {Array.from({ length: tier }).map((_, i) => (
                      <span
                        key={i}
                        className="h-2.5 w-2.5 rounded-full gold-gradient-bg"
                      />
                    ))}
                  </div>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="9" stroke="#D4A24C" strokeOpacity="0.6" strokeWidth="1" />
                    <circle cx="12" cy="12" r="4" fill="#D4A24C" fillOpacity="0.5" />
                  </svg>
                </div>
                <div className="gold-hairline opacity-50" />
                <div className="space-y-2.5">
                  <div className="h-2 w-3/4 rounded-full bg-[var(--gold)]/20" />
                  <div className="h-2 w-1/2 rounded-full bg-[var(--gold)]/15" />
                  <div className="h-2 w-2/3 rounded-full bg-[var(--gold)]/10" />
                </div>
              </div>
            ))}
          </div>

          <OrnamentDivider variant="moonstone" />
        </div>
      ) : (
        <div className="mt-12">
          <MembershipPlansList plans={plans} locale={locale} />
        </div>
      )}
    </div>
  );
}
