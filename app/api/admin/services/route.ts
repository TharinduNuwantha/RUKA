import { NextResponse } from "next/server";
import { upsertService, toggleServiceActive } from "@/server/catalog/service";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const service = await upsertService({
      id: body.id || undefined,
      category_id: body.category_id,
      code: body.code,
      name_en: body.name_en,
      name_si: body.name_si,
      description_en: body.description_en,
      description_si: body.description_si,
      price_lkr: Number(body.price_lkr),
      duration_minutes: Number(body.duration_minutes),
      buffer_minutes: Number(body.buffer_minutes || 0),
      is_quote_required: Boolean(body.is_quote_required),
      is_active: body.is_active !== undefined ? Boolean(body.is_active) : true,
      display_order: Number(body.display_order || 0),
    });

    return NextResponse.json({ success: true, service });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to upsert service";
    const status = message.includes("Unauthorized") || message.includes("Forbidden") ? 403 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    if (!body.serviceId || typeof body.isActive !== "boolean") {
      return NextResponse.json({ error: "Missing serviceId or isActive flag" }, { status: 400 });
    }

    await toggleServiceActive(body.serviceId, body.isActive);
    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to update service status";
    const status = message.includes("Unauthorized") || message.includes("Forbidden") ? 403 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
