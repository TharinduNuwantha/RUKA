import { getPublicCatalog } from "@/server/catalog/service";
import { getPublicBarbers } from "@/server/staff/service";
import { GuestBookingFlow } from "@/components/booking/guest-booking-flow";
import { PublicHeader } from "@/components/public/header";
import { PublicFooter } from "@/components/public/footer";
import { SUPPORTED_LOCALES, type SupportedLocale } from "@/lib/constants";

export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return SUPPORTED_LOCALES.map((locale) => ({ locale }));
}

interface BookPageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ barber?: string; service?: string }>;
}

export default async function BookPage({ params, searchParams }: BookPageProps) {
  const { locale: rawLocale } = await params;
  const { barber: initialBarberId, service: initialServiceId } = await searchParams;
  const locale = (rawLocale === "si" ? "si" : "en") as SupportedLocale;

  const [catalog, barbers] = await Promise.all([
    getPublicCatalog(),
    getPublicBarbers(),
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--background)] text-[var(--text-primary)]">
      <PublicHeader locale={locale} />
      <main className="flex-1 py-8">
        <GuestBookingFlow
          locale={locale}
          categories={catalog.categories}
          services={catalog.services}
          barbers={barbers}
          initialBarberId={initialBarberId}
          initialServiceId={initialServiceId}
        />
      </main>
      <PublicFooter locale={locale} />
    </div>
  );
}
