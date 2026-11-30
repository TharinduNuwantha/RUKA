import { NextResponse } from "next/server";
import { requireAuthUser } from "@/server/auth/guards";
import { getBookingPaymentBalance } from "@/server/payments/pos";

export async function GET(request: Request) {
  try {
    await requireAuthUser("staff");
    const { searchParams } = new URL(request.url);
    const bookingId = searchParams.get("bookingId");

    if (!bookingId) {
      return NextResponse.json(
        { success: false, error: "bookingId query parameter is required." },
        { status: 400 }
      );
    }

    const balance = await getBookingPaymentBalance(bookingId);
    return NextResponse.json({ success: true, balance });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to retrieve booking payment balance.";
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
