import type { Metadata } from "next";
import Link from "next/link";
import { formatLKR } from "@/lib/formatters";
import type { SupportedLocale } from "@/lib/constants";
import { Button, Card, Badge } from "@/components/ui";
import { getPublicMembershipPlans } from "@/server/membership/plans";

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

  const plans = await getPublicMembershipPlans();

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      {/* Header */}
      <div className="mb-12 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[var(--accent)]">
          {isSi ? "සාමාජිකත්ව සැලසුම්" : "Grooming Subscriptions"}
        </p>
        <h1 className="mt-2 font-heading text-3xl sm:text-4xl font-semibold text-[var(--text-primary)]">
          {isSi ? "රුකා සාමාජිකත්ව වරප්‍රසාද" : "RUKA Grooming Club"}
        </h1>
        <p className="mt-3 max-w-xl mx-auto text-xs sm:text-sm text-[var(--text-muted)]">
          {isSi
            ? "දින 30ක චක්‍රයක් සඳහා ඇතුළත් කොණ්ඩ කැපීම්, රැවුල සත්කාර සහ ප්‍රමුඛතා වෙන්කිරීම් සමඟින් ඔබේ නඩත්තුව පහසු කරගන්න."
            : "Disciplined 30-day maintenance with guaranteed service quotas, priority booking windows, and add-on courtesies."}
        </p>
      </div>

      {plans.length === 0 ? (
        /* Notice when proposed packages are in draft awaiting owner final confirmation */
        <div className="rounded-xl border border-[#68442E]/30 bg-[#191714] p-8 sm:p-12 text-center max-w-2xl mx-auto">
          <div className="text-4xl mb-4">💈</div>
          <h2 className="font-heading text-xl sm:text-2xl font-semibold text-[#E7DFD0]">
            {isSi ? "නව සාමාජිකත්ව පැකේජ ළඟදීම" : "Exclusive Memberships Curating Soon"}
          </h2>
          <p className="mt-3 text-xs sm:text-sm text-[#C7B89C] leading-relaxed">
            {isSi
              ? "අපගේ දින 30ක සාමාජිකත්ව පැකේජ (Essential, Regular, Signature) හිමිකරු විසින් සකස් කරමින් පවතී. සාමාන්‍ය වෙන්කිරීම් සඳහා අපගේ සේවා මෙනුව පරීක්ෂා කරන්න."
              : "Our 30-day grooming packages (Essential, Regular, Signature) are currently being finalized. In the meantime, you are welcome to book standard appointments directly through our live booking desk."}
          </p>
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link href={`/${locale}/book`}>
              <Button className="w-full sm:w-auto bg-[#B18A58] hover:bg-[#B18A58]/90 text-[#191714] font-semibold text-xs">
                {isSi ? "දැන්ම වේලාවක් වෙන්කරන්න" : "Book an Appointment"}
              </Button>
            </Link>
            <Link href={`/${locale}/services`}>
              <Button variant="outline" className="w-full sm:w-auto border-[#68442E] text-[#E7DFD0] text-xs">
                {isSi ? "සේවාවන් බලන්න" : "View Services Menu"}
              </Button>
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {plans.map((plan) => (
            <Card
              key={plan.id}
              className="flex flex-col justify-between border-[#68442E]/40 bg-[#191714] p-6 rounded-xl hover:border-[#B18A58]/60 transition-all shadow-xl"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-[#B18A58]">
                    {plan.code}
                  </span>
                  <Badge variant="outline" className="text-[10px] border-[#68442E] text-[#C7B89C]">
                    {isSi ? `දින ${plan.cycle_days}` : `${plan.cycle_days} Days`}
                  </Badge>
                </div>

                <h3 className="mt-3 font-heading text-xl font-bold text-[#E7DFD0]">
                  {isSi ? plan.name_si : plan.name_en}
                </h3>
                <p className="mt-1 text-xs text-[#C7B89C]/80 min-h-[32px]">
                  {isSi ? plan.description_si : plan.description_en}
                </p>

                <div className="my-5 p-4 rounded-lg bg-[#68442E]/10 border border-[#68442E]/20 text-center">
                  <span className="text-3xl font-extrabold text-[#B18A58]">
                    {formatLKR(plan.price_lkr)}
                  </span>
                  <span className="block text-[10px] text-[#C7B89C] mt-0.5">
                    {isSi ? `දින ${plan.cycle_days}ක චක්‍රයක් සඳහා` : `per ${plan.cycle_days} days`}
                  </span>
                </div>

                {/* Benefits */}
                <div className="space-y-2 pt-2 border-t border-[#68442E]/20">
                  <div className="text-[10px] uppercase tracking-wider font-semibold text-[#C7B89C]">
                    {isSi ? "ඇතුළත් වරප්‍රසාද" : "Included Benefits"}
                  </div>
                  <ul className="space-y-2 text-xs text-[#E7DFD0]">
                    {plan.entitlements.map((e, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-[#B18A58] font-bold">✓</span>
                        <span>{isSi ? e.title_si : e.title_en}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-[#68442E]/30 space-y-3">
                {plan.terms_en && (
                  <p className="text-[10px] text-[#C7B89C]/60 italic">
                    {isSi ? plan.terms_si : plan.terms_en}
                  </p>
                )}
                <Link href={`/${locale}/book?plan=${plan.code}`} className="block">
                  <Button className="w-full bg-[#B18A58] hover:bg-[#B18A58]/90 text-[#191714] font-semibold text-xs">
                    {isSi ? "සාමාජිකත්වය තෝරන්න" : "Select Membership"}
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
