import { NextResponse } from "next/server";
import { APP_CURRENCY, APP_TIMEZONE } from "@/lib/constants";
import { isPayHereLiveMode } from "@/server/payments/payhere";

export const dynamic = "force-dynamic";

export async function GET() {
  const isLivePayments = isPayHereLiveMode();
  const hasSupabaseUrl = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const hasServiceRoleKey = Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY);

  const databaseStatus = hasSupabaseUrl && hasServiceRoleKey ? "connected" : "simulated";

  const payload = {
    ok: true,
    service: "ruka-barber",
    version: "0.1.0",
    status: "healthy",
    timezone: APP_TIMEZONE,
    currency: APP_CURRENCY,
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor(process.uptime ? process.uptime() : 0),
    environment: process.env.NODE_ENV || "development",
    subsystems: {
      database: databaseStatus,
      storage: "operational",
      payments: {
        provider: "payhere",
        mode: isLivePayments ? "live" : "sandbox",
        currency: APP_CURRENCY,
      },
      locale: {
        default: "en",
        supported: ["en", "si"],
      },
    },
  };

  return NextResponse.json(payload, {
    status: 200,
    headers: {
      "Cache-Control": "no-store, no-cache, must-revalidate",
    },
  });
}
