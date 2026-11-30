import { NextRequest, NextResponse } from "next/server";
import { getMemberPortalData } from "@/server/membership/purchase";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const phone = searchParams.get("phone") || undefined;
    const membershipNumber = searchParams.get("membership_number") || undefined;

    if (!phone && !membershipNumber) {
      return NextResponse.json(
        { error: "Provide either phone or membership_number for portal verification" },
        { status: 400 }
      );
    }

    const data = await getMemberPortalData({
      phone,
      membershipNumber,
    });

    if (!data) {
      return NextResponse.json({ error: "No member record found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, data });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
