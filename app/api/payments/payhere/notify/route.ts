import { NextRequest, NextResponse } from "next/server";
import { processPayHereWebhook, type PayHereCallbackPayload } from "@/server/payments/webhook";

/**
 * PayHere Server Notification Webhook Endpoint.
 * Receives `application/x-www-form-urlencoded` payloads asynchronously from PayHere servers.
 *
 * Security:
 * - Publicly accessible by PayHere IP/servers
 * - Validates merchant ID, MD5 signature, local order existence, currency, and expected amount
 * - Redacts sensitive cardholder details before logging
 * - Enforces idempotency to avoid double-crediting
 */
export async function POST(request: NextRequest) {
  try {
    let payload: Partial<PayHereCallbackPayload> = {};

    const contentType = request.headers.get("content-type") || "";

    if (contentType.includes("application/x-www-form-urlencoded") || contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      payload = {
        merchant_id: (formData.get("merchant_id") as string) || "",
        order_id: (formData.get("order_id") as string) || "",
        payment_id: (formData.get("payment_id") as string) || "",
        payhere_amount: (formData.get("payhere_amount") as string) || "",
        payhere_currency: (formData.get("payhere_currency") as string) || "",
        status_code: (formData.get("status_code") as string) || "",
        md5sig: (formData.get("md5sig") as string) || "",
        custom_1: (formData.get("custom_1") as string) || undefined,
        custom_2: (formData.get("custom_2") as string) || undefined,
        method: (formData.get("method") as string) || undefined,
        status_message: (formData.get("status_message") as string) || undefined,
        card_holder_name: (formData.get("card_holder_name") as string) || undefined,
        card_no: (formData.get("card_no") as string) || undefined,
        card_expiry: (formData.get("card_expiry") as string) || undefined,
      };
    } else {
      // Fallback for JSON testing/dev clients
      const body = await request.json().catch(() => ({}));
      payload = body;
    }

    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "127.0.0.1";

    const result = await processPayHereWebhook(payload as PayHereCallbackPayload, ip);

    return NextResponse.json(
      {
        received: result.success,
        message: result.message,
        order_id: result.orderId,
        duplicate: result.duplicate,
      },
      { status: result.statusCode }
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal server error";
    console.error("PayHere Webhook processing error:", error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
