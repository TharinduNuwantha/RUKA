import { requireAuthUser } from "@/server/auth/guards";
import { ReportsDashboard } from "@/components/admin/reports-dashboard";
import { generateOperationalReport } from "@/server/reports/service";
import { getColomboTodayDateString } from "@/lib/datetime";
import { BASELINE_STAFF } from "@/server/staff/service";

export const dynamic = "force-dynamic";

export default async function AdminReportsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  await params;
  await requireAuthUser("manager");

  const today = getColomboTodayDateString();
  const initialReport = await generateOperationalReport({
    fromDate: today,
    toDate: today,
  });

  const staffList = BASELINE_STAFF.filter((s) => s.is_active).map((s) => ({
    id: s.id,
    name: s.nickname || s.full_name,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-stone-100 font-serif">
          Operational Dashboard & Business Reports
        </h1>
        <p className="text-xs text-stone-400 mt-1">
          Reconciled booking KPIs, staff utilization, settlement revenue, and membership ledger metrics.
        </p>
      </div>

      <ReportsDashboard initialReport={initialReport} staffList={staffList} />
    </div>
  );
}
