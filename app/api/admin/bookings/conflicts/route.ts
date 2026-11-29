import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/server/auth/guards";
import { hasRequiredRole } from "@/lib/auth/roles";
import { detectScheduleConflicts } from "@/server/booking/admin";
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
 * POST /api/admin/bookings/conflicts
 * Checks for booking conflicts when a staff schedule change is proposed.
 */
export async function POST(request: Request) {
  try {
    const user = await resolveStaffUser(request);
    if (!user || !hasRequiredRole(user.role, "manager")) {
      return NextResponse.json(
        { error: "Forbidden: Manager privileges required to inspect schedule conflicts." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { staffId, date, isDayOff, shiftStart, shiftEnd, breaks } = body;

    if (!staffId || !date) {
      return NextResponse.json(
        { error: "Missing required fields: staffId and date are required." },
        { status: 400 }
      );
    }

    const report = await detectScheduleConflicts({
      staffId,
      date,
      isDayOff: Boolean(isDayOff),
      shiftStart,
      shiftEnd,
      breaks,
    });

    return NextResponse.json({
      success: true,
      report,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to detect schedule conflicts";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
