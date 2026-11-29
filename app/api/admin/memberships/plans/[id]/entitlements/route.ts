import { NextResponse } from "next/server";
import { setPlanEntitlements } from "@/server/membership/plans";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    if (!Array.isArray(body.entitlements)) {
      return NextResponse.json({ error: "Entitlements must be an array" }, { status: 400 });
    }

    const entitlements = await setPlanEntitlements(id, body.entitlements);
    return NextResponse.json({ success: true, entitlements });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to set plan entitlements";
    const status = message.includes("Unauthorized") || message.includes("Forbidden") ? 403 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
