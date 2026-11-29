import { NextResponse } from "next/server";
import { createPaymentIntent } from "@/server/payments/intents";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (!body.purpose || !body.customer_name || !body.customer_phone) {
      return NextResponse.json(
        { error: "Missing required fields: purpose, customer_name, and customer_phone are mandatory." },
        { status: 400 }
      );
    }

    const result = await createPaymentIntent({
      purpose: body.purpose,
      plan_id: body.plan_id,
      booking_id: body.booking_id,
      customer_id: body.customer_id,
      customer_name: body.customer_name,
      customer_email: body.customer_email,
      customer_phone: body.customer_phone,
      is_admin_override: Boolean(body.is_admin_override),
    });

    return NextResponse.json({
      success: true,
      order_id: result.intent.order_id,
      expected_amount_lkr: result.intent.expected_amount_lkr,
      currency: result.intent.currency,
      status: result.intent.status,
      checkoutPayload: result.checkoutPayload,
      checkoutUrl: result.checkoutUrl,
      mode: result.mode,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to create payment intent";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
