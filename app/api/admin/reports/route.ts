import { NextResponse } from "next/server";
import { requireAuthUser } from "@/server/auth/guards";
import { generateOperationalReport } from "@/server/reports/service";
import { getColomboTodayDateString } from "@/lib/datetime";
import type { PosPaymentMethod } from "@/types/database";

export async function GET(request: Request) {
  try {
    await requireAuthUser("manager");
    const { searchParams } = new URL(request.url);
    const today = getColomboTodayDateString();
    const fromDate = searchParams.get("from") || today;
    const toDate = searchParams.get("to") || today;
    const staffId = searchParams.get("staffId") || undefined;
    const serviceId = searchParams.get("serviceId") || undefined;
    const paymentMethod = (searchParams.get("paymentMethod") as PosPaymentMethod) || undefined;

    const report = await generateOperationalReport({
      fromDate,
      toDate,
      staffId,
      serviceId,
      paymentMethod,
    });

    return NextResponse.json({ success: true, report });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to generate report.";
    const status = message.includes("UNAUTHORIZED") || message.includes("FORBIDDEN") ? 403 : 400;
    return NextResponse.json({ success: false, error: message }, { status });
  }
}
