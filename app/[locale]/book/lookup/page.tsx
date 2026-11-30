import { BookingLookupManager } from "@/components/booking/booking-lookup-manager";
import { SUPPORTED_LOCALES, type SupportedLocale } from "@/lib/constants";

export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return SUPPORTED_LOCALES.map((locale) => ({ locale }));
}

interface LookupPageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ ref?: string }>;
}

export default async function BookingLookupPage({ params, searchParams }: LookupPageProps) {
  const { locale: rawLocale } = await params;
  const { ref } = await searchParams;
  const locale = (rawLocale === "si" ? "si" : "en") as SupportedLocale;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <BookingLookupManager locale={locale} initialReference={ref} />
    </div>
  );
}
