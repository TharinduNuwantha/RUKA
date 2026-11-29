import { NextResponse } from "next/server";
import { getAdminMembershipPlans, upsertMembershipPlan } from "@/server/membership/plans";

export async function GET() {
  try {
    const plans = await getAdminMembershipPlans();
    return NextResponse.json({ success: true, plans });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to load membership plans";
    const status = message.includes("Unauthorized") || message.includes("Forbidden") ? 403 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const plan = await upsertMembershipPlan({
      id: body.id || undefined,
      code: body.code,
      name_en: body.name_en,
      name_si: body.name_si,
      description_en: body.description_en,
      description_si: body.description_si,
      price_lkr: Number(body.price_lkr),
      currency: "LKR",
      cycle_days: Number(body.cycle_days || 30),
      is_active: body.is_active !== undefined ? Boolean(body.is_active) : true,
      is_published: body.is_published !== undefined ? Boolean(body.is_published) : false,
      display_order: Number(body.display_order || 0),
      terms_en: body.terms_en,
      terms_si: body.terms_si,
    });

    return NextResponse.json({ success: true, plan });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to upsert membership plan";
    const status = message.includes("Unauthorized") || message.includes("Forbidden") ? 403 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
