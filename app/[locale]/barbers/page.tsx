import type { Metadata } from "next";
import { getPublicBarbers } from "@/server/staff/service";
import { getPublicCatalog } from "@/server/catalog/service";
import type { SupportedLocale } from "@/lib/constants";
import { BarbersExperience } from "@/components/public/barbers-experience";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: locale === "si" ? "අපගේ ප්‍රවීණ ශිල්පීන් | රුකා බාබර්" : "Master Barbers & Team | RUKA BARBER",
    description:
      locale === "si"
        ? "රුකා බාබර් හි සේවය කරන ප්‍රවීණ ශ්‍රී ලාංකේය බාබර් ශිල්පීන් හඳුනාගෙන ඔබ කැමති ශිල්පියා වෙන්කරවා ගන්න."
        : "Meet the skilled master barbers and grooming craftsmen at RUKA BARBER Colombo. Heritage techniques meets modern precision.",
  };
}

export default async function BarbersPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = (await params) as { locale: SupportedLocale };
  const isSi = locale === "si";

  const [barbers, catalog] = await Promise.all([
    getPublicBarbers(),
    getPublicCatalog(),
  ]);

  const serviceNamesById: Record<string, string> = {};
  for (const s of catalog.services) {
    serviceNamesById[s.id] = isSi ? s.name_si : s.name_en;
  }

  return (
    <BarbersExperience
      locale={locale}
      barbers={barbers}
      serviceNamesById={serviceNamesById}
    />
  );
}
