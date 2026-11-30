import { requireAuthUser } from "@/server/auth/guards";
import { PosCheckout } from "@/components/admin/pos-checkout";
import { getDailyPaymentReport } from "@/server/payments/pos";

export const dynamic = "force-dynamic";

export default async function AdminPosPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  await params;

  // Role guard: staff, receptionist, manager, admin, or owner
  await requireAuthUser("staff");

  // Fetch initial report for today in Asia/Colombo
  const todayStr = (new Date().toISOString().split("T")[0] as string);
  const initialReport = await getDailyPaymentReport(todayStr);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-stone-100 font-serif">
            Point of Sale & Register
          </h1>
          <p className="text-xs text-stone-400 mt-1">
            Cash register, card POS terminal, LANKAQR, bank transfers, split tenders, and daily drawer reconciliation.
          </p>
        </div>
        <div className="px-3 py-1 bg-amber-500/10 border border-amber-500/30 rounded-full text-xs text-amber-400 font-medium">
          Asia/Colombo • LKR Whole Rupees
        </div>
      </div>

      <PosCheckout initialReport={initialReport} />
    </div>
  );
}
