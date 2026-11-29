import { NextResponse } from "next/server";
import { setStaffServices } from "@/server/staff/service";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (!body.staffId || !Array.isArray(body.serviceIds)) {
      return NextResponse.json({ error: "Missing staffId or serviceIds array" }, { status: 400 });
    }

    await setStaffServices(body.staffId, body.serviceIds);
    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to update staff skills";
    const status = message.includes("Unauthorized") || message.includes("Forbidden") ? 403 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
