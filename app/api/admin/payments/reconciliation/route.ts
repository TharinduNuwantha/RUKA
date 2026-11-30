import { NextResponse } from "next/server";
import { requireAuthUser } from "@/server/auth/guards";
import { getPaymentReconciliationData } from "@/server/payments/webhook";
import { getSupabaseAdminClient } from "@/server/supabase/admin";
import { memoryIntents } from "@/server/payments/intents";
import type { PaymentIntent } from "@/types/database";

export async function GET() {
  try {
    const user = await requireAuthUser("manager");
    if (!user) {
      return NextResponse.json({ error: "Forbidden: Unauthorized access" }, { status: 403 });
    }

    const { payments, events } = await getPaymentReconciliationData();

    // Fetch intents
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

    // Identify discrepancies
    const now = new Date().toISOString();
    const discrepancies = {
      expiredPending: intents.filter((i) => i.status === "pending" && i.expires_at < now),
      invalidSignatures: events.filter((e) => !e.signature_valid),
      amountMismatches: events.filter((e) => {
        const payload = e.sanitized_payload as Record<string, unknown>;
        return Boolean(payload?.tamper_reason);
      }),
    };

    return NextResponse.json({
      intents,
      payments,
      events,
      discrepancies,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
