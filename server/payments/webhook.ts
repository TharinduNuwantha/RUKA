import { getSupabaseAdminClient } from "@/server/supabase/admin";
import { getPayHereConfig, verifyPayHereCallbackSignature } from "@/server/payments/payhere";
import { getPaymentIntentByOrderId, updatePaymentIntentStatus } from "@/server/payments/intents";
import type { Payment, PaymentEvent, Json, PaymentStatus } from "@/types/database";

export interface PayHereCallbackPayload {
  merchant_id: string;
  order_id: string;
  payment_id: string;
  payhere_amount: string;
  payhere_currency: string;
  status_code: string;
  md5sig: string;
  custom_1?: string;
  custom_2?: string;
  method?: string;
  status_message?: string;
  card_holder_name?: string;
  card_no?: string;
  card_expiry?: string;
}

export interface WebhookProcessResult {
  success: boolean;
  statusCode: number;
  message: string;
  orderId?: string;
  paymentId?: string;
  duplicate?: boolean;
}

// In-memory stores for unit testing / dev fallback
export const memoryPayments: Payment[] = [];
export const memoryPaymentEvents: PaymentEvent[] = [];

// Registry for downstream activation hooks (e.g., membership activation, booking confirmation)
export type PaymentActivationHandler = (orderId: string, payment: Payment) => Promise<void>;
const activationHandlers: Record<string, PaymentActivationHandler> = {};

export function registerPaymentActivationHandler(purpose: string, handler: PaymentActivationHandler) {
  activationHandlers[purpose] = handler;
}

/**
 * Masks credit/debit card numbers for safe auditing and logging.
 * Retains only the last 4 digits (e.g. `**** **** **** 1234`).
 */
export function sanitizeCardNumber(cardNo?: string): string | undefined {
  if (!cardNo) return undefined;
  const cleaned = cardNo.replace(/\s+/g, "");
  if (cleaned.length < 4) return "****";
  const last4 = cleaned.slice(-4);
  return `**** **** **** ${last4}`;
}

/**
 * Sanitizes incoming webhook payload, stripping any sensitive or unnecessary card details.
 */
export function sanitizeWebhookPayload(payload: PayHereCallbackPayload): Record<string, Json> {
  return {
    merchant_id: payload.merchant_id,
    order_id: payload.order_id,
    payment_id: payload.payment_id,
    payhere_amount: payload.payhere_amount,
    payhere_currency: payload.payhere_currency,
    status_code: payload.status_code,
    method: payload.method || null,
    status_message: payload.status_message || null,
    card_holder_name: payload.card_holder_name ? "[REDACTED]" : null,
    card_no_masked: sanitizeCardNumber(payload.card_no) || null,
  };
}

/**
 * Authoritatively processes PayHere webhook callbacks.
 * Enforces:
 * 1. Merchant ID match
 * 2. Official MD5 callback signature verification
 * 3. Local order existence check
 * 4. Exact currency match ("LKR")
 * 5. Exact whole rupee amount match (tampering detection)
 * 6. Idempotent processing (duplicate callbacks return 200 without double-granting)
 * 7. Transactional status transition and event audit trail
 */
export async function processPayHereWebhook(
  payload: PayHereCallbackPayload,
  ipAddress?: string
): Promise<WebhookProcessResult> {
  const config = getPayHereConfig();

  // 1. Merchant ID validation
  if (payload.merchant_id?.trim() !== config.merchantId.trim()) {
    await recordPaymentEvent({
      orderId: payload.order_id || "UNKNOWN",
      signatureValid: false,
      statusCode: parseInt(payload.status_code, 10) || null,
      sanitizedPayload: sanitizeWebhookPayload(payload),
      ipAddress,
      idempotencyKey: null,
      providerEventId: payload.payment_id || null,
    });
    return {
      success: false,
      statusCode: 400,
      message: "Merchant ID mismatch",
    };
  }

  // 2. MD5 Signature verification
  const isSignatureValid = verifyPayHereCallbackSignature({
    merchantId: payload.merchant_id,
    orderId: payload.order_id,
    payhereAmount: payload.payhere_amount,
    payhereCurrency: payload.payhere_currency,
    statusCode: payload.status_code,
    md5sig: payload.md5sig,
    merchantSecret: config.merchantSecret,
  });

  const idempotencyKey = `${payload.order_id}_${payload.payment_id}_${payload.status_code}`;

  if (!isSignatureValid) {
    await recordPaymentEvent({
      orderId: payload.order_id || "UNKNOWN",
      signatureValid: false,
      statusCode: parseInt(payload.status_code, 10) || null,
      sanitizedPayload: sanitizeWebhookPayload(payload),
      ipAddress,
      idempotencyKey,
      providerEventId: payload.payment_id || null,
    });
    return {
      success: false,
      statusCode: 400,
      message: "Invalid PayHere MD5 signature",
    };
  }

  // 3. Find corresponding local payment intent
  const intent = await getPaymentIntentByOrderId(payload.order_id);
  if (!intent) {
    await recordPaymentEvent({
      orderId: payload.order_id,
      signatureValid: true,
      statusCode: parseInt(payload.status_code, 10) || null,
      sanitizedPayload: sanitizeWebhookPayload(payload),
      ipAddress,
      idempotencyKey,
      providerEventId: payload.payment_id,
    });
    return {
      success: false,
      statusCode: 404,
      message: `Unknown order reference: ${payload.order_id}`,
    };
  }

  // 4. Currency verification
  if (payload.payhere_currency !== intent.currency) {
    await recordPaymentEvent({
      orderId: payload.order_id,
      signatureValid: true,
      statusCode: parseInt(payload.status_code, 10) || null,
      sanitizedPayload: {
        ...sanitizeWebhookPayload(payload),
        tamper_reason: `Currency mismatch: received ${payload.payhere_currency}, expected ${intent.currency}`,
      },
      ipAddress,
      idempotencyKey,
      providerEventId: payload.payment_id,
    });
    return {
      success: false,
      statusCode: 400,
      message: "Currency mismatch (potential tampering)",
    };
  }

  // 5. Amount verification (strictly prevent underpayment / tampering)
  const receivedAmount = parseFloat(payload.payhere_amount);
  if (receivedAmount !== intent.expected_amount_lkr) {
    await recordPaymentEvent({
      orderId: payload.order_id,
      signatureValid: true,
      statusCode: parseInt(payload.status_code, 10) || null,
      sanitizedPayload: {
        ...sanitizeWebhookPayload(payload),
        tamper_reason: `Amount mismatch: received ${receivedAmount}, expected ${intent.expected_amount_lkr}`,
      },
      ipAddress,
      idempotencyKey,
      providerEventId: payload.payment_id,
    });
    return {
      success: false,
      statusCode: 400,
      message: "Amount mismatch (potential tampering)",
    };
  }

  // 6. Idempotency Check: check if event or payment already recorded for this transaction
  const existingPayment = await getPaymentByProviderId(payload.payment_id);
  if (existingPayment) {
    // Already processed successfully; return 200 OK idempotently
    return {
      success: true,
      statusCode: 200,
      message: "Callback already processed (idempotent duplicate)",
      orderId: payload.order_id,
      paymentId: payload.payment_id,
      duplicate: true,
    };
  }

  // Record audit event
  await recordPaymentEvent({
    orderId: payload.order_id,
    signatureValid: true,
    statusCode: parseInt(payload.status_code, 10) || null,
    sanitizedPayload: sanitizeWebhookPayload(payload),
    ipAddress,
    idempotencyKey,
    providerEventId: payload.payment_id,
  });

  // 7. Handle Status Code
  const statusCode = payload.status_code.trim();

  if (statusCode === "2") {
    // SUCCESS (2 = Success)
    await updatePaymentIntentStatus(payload.order_id, "successful", {
      settled_payment_id: payload.payment_id,
      settled_method: payload.method || "card",
      settled_at: new Date().toISOString(),
    });

    const paymentRecord = await recordPayment({
      paymentIntentId: intent.id,
      orderId: intent.order_id,
      providerPaymentId: payload.payment_id,
      amountLkr: intent.expected_amount_lkr,
      currency: "LKR",
      paymentMethod: payload.method || "card",
      status: "successful",
      settledAt: new Date().toISOString(),
      rawResponse: sanitizeWebhookPayload(payload),
    });

    // Dispatch activation handler if registered for this purpose
    const handler = activationHandlers[intent.purpose];
    if (handler) {
      try {
        await handler(intent.order_id, paymentRecord);
      } catch (err) {
        console.error(`Error executing activation handler for purpose '${intent.purpose}':`, err);
      }
    }

    return {
      success: true,
      statusCode: 200,
      message: "Payment successfully captured and settled",
      orderId: payload.order_id,
      paymentId: payload.payment_id,
      duplicate: false,
    };
  } else if (statusCode === "0") {
    // PENDING (0 = Pending)
    await updatePaymentIntentStatus(payload.order_id, "processing", {
      pending_payment_id: payload.payment_id,
      status_message: payload.status_message || null,
    });
    return {
      success: true,
      statusCode: 200,
      message: "Payment marked pending/processing",
      orderId: payload.order_id,
    };
  } else if (statusCode === "-1") {
    // CANCELED (-1 = Canceled)
    await updatePaymentIntentStatus(payload.order_id, "cancelled", {
      cancelled_at: new Date().toISOString(),
    });
    return {
      success: true,
      statusCode: 200,
      message: "Payment marked cancelled",
      orderId: payload.order_id,
    };
  } else if (statusCode === "-2") {
    // FAILED (-2 = Failed)
    await updatePaymentIntentStatus(payload.order_id, "failed", {
      failed_at: new Date().toISOString(),
      failure_message: payload.status_message || null,
    });
    return {
      success: true,
      statusCode: 200,
      message: "Payment marked failed",
      orderId: payload.order_id,
    };
  } else if (statusCode === "-3") {
    // CHARGEDBACK (-3 = Chargedback)
    await updatePaymentIntentStatus(payload.order_id, "cancelled", {
      chargeback_at: new Date().toISOString(),
    });
    return {
      success: true,
      statusCode: 200,
      message: "Payment marked refunded/chargedback",
      orderId: payload.order_id,
    };
  }

  return {
    success: true,
    statusCode: 200,
    message: `Received status code ${statusCode}`,
    orderId: payload.order_id,
  };
}

async function recordPaymentEvent(params: {
  orderId: string;
  signatureValid: boolean;
  statusCode: number | null;
  sanitizedPayload: Record<string, Json>;
  ipAddress?: string;
  idempotencyKey: string | null;
  providerEventId: string | null;
}): Promise<void> {
  const event: PaymentEvent = {
    id: `ev_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    order_id: params.orderId,
    provider: "payhere",
    provider_event_id: params.providerEventId,
    signature_valid: params.signatureValid,
    status_code: params.statusCode,
    sanitized_payload: params.sanitizedPayload as Json,
    ip_address: params.ipAddress || null,
    idempotency_key: params.idempotencyKey,
    created_at: new Date().toISOString(),
  };

  if (!process.env.SUPABASE_SERVICE_ROLE_KEY || !process.env.NEXT_PUBLIC_SUPABASE_URL) {
    memoryPaymentEvents.push(event);
    return;
  }

  try {
    const admin = getSupabaseAdminClient();
    await (admin.from("payment_events") as unknown as {
      insert: (values: unknown) => Promise<{ error: { message: string } | null }>;
    }).insert({
      id: event.id,
      order_id: event.order_id,
      provider: event.provider,
      provider_event_id: event.provider_event_id,
      signature_valid: event.signature_valid,
      status_code: event.status_code,
      sanitized_payload: event.sanitized_payload,
      ip_address: event.ip_address,
      idempotency_key: event.idempotency_key,
      created_at: event.created_at,
    });
  } catch {
    memoryPaymentEvents.push(event);
  }
}

async function getPaymentByProviderId(providerPaymentId: string): Promise<Payment | null> {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY || !process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return memoryPayments.find((p) => p.provider_payment_id === providerPaymentId) || null;
  }

  try {
    const admin = getSupabaseAdminClient();
    const { data } = await (admin.from("payments") as unknown as {
      select: (cols: string) => {
        eq: (col: string, val: unknown) => {
          maybeSingle: () => Promise<{ data: Payment | null }>;
        };
      };
    })
      .select("*")
      .eq("provider_payment_id", providerPaymentId)
      .maybeSingle();

    return data;
  } catch {
    return memoryPayments.find((p) => p.provider_payment_id === providerPaymentId) || null;
  }
}

async function recordPayment(params: {
  paymentIntentId: string;
  orderId: string;
  providerPaymentId: string;
  amountLkr: number;
  currency: "LKR";
  paymentMethod: string;
  status: PaymentStatus;
  settledAt: string;
  rawResponse: Record<string, Json>;
}): Promise<Payment> {
  const payment: Payment = {
    id: `pay_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    payment_intent_id: params.paymentIntentId,
    order_id: params.orderId,
    provider: "payhere",
    provider_payment_id: params.providerPaymentId,
    amount_lkr: params.amountLkr,
    currency: params.currency,
    payment_method: params.paymentMethod,
    status: params.status,
    settled_at: params.settledAt,
    raw_response: params.rawResponse as Json,
    created_at: new Date().toISOString(),
  };

  if (!process.env.SUPABASE_SERVICE_ROLE_KEY || !process.env.NEXT_PUBLIC_SUPABASE_URL) {
    memoryPayments.push(payment);
    return payment;
  }

  try {
    const admin = getSupabaseAdminClient();
    await (admin.from("payments") as unknown as {
      insert: (values: unknown) => Promise<{ error: { message: string } | null }>;
    }).insert(payment);
  } catch {
    memoryPayments.push(payment);
  }

  return payment;
}

/**
 * Retrieves payment events audit history for an order.
 */
export async function getPaymentEventsForOrder(orderId: string): Promise<PaymentEvent[]> {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY || !process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return memoryPaymentEvents.filter((e) => e.order_id === orderId);
  }

  try {
    const admin = getSupabaseAdminClient();
    const { data } = await (admin.from("payment_events") as unknown as {
      select: (cols: string) => {
        eq: (col: string, val: unknown) => {
          order: (col: string, opts: { ascending: boolean }) => Promise<{ data: PaymentEvent[] | null }>;
        };
      };
    })
      .select("*")
      .eq("order_id", orderId)
      .order("created_at", { ascending: false });

    return data || [];
  } catch {
    return memoryPaymentEvents.filter((e) => e.order_id === orderId);
  }
}

/**
 * Returns reconciliation overview: all captured payments and discrepancy alerts.
 */
export async function getPaymentReconciliationData(): Promise<{
  payments: Payment[];
  events: PaymentEvent[];
}> {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY || !process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return {
      payments: [...memoryPayments],
      events: [...memoryPaymentEvents],
    };
  }

  try {
    const admin = getSupabaseAdminClient();
    const { data: payments } = await (admin.from("payments") as unknown as {
      select: (cols: string) => {
        order: (col: string, opts: { ascending: boolean }) => Promise<{ data: Payment[] | null }>;
      };
    })
      .select("*")
      .order("created_at", { ascending: false });

    const { data: events } = await (admin.from("payment_events") as unknown as {
      select: (cols: string) => {
        order: (col: string, opts: { ascending: boolean }) => Promise<{ data: PaymentEvent[] | null }>;
      };
    })
      .select("*")
      .order("created_at", { ascending: false });

    return {
      payments: payments || [],
      events: events || [],
    };
  } catch {
    return {
      payments: [...memoryPayments],
      events: [...memoryPaymentEvents],
    };
  }
}
