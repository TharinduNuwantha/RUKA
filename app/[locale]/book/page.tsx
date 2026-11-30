import { getPublicCatalog } from "@/server/catalog/service";
import { getPublicBarbers } from "@/server/staff/service";
import { GuestBookingFlow } from "@/components/booking/guest-booking-flow";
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
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <GuestBookingFlow
        locale={locale}
        categories={catalog.categories}
        services={catalog.services}
        barbers={barbers}
        initialBarberId={initialBarberId}
        initialServiceId={initialServiceId}
      />
    </div>
  );
}
