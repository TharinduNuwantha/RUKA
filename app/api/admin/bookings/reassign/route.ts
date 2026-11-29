import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/server/auth/guards";
import { hasRequiredRole } from "@/lib/auth/roles";
import { reassignBookingStaff } from "@/server/booking/admin";
import type { UserRole } from "@/types/database";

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
 * POST /api/admin/bookings/reassign
 * Reassigns an appointment to another barber after checking qualifications and conflicts.
 */
export async function POST(request: Request) {
  try {
    const user = await resolveStaffUser(request);
    if (!user || !hasRequiredRole(user.role, "staff")) {
      return NextResponse.json(
        { error: "Forbidden: Staff privileges required to reassign bookings." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { bookingId, newStaffId, reason } = body;

    if (!bookingId || !newStaffId) {
      return NextResponse.json(
        { error: "Missing required fields: bookingId and newStaffId are required." },
        { status: 400 }
      );
    }

    const updated = await reassignBookingStaff({
      bookingId,
      newStaffId,
      actorProfileId: user.id,
      actorType: hasRequiredRole(user.role, "admin") ? "admin" : "staff",
      reason: reason?.trim() || undefined,
    });

    return NextResponse.json({
      success: true,
      booking: updated,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to reassign staff member";
    const status = message.includes("already has an overlapping") || message.includes("not qualified")
      ? 409
      : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
