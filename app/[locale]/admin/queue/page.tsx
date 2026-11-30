import { requireAuthUser } from "@/server/auth/guards";
import { AdminQueueBoard } from "@/components/admin/queue-board";
import { getQueueConfig, getAdminQueueList } from "@/server/queue/service";
import { BASELINE_SERVICES } from "@/server/catalog/service";
import { BASELINE_STAFF } from "@/server/staff/service";

export const dynamic = "force-dynamic";

export default async function AdminQueuePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  await params;
  await requireAuthUser("staff");

  const [config, entries] = await Promise.all([
    getQueueConfig(),
    getAdminQueueList(),
  ]);

  const services = BASELINE_SERVICES.filter((s) => s.is_active).map((s) => ({
    id: s.id,
    name_en: s.name_en,
    duration_minutes: s.duration_minutes,
  }));

  const staffList = BASELINE_STAFF.filter((s) => s.is_active).map((s) => ({
    id: s.id,
    display_name: s.nickname || s.full_name,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-stone-100 font-serif">
          Walk-In QR Queue & Reception Control
        </h1>
        <p className="text-xs text-stone-400 mt-1">
          Manage walk-in capacity, QR token rotation, and barber call-next priority alongside booked appointments.
        </p>
      </div>

      <AdminQueueBoard
        initialConfig={config}
        initialEntries={entries}
        services={services}
        staffList={staffList}
      />
    </div>
  );
}
