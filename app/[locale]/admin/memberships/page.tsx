import { requireAuthUser } from "@/server/auth/guards";
import { getAdminMembershipPlans } from "@/server/membership/plans";
import { getAdminCatalog } from "@/server/catalog/service";
import { MembershipPlanManager } from "@/components/admin/membership-plan-manager";
import type { SupportedLocale } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function AdminMembershipsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = (await params) as { locale: SupportedLocale };
  const isSi = locale === "si";

  // Role guard: manager, admin, or owner
  await requireAuthUser("manager");

  const [plans, { services, categories }] = await Promise.all([
    getAdminMembershipPlans(),
    getAdminCatalog(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold text-[var(--text-primary)]">
          {isSi ? "සාමාජිකත්ව සැලසුම් සහ වරප්‍රසාද" : "Membership Plans & Entitlements"}
        </h1>
        <p className="mt-1 text-xs text-[var(--text-muted)]">
          {isSi
            ? "දින 30ක සාමාජිකත්ව පැකේජ, ඇතුළත් සේවා වාර, වට්ටම් සහ ප්‍රසිද්ධ කිරීම් පාලනය කරන්න."
            : "Configure 30-day grooming memberships, credit quotas, privilege rules, and publication controls."}
        </p>
      </div>

      <MembershipPlanManager
        initialPlans={plans}
        services={services}
        categories={categories}
        locale={locale}
      />
    </div>
  );
}
