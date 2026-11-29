import { NextResponse } from "next/server";
import { togglePlanPublished } from "@/server/membership/plans";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    if (typeof body.is_published !== "boolean") {
      return NextResponse.json({ error: "is_published must be a boolean" }, { status: 400 });
    }

    const plan = await togglePlanPublished(id, body.is_published);
    return NextResponse.json({ success: true, plan });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to toggle plan publication";
    const status = message.includes("Unauthorized") || message.includes("Forbidden") ? 403 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
