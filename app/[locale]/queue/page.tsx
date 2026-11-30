import { PublicQueueView } from "@/components/queue/public-queue-view";
import { getPublicQueueBoard } from "@/server/queue/service";
import { BASELINE_SERVICES } from "@/server/catalog/service";
import { BASELINE_STAFF } from "@/server/staff/service";
import type { SupportedLocale } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function PublicQueuePage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ t?: string }>;
}) {
  const { locale } = (await params) as { locale: SupportedLocale };
  const resolvedSearch = await searchParams;
  const initialBoard = await getPublicQueueBoard();

  const activeServices = BASELINE_SERVICES.filter((s) => s.is_active).map((s) => ({
    id: s.id,
    name_en: s.name_en,
    name_si: s.name_si,
    duration_minutes: s.duration_minutes,
  }));

  const activeStaff = BASELINE_STAFF.filter((s) => s.is_active).map((s) => ({
    id: s.id,
    display_name: s.nickname || s.full_name,
  }));

  return (
    <PublicQueueView
      locale={locale === "si" ? "si" : "en"}
      qrTokenFromUrl={resolvedSearch.t}
      initialBoard={initialBoard}
      services={activeServices}
      staffList={activeStaff}
    />
  );
}
