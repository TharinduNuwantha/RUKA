import { NextResponse } from "next/server";
import { recordAnalyticsEvent } from "@/server/analytics/privacy";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const dntHeader = request.headers.get("dnt") === "1";
    const gpcHeader = request.headers.get("sec-gpc") === "1";
    const doNotTrack = dntHeader || gpcHeader;

    const userAgent = request.headers.get("user-agent") || undefined;
    const ipAddress =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      undefined;
    const referrer = request.headers.get("referer") || undefined;

    const body = await request.json().catch(() => ({}));
    const eventName = typeof body.eventName === "string" ? body.eventName : "page_view";
    const path = typeof body.path === "string" ? body.path : "/";
    const locale = typeof body.locale === "string" ? body.locale : "en";
    const metadata =
      typeof body.metadata === "object" && body.metadata !== null ? body.metadata : {};

    const result = await recordAnalyticsEvent({
      eventName,
      path,
      locale,
      referrer,
      userAgent,
      ipAddress,
      doNotTrack,
      metadata,
    });

    return NextResponse.json({ ok: result.recorded, reason: result.reason });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Internal error" },
      { status: 500 }
    );
  }
}
