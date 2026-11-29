import { NextResponse } from "next/server";
import { APP_CURRENCY, APP_TIMEZONE } from "@/lib/constants";

export async function GET() {
  return NextResponse.json(
    {
      ok: true,
      service: "ruka-barber",
      timezone: APP_TIMEZONE,
      currency: APP_CURRENCY,
      timestamp: new Date().toISOString(),
    },
    { status: 200 }
  );
}
