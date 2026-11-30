import { NextResponse } from "next/server";
import { requireAuthUser } from "@/server/auth/guards";
import { processPosCheckout, type ProcessPosCheckoutInput } from "@/server/payments/pos";

export async function POST(request: Request) {
  try {
    const user = await requireAuthUser("staff");
    const body = (await request.json()) as ProcessPosCheckoutInput;

    const result = await processPosCheckout({
      ...body,
      staffId: user.id,
      staffName: body.staffName || user.displayName || "Staff Cashier",
    });

    return NextResponse.json({
      success: true,
      receipt: result.receipt,
      entries: result.entries,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to process POS checkout.";
    const status =
      message.includes("forbidden") || message.includes("unauthorized")
        ? 403
        : 400;
    return NextResponse.json(
      {
        success: false,
        error: message,
      },
      { status }
    );
  }
}
