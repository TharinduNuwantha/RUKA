import { NextResponse } from "next/server";
import { upsertStaffMember, toggleStaffActive } from "@/server/staff/service";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const staff = await upsertStaffMember({
      id: body.id || undefined,
      profile_id: body.profile_id || null,
      full_name: body.full_name,
      nickname: body.nickname || null,
      bio_en: body.bio_en || null,
      bio_si: body.bio_si || null,
      avatar_url: body.avatar_url || null,
      is_active: body.is_active !== undefined ? Boolean(body.is_active) : true,
      display_order: Number(body.display_order || 0),
    });

    return NextResponse.json({ success: true, staff });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to upsert staff member";
    const status = message.includes("Unauthorized") || message.includes("Forbidden") ? 403 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    if (!body.staffId || typeof body.isActive !== "boolean") {
      return NextResponse.json({ error: "Missing staffId or isActive flag" }, { status: 400 });
    }

    await toggleStaffActive(body.staffId, body.isActive);
    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to toggle staff status";
    const status = message.includes("Unauthorized") || message.includes("Forbidden") ? 403 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
