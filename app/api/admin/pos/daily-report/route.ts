import { NextResponse } from "next/server";
import { requireAuthUser } from "@/server/auth/guards";
import { getDailyPaymentReport } from "@/server/payments/pos";

export async function GET(request: Request) {
  try {
    await requireAuthUser("staff");
    const { searchParams } = new URL(request.url);
    const dateParam = searchParams.get("date") || (new Date().toISOString().split("T")[0] as string);

    const report = await getDailyPaymentReport(dateParam);

    return NextResponse.json({
      success: true,
      report,
    });
  } catch (error: any) {
    const status =
      error.message?.includes("forbidden") || error.message?.includes("unauthorized")
        ? 403
        : 400;
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to generate daily POS report.",
      },
      { status }
    );
  }
}
