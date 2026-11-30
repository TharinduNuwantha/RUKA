import type { Metadata } from "next";
import type { SupportedLocale } from "@/lib/constants";
import { MemberPortalView } from "@/components/member/member-portal-view";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: locale === "si" ? "සාමාජික ද්වාරය | රුකා බාබර්" : "Member Portal | RUKA BARBER",
    description:
      locale === "si"
        ? "ඔබගේ ඩිජිටල් සාමාජික කාඩ්පත, ඉතිරි සේවා වාර සහ වරප්‍රසාද පරීක්ෂා කරන්න."
        : "View your digital membership card, remaining credit balances, and booking privileges.",
    robots: {
      index: false,
      follow: false,
      nocache: true,
    },
  };
}

export default async function MemberPortalPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = (await params) as { locale: SupportedLocale };

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <MemberPortalView locale={locale} />
    </div>
  );
}
