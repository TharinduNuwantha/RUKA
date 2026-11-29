import { requireAuthUser } from "@/server/auth/guards";
import { getAdminStaffList } from "@/server/staff/service";
import { getPublicCatalog } from "@/server/catalog/service";
import { StaffManager } from "@/components/admin/staff-manager";
import type { SupportedLocale } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function AdminStaffPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = (await params) as { locale: SupportedLocale };
  const isSi = locale === "si";

  // Require manager or higher
  await requireAuthUser("manager");

  const [staff, catalog] = await Promise.all([
    getAdminStaffList(),
    getPublicCatalog(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold text-[var(--text-primary)]">
          {isSi ? "කාර්ය මණ්ඩලය සහ කාලසටහන් කළමනාකරණය" : "Staff Roster & Operating Schedules"}
        </h1>
        <p className="mt-1 text-xs text-[var(--text-muted)]">
          {isSi
            ? "බාබර් ශිල්පීන්, ඔවුන්ගේ සුදුසුකම් ලත් සේවාවන් සහ සතිපතා වැඩ මුර වින්‍යාස කරන්න."
            : "Manage resident craftsmen, assigned skill competencies, and weekly working shifts."}
        </p>
      </div>

      <StaffManager
        initialStaff={staff}
        services={catalog.services}
        locale={locale}
      />
    </div>
  );
}
