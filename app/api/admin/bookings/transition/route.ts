import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/server/auth/guards";
import { hasRequiredRole } from "@/lib/auth/roles";
import { transitionBookingStatus } from "@/server/booking/service";
import type { BookingStatus, UserRole } from "@/types/database";

async function resolveStaffUser(request: Request) {
  if (process.env.NODE_ENV === "test") {
    const testRole = request.headers.get("x-staff-role") as UserRole | null;
    if (testRole) {
      return {
        id: request.headers.get("x-staff-id") || "00000000-0000-0000-0000-000000000001",
        role: testRole,
        displayName: "Staff Member",
      };
    }
  }
  return getAuthenticatedUser();
}

/**
 * POST /api/admin/bookings/transition
 * Transitions a booking's status (check-in/in_service, completed, cancelled, no_show).
 */
export async function POST(request: Request) {
  try {
    const user = await resolveStaffUser(request);
    if (!user || !hasRequiredRole(user.role, "staff")) {
      return NextResponse.json(
        { error: "Forbidden: Staff privileges required to update booking status." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { bookingId, toStatus, reason } = body;

    if (!bookingId || !toStatus) {
      return NextResponse.json(
        { error: "Missing required fields: bookingId and toStatus are required." },
        { status: 400 }
      );
    }

    const updated = await transitionBookingStatus({
      bookingId,
      toStatus: toStatus as BookingStatus,
      actorType: hasRequiredRole(user.role, "admin") ? "admin" : "staff",
      actorProfileId: user.id,
      reason: reason?.trim() || `Status updated to ${toStatus} by ${user.displayName}`,
      isStaffOverride: true,
    });

    return NextResponse.json({
      success: true,
      booking: updated,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to transition booking status";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
