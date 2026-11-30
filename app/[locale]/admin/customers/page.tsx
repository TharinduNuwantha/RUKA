import { requireAuthUser } from "@/server/auth/guards";
import { CustomerStyleManager } from "@/components/admin/customer-style-manager";
import { MOCK_CUSTOMERS_STORE } from "@/server/booking/service";
import { getCustomerStyleProfile } from "@/server/customers/style-profile";
import type { CustomerStyleProfile } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminCustomersPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  await params;
  const user = await requireAuthUser("staff");

  const customers = [...MOCK_CUSTOMERS_STORE];
  const initialProfiles: Record<string, CustomerStyleProfile | null> = {};
  for (const c of customers) {
    initialProfiles[c.id] = await getCustomerStyleProfile({
      customerId: c.id,
      viewerRole: user.role,
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-stone-100 font-serif">
          Customer Style Profiles & Reference Photos
        </h1>
        <p className="text-xs text-stone-400 mt-1">
          Manage haircut/beard specifications, quiet-appointment preferences, and consent-gated private reference photos.
        </p>
      </div>

      <CustomerStyleManager customers={customers} initialProfiles={initialProfiles} />
    </div>
  );
}
