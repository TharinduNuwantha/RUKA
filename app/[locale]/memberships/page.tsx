import type { Metadata } from "next";
import Link from "next/link";
import type { SupportedLocale } from "@/lib/constants";
import { Button } from "@/components/ui";
import { getPublicMembershipPlans } from "@/server/membership/plans";
import { MembershipPlansList } from "@/components/member/membership-plans-list";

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
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#B18A58]">
          {isSi ? "සාමාජිකත්ව සැලසුම්" : "Grooming Subscriptions"}
        </p>
        <h1 className="mt-2 font-heading text-3xl sm:text-4xl font-semibold text-[#E7DFD0]">
          {isSi ? "රුකා සාමාජිකත්ව වරප්‍රසාද" : "RUKA Grooming Club"}
        </h1>
        <p className="mt-3 max-w-xl mx-auto text-xs sm:text-sm text-[#C7B89C]">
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
            <Link href={`/${locale}/members`}>
              <Button variant="outline" className="w-full sm:w-auto border-[#68442E] text-[#E7DFD0] text-xs">
                {isSi ? "සාමාජික ද්වාරය" : "Member Portal"}
              </Button>
            </Link>
          </div>
        </div>
      ) : (
        <MembershipPlansList plans={plans} locale={locale} />
      )}
    </div>
  );
}
