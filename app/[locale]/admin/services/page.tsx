import { requireAuthUser } from "@/server/auth/guards";
import { getAdminCatalog } from "@/server/catalog/service";
import { ServiceCatalogManager } from "@/components/admin/service-catalog-manager";
import type { SupportedLocale } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function AdminServicesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = (await params) as { locale: SupportedLocale };
  const isSi = locale === "si";

  // Require manager, admin, or owner role
  await requireAuthUser("manager");

  const { categories, services } = await getAdminCatalog();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold text-[var(--text-primary)]">
          {isSi ? "සේවාවන් සහ මිල පත්‍රිකා කළමනාකරණය" : "Service Catalogue & Pricing Management"}
        </h1>
        <p className="mt-1 text-xs text-[var(--text-muted)]">
          {isSi
            ? "බාබර් සේවාවන්, කාලසීමාවන්, මිල ගණන් සහ ප්‍රවර්ග වින්‍යාස කරන්න."
            : "Configure grooming services, appointment durations, whole-rupee prices, and service categories."}
        </p>
      </div>

      <ServiceCatalogManager
        initialCategories={categories}
        initialServices={services}
        locale={locale}
      />
    </div>
  );
}
