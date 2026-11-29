import { NextRequest, NextResponse } from "next/server";
import {
  transitionBookingStatus,
  CancellationPolicyError,
  InvalidStateTransitionError,
} from "@/server/booking/service";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      bookingId: string;
      reason?: string;
      isStaffOverride?: boolean;
      actorType?: "customer" | "staff" | "system" | "admin";
    };

    if (!body.bookingId) {
      return NextResponse.json(
        { error: "Field 'bookingId' is required." },
        { status: 400 }
      );
    }

    const updated = await transitionBookingStatus({
      bookingId: body.bookingId,
      toStatus: "cancelled",
      actorType: body.actorType || "customer",
      reason: body.reason,
      isStaffOverride: body.isStaffOverride,
    });

    return NextResponse.json(updated);
  } catch (err: unknown) {
    if (err instanceof CancellationPolicyError) {
      return NextResponse.json(
        { code: err.code, error: err.message },
        { status: 422 }
      );
    }

    if (err instanceof InvalidStateTransitionError) {
      return NextResponse.json(
        { code: err.code, error: err.message },
        { status: 400 }
      );
    }

    const message = err instanceof Error ? err.message : "Failed to cancel booking.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
