import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/server/auth/guards";
import { hasRequiredRole } from "@/lib/auth/roles";
import {
  fetchAdminCalendarBookings,
  createAdminWalkInBooking,
} from "@/server/booking/admin";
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
 * GET /api/admin/bookings
 * Filters bookings by date, range, staff, status, and search string.
 */
export async function GET(request: Request) {
  try {
    const user = await resolveStaffUser(request);
    if (!user || !hasRequiredRole(user.role, "staff")) {
      return NextResponse.json(
        { error: "Forbidden: Staff privileges required to view calendar bookings." },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const date = searchParams.get("date") || undefined;
    const startDate = searchParams.get("startDate") || undefined;
    const endDate = searchParams.get("endDate") || undefined;
    const staffId = searchParams.get("staffId") || undefined;
    const statusParam = searchParams.get("status");
    const status = (statusParam as BookingStatus | "all") || undefined;
    const search = searchParams.get("search") || undefined;

    const bookings = await fetchAdminCalendarBookings({
      date,
      startDate,
      endDate,
      staffId,
      status,
      search,
    });

    return NextResponse.json({
      success: true,
      count: bookings.length,
      bookings,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to fetch calendar bookings";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

/**
 * POST /api/admin/bookings
 * Creates a walk-in or admin appointment with transactional slot check and exclusion constraint.
 */
export async function POST(request: Request) {
  try {
    const user = await resolveStaffUser(request);
    if (!user || !hasRequiredRole(user.role, "staff")) {
      return NextResponse.json(
        { error: "Forbidden: Staff privileges required to create appointments." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const {
      customerId,
      guestCustomer,
      staffId,
      serviceIds,
      startTime,
      channel = "walkin",
      internalNotes,
      customerNotes,
    } = body;

    if (!staffId || !serviceIds || !serviceIds.length || !startTime) {
      return NextResponse.json(
        { error: "Missing required fields: staffId, serviceIds, and startTime are required." },
        { status: 400 }
      );
    }

    const booking = await createAdminWalkInBooking({
      customerId,
      guestCustomer,
      staffId,
      serviceIds,
      startTime,
      channel,
      internalNotes,
      customerNotes,
      actorProfileId: user.id,
      actorType: hasRequiredRole(user.role, "admin") ? "admin" : "staff",
    });

    return NextResponse.json(
      {
        success: true,
        booking,
      },
      { status: 201 }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to create appointment";
    const status = message.includes("no longer available") || message.includes("Cannot book")
      ? 409
      : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
