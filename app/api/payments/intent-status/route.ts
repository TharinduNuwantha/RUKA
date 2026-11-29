import { NextResponse } from "next/server";
import { getPaymentIntentByOrderId } from "@/server/payments/intents";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const orderId = searchParams.get("order_id");

    if (!orderId?.trim()) {
      return NextResponse.json({ error: "Missing required order_id query parameter." }, { status: 400 });
    }

    const intent = await getPaymentIntentByOrderId(orderId.trim());
    if (!intent) {
      return NextResponse.json({ error: "Payment intent not found." }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      intent: {
        order_id: intent.order_id,
        purpose: intent.purpose,
        expected_amount_lkr: intent.expected_amount_lkr,
        currency: intent.currency,
        status: intent.status,
        expires_at: intent.expires_at,
        created_at: intent.created_at,
      },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to retrieve payment intent status";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const orderId = body.order_id;

    if (!orderId?.trim()) {
      return NextResponse.json({ error: "Missing required order_id field." }, { status: 400 });
    }

    const intent = await getPaymentIntentByOrderId(orderId.trim());
    if (!intent) {
      return NextResponse.json({ error: "Payment intent not found." }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      intent: {
        order_id: intent.order_id,
        purpose: intent.purpose,
        expected_amount_lkr: intent.expected_amount_lkr,
        currency: intent.currency,
        status: intent.status,
        expires_at: intent.expires_at,
        created_at: intent.created_at,
      },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to retrieve payment intent status";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
