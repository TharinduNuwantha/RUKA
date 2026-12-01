import type { Metadata } from "next";
import type { SupportedLocale } from "@/lib/constants";
import { getPublicCatalog } from "@/server/catalog/service";
import { ServicesExperience } from "@/components/public/services-experience";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: locale === "si" ? "සේවාවන් සහ මිල ගණන් | රුකා බාබර්" : "Services & Pricing | RUKA BARBER",
    description:
      locale === "si"
        ? "රුකා බාබර් වෙතින් පිරිනමන සම්පූර්ණ පිරිමි කොණ්ඩ, රැවුල සහ සම්බාහන සේවා ලැයිස්තුව සහ මිල ගණන්."
        : "Complete men's haircut, beard grooming, head massage and treatment menu at RUKA BARBER Colombo.",
  };
}

export default async function ServicesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = (await params) as { locale: SupportedLocale };
  const { categories, services } = await getPublicCatalog();

  const categoriesWithServices = categories
    .map((category) => ({
      ...category,
      items: services.filter((s) => s.category_id === category.id && s.is_active),
    }))
    .filter((category) => category.items.length > 0);

  return (
    <ServicesExperience
      locale={locale}
      categoriesWithServices={categoriesWithServices}
    />
  );
}
