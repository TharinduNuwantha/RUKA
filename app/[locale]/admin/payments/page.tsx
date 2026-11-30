import { requireAuthUser } from "@/server/auth/guards";
import { PaymentReconciliationViewer } from "@/components/admin/payment-reconciliation-viewer";
import { getPaymentReconciliationData } from "@/server/payments/webhook";
import { getSupabaseAdminClient } from "@/server/supabase/admin";
import { memoryIntents } from "@/server/payments/intents";
import type { PaymentIntent } from "@/types/database";
import type { SupportedLocale } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function AdminPaymentsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = (await params) as { locale: SupportedLocale };

  // Role guard: manager, admin, or owner
  await requireAuthUser("manager");

  const { payments, events } = await getPaymentReconciliationData();

  let intents: PaymentIntent[] = [];
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY || !process.env.NEXT_PUBLIC_SUPABASE_URL) {
    intents = [...memoryIntents];
  } else {
    try {
      const admin = getSupabaseAdminClient();
      const { data } = await (admin.from("payment_intents") as unknown as {
        select: (cols: string) => {
          order: (col: string, opts: { ascending: boolean }) => Promise<{ data: PaymentIntent[] | null }>;
        };
      })
        .select("*")
        .order("created_at", { ascending: false });

      intents = data || [];
    } catch {
      intents = [...memoryIntents];
    }
  }

  const now = new Date().toISOString();
  const discrepancies = {
    expiredPending: intents.filter((i) => i.status === "pending" && i.expires_at < now),
    invalidSignatures: events.filter((e) => !e.signature_valid),
    amountMismatches: events.filter((e) => {
      const payload = e.sanitized_payload as Record<string, unknown>;
      return Boolean(payload?.tamper_reason);
    }),
  };

  return (
    <div className="space-y-6">
      <PaymentReconciliationViewer
        locale={locale}
        initialData={{
          intents,
          payments,
          events,
          discrepancies,
        }}
      />
    </div>
  );
}
