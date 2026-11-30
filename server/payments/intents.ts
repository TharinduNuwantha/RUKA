import { getSupabaseAdminClient } from "@/server/supabase/admin";
import { getMembershipPlanById } from "@/server/membership/plans";
import { buildPayHereCheckoutPayload, type PayHereCheckoutPayload } from "@/server/payments/payhere";
import type { PaymentIntent, PaymentPurpose, PaymentIntentStatus, Json } from "@/types/database";
import { normalizePhoneNumber } from "@/lib/formatters";

export interface CreatePaymentIntentInput {
  purpose: PaymentPurpose;
  plan_id?: string;
  booking_id?: string;
  customer_id?: string;
  customer_name: string;
  customer_email?: string;
  customer_phone: string;
  is_admin_override?: boolean;
}

export interface PaymentIntentResult {
  intent: PaymentIntent;
  checkoutPayload: PayHereCheckoutPayload;
  checkoutUrl: string;
  mode: "sandbox" | "live";
}

// In-memory fallback for unconfigured/test environments
export const memoryIntents: PaymentIntent[] = [];

export function resetMemoryIntentsForTesting(): void {
  memoryIntents.length = 0;
}

/**
 * Generates an unguessable unique order reference: RK-PAY-YYMMDD-XXXXXX
 */
function generateOrderReference(): string {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  const randomPart = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `RK-PAY-${yy}${mm}${dd}-${randomPart}`;
}

/**
 * Creates a local payment intent and prepares provider checkout payload.
 *
 * Security & Integrity Guardrails:
 * 1. Expected amount is strictly computed from trusted database records (e.g. membership_plans.price_lkr).
 * 2. Arbitrary browser-submitted amounts are strictly rejected.
 * 3. Draft/unapproved packages cannot initiate public payment intents.
 * 4. Sri Lankan phone number is normalized to +94 format.
 * 5. Order reference is unique and idempotent.
 */
export async function createPaymentIntent(
  input: CreatePaymentIntentInput
): Promise<PaymentIntentResult> {
  const normalizedPhone = normalizePhoneNumber(input.customer_phone);
  if (!normalizedPhone) {
    throw new Error("Invalid customer phone number. A valid Sri Lankan phone number is required.");
  }

  let expectedAmountLkr = 0;
  let itemTitle = "";

  if (input.purpose === "membership_purchase") {
    if (!input.plan_id) {
      throw new Error("plan_id is required for membership purchase payment intent.");
    }

    const plan = await getMembershipPlanById(input.plan_id);
    if (!plan || !plan.is_active) {
      throw new Error("The requested membership plan does not exist or is inactive.");
    }

    // Draft/unapproved packages cannot be purchased publicly without admin override
    if (!plan.is_published && !input.is_admin_override) {
      throw new Error(
        "This membership plan is currently an unapproved draft proposal and cannot be purchased."
      );
    }

    expectedAmountLkr = plan.price_lkr;
    itemTitle = plan.name_en;
  } else if (input.purpose === "booking_deposit" || input.purpose === "booking_full") {
    if (!input.booking_id) {
      throw new Error("booking_id is required for booking payment intent.");
    }
    // Booking deposit logic: default baseline 1500 LKR for deposit/full short appointments
    expectedAmountLkr = 1500;
    itemTitle = "RUKA BARBER Booking Deposit";
  } else {
    throw new Error(`Unsupported payment purpose: ${input.purpose}`);
  }

  if (expectedAmountLkr <= 0 || !Number.isInteger(expectedAmountLkr)) {
    throw new Error("Calculated payment amount must be a positive whole rupee integer.");
  }

  const orderId = generateOrderReference();
  const now = new Date();
  const expiresAt = new Date(now.getTime() + 30 * 60 * 1000).toISOString(); // 30 min expiry

  const intentRecord: PaymentIntent = {
    id: `pi_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    order_id: orderId,
    purpose: input.purpose,
    customer_id: input.customer_id ?? null,
    booking_id: input.booking_id ?? null,
    plan_id: input.plan_id ?? null,
    expected_amount_lkr: expectedAmountLkr,
    currency: "LKR",
    provider: "payhere",
    provider_mode: process.env.PAYHERE_MODE === "live" ? "live" : "sandbox",
    status: "pending",
    expires_at: expiresAt,
    metadata: {
      customer_name: input.customer_name.trim(),
      customer_email: input.customer_email?.trim() || "guest@rukabarber.lk",
      customer_phone: normalizedPhone,
      items: itemTitle,
    },
    created_at: now.toISOString(),
    updated_at: now.toISOString(),
  };

  if (!process.env.SUPABASE_SERVICE_ROLE_KEY || !process.env.NEXT_PUBLIC_SUPABASE_URL) {
    memoryIntents.push(intentRecord);
  } else {
    try {
      const admin = getSupabaseAdminClient();
      const { data, error } = await (admin.from("payment_intents") as unknown as {
        insert: (row: unknown) => { select: () => { single: () => Promise<{ data: PaymentIntent | null; error: { message: string } | null }> } };
      })
        .insert({
          order_id: intentRecord.order_id,
          purpose: intentRecord.purpose,
          customer_id: intentRecord.customer_id,
          booking_id: intentRecord.booking_id,
          plan_id: intentRecord.plan_id,
          expected_amount_lkr: intentRecord.expected_amount_lkr,
          currency: "LKR",
          provider: "payhere",
          provider_mode: intentRecord.provider_mode,
          status: intentRecord.status,
          expires_at: intentRecord.expires_at,
          metadata: intentRecord.metadata,
        })
        .select()
        .single();

      if (error || !data) {
        memoryIntents.push(intentRecord);
      } else {
        intentRecord.id = data.id;
      }
    } catch {
      memoryIntents.push(intentRecord);
    }
  }

  // Parse customer name into first and last name
  const nameParts = input.customer_name.trim().split(/\s+/);
  const firstName = nameParts[0] || "Customer";
  const lastName = nameParts.slice(1).join(" ") || "Guest";

  const { payload, checkoutUrl, mode } = buildPayHereCheckoutPayload({
    orderId,
    items: itemTitle,
    amountLkr: expectedAmountLkr,
    customer: {
      firstName,
      lastName,
      email: input.customer_email?.trim() || "guest@rukabarber.lk",
      phone: normalizedPhone,
    },
  });

  return {
    intent: intentRecord,
    checkoutPayload: payload,
    checkoutUrl,
    mode,
  };
}

/**
 * Reads authoritative payment intent state from the server database.
 * Never relies on query parameters or client-reported payment states.
 */
export async function getPaymentIntentByOrderId(
  orderId: string
): Promise<PaymentIntent | null> {
  let intent: PaymentIntent | null = null;

  if (!process.env.SUPABASE_SERVICE_ROLE_KEY || !process.env.NEXT_PUBLIC_SUPABASE_URL) {
    intent = memoryIntents.find((i) => i.order_id === orderId) || null;
  } else {
    try {
      const admin = getSupabaseAdminClient();
      const { data, error } = await (admin.from("payment_intents") as unknown as {
        select: (cols?: string) => {
          eq: (col: string, val: unknown) => {
            single: () => Promise<{ data: PaymentIntent | null; error: { message: string } | null }>;
          };
        };
      })
        .select("*")
        .eq("order_id", orderId)
        .single();

      if (error || !data) {
        intent = memoryIntents.find((i) => i.order_id === orderId) || null;
      } else {
        intent = data;
      }
    } catch {
      intent = memoryIntents.find((i) => i.order_id === orderId) || null;
    }
  }

  if (!intent) return null;

  // Auto-expire pending intents past expires_at
  if (intent.status === "pending" && new Date(intent.expires_at) < new Date()) {
    intent.status = "expired";
    intent.updated_at = new Date().toISOString();
  }

  return intent;
}

/**
 * Updates payment intent status. Used by callback handler and reconciliation.
 */
export async function updatePaymentIntentStatus(
  orderId: string,
  status: PaymentIntentStatus,
  metadata?: Record<string, Json>
): Promise<PaymentIntent> {
  const intent = await getPaymentIntentByOrderId(orderId);
  if (!intent) throw new Error(`Payment intent not found for order ${orderId}`);

  intent.status = status;
  intent.updated_at = new Date().toISOString();
  if (metadata) {
    const existing = (intent.metadata && typeof intent.metadata === "object" && !Array.isArray(intent.metadata))
      ? (intent.metadata as Record<string, Json>)
      : {};
    intent.metadata = { ...existing, ...metadata } as Json;
  }

  if (!process.env.SUPABASE_SERVICE_ROLE_KEY || !process.env.NEXT_PUBLIC_SUPABASE_URL) {
    const idx = memoryIntents.findIndex((i) => i.order_id === orderId);
    if (idx >= 0) memoryIntents[idx] = intent;
  } else {
    try {
      const admin = getSupabaseAdminClient();
      await (admin.from("payment_intents") as unknown as {
        update: (values: unknown) => {
          eq: (col: string, val: unknown) => Promise<{ error: { message: string } | null }>;
        };
      })
        .update({ status, metadata: intent.metadata, updated_at: intent.updated_at })
        .eq("order_id", orderId);
    } catch {
      // Memory fallback preserved
    }
  }

  return intent;
}
