import { NextRequest, NextResponse } from "next/server";
import { getAvailableSlots } from "@/server/booking/availability";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const date = searchParams.get("date");
    const serviceIdsParam = searchParams.get("serviceIds");
    const staffId = searchParams.get("staffId") || undefined;

    if (!date) {
      return NextResponse.json(
        { error: "Query parameter 'date' (YYYY-MM-DD) is required." },
        { status: 400 }
      );
    }

    if (!serviceIdsParam) {
      return NextResponse.json(
        { error: "Query parameter 'serviceIds' (comma-separated) is required." },
        { status: 400 }
      );
    }

    const serviceIds = serviceIdsParam
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    if (serviceIds.length === 0) {
      return NextResponse.json(
        { error: "At least one valid service ID must be supplied." },
        { status: 400 }
      );
    }

    const availability = await getAvailableSlots({
      date,
      serviceIds,
      staffId,
    });

    return NextResponse.json(availability);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
