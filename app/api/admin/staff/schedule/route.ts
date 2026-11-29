import { NextResponse } from "next/server";
import { saveStaffSchedule } from "@/server/staff/service";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (!body.staffId || !Array.isArray(body.schedules)) {
      return NextResponse.json({ error: "Missing staffId or schedules array" }, { status: 400 });
    }

    await saveStaffSchedule(body.staffId, body.schedules);
    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to save staff schedule";
    const status = message.includes("Unauthorized") || message.includes("Forbidden") ? 403 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
