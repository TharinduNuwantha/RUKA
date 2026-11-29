import { BookingLookupManager } from "@/components/booking/booking-lookup-manager";
import { PublicHeader } from "@/components/public/header";
import { PublicFooter } from "@/components/public/footer";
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
    <div className="min-h-screen flex flex-col bg-[var(--background)] text-[var(--text-primary)]">
      <PublicHeader locale={locale} />
      <main className="flex-1 py-8">
        <BookingLookupManager locale={locale} initialReference={ref} />
      </main>
      <PublicFooter locale={locale} />
    </div>
  );
}
