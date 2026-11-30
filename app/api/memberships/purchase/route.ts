import { NextRequest, NextResponse } from "next/server";
import { initiateMembershipPurchase } from "@/server/membership/purchase";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const { plan_id, customer_name, customer_phone, customer_email, payment_method } = body;

    if (!plan_id || !customer_name || !customer_phone) {
      return NextResponse.json(
        { error: "Missing required fields: plan_id, customer_name, customer_phone" },
        { status: 400 }
      );
    }

    const result = await initiateMembershipPurchase({
      planId: plan_id,
      customerName: customer_name,
      customerPhone: customer_phone,
      customerEmail: customer_email,
      paymentMethod: payment_method === "pay_at_salon" ? "pay_at_salon" : "online",
    });

    return NextResponse.json({
      success: true,
      membership: result.membership,
      checkoutPayload: result.paymentIntentResult?.checkoutPayload,
      checkoutUrl: result.paymentIntentResult?.checkoutUrl,
      orderId: result.paymentIntentResult?.intent.order_id,
      instructions: result.instructions,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to initiate membership purchase";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
