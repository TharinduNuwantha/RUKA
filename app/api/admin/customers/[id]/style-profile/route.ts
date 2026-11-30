import { NextResponse } from "next/server";
import { requireAuthUser } from "@/server/auth/guards";
import {
  getCustomerStyleProfile,
  upsertCustomerStyleProfile,
  getBarberAppointmentStyleView,
} from "@/server/customers/style-profile";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuthUser("staff");
    const { id } = await context.params;
    const [profile, barberView] = await Promise.all([
      getCustomerStyleProfile({ customerId: id, viewerRole: user.role }),
      getBarberAppointmentStyleView({
        customerId: id,
        actorId: user.id,
        actorRole: user.role,
      }),
    ]);

    return NextResponse.json({ success: true, profile, barberView });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to load style profile.";
    const status = message.includes("UNAUTHORIZED") || message.includes("FORBIDDEN") ? 403 : 400;
    return NextResponse.json({ success: false, error: message }, { status });
  }
}

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuthUser("staff");
    const { id } = await context.params;
    const body = (await request.json()) as Record<string, unknown>;

    const profile = await upsertCustomerStyleProfile({
      customerId: id,
      actorRole: user.role,
      updates: body,
    });

    return NextResponse.json({ success: true, profile });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to update style profile.";
    const status = message.includes("UNAUTHORIZED") || message.includes("FORBIDDEN") ? 403 : 400;
    return NextResponse.json({ success: false, error: message }, { status });
  }
}
