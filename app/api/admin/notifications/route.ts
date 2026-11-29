import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/server/auth/guards";
import { hasRequiredRole } from "@/lib/auth/roles";
import {
  fetchNotificationOutbox,
  enqueueNotification,
} from "@/server/notifications/service";
import type { NotificationStatus, NotificationChannel, UserRole } from "@/types/database";

async function resolveManagerUser(request: Request) {
  if (process.env.NODE_ENV === "test") {
    const testRole = request.headers.get("x-staff-role") as UserRole | null;
    if (testRole) {
      return {
        id: request.headers.get("x-staff-id") || "00000000-0000-0000-0000-000000000001",
        role: testRole,
        displayName: "Manager Member",
      };
    }
  }
  return getAuthenticatedUser();
}

/**
 * GET /api/admin/notifications
 * Lists notification outbox records with optional status, channel, and limit filters.
 */
export async function GET(request: Request) {
  try {
    const user = await resolveManagerUser(request);
    if (!user || !hasRequiredRole(user.role, "manager")) {
      return NextResponse.json(
        { error: "Forbidden: Manager privileges required to view notification outbox." },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const statusParam = searchParams.get("status") as NotificationStatus | "all" | null;
    const channelParam = searchParams.get("channel") as NotificationChannel | "all" | null;
    const limit = searchParams.get("limit") ? parseInt(searchParams.get("limit")!, 10) : 50;

    const items = await fetchNotificationOutbox({
      status: statusParam || "all",
      channel: channelParam || "all",
      limit,
    });

    return NextResponse.json({
      success: true,
      count: items.length,
      items,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to fetch notification outbox";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

/**
 * POST /api/admin/notifications
 * Enqueues a notification into the durable outbox.
 */
export async function POST(request: Request) {
  try {
    const user = await resolveManagerUser(request);
    if (!user || !hasRequiredRole(user.role, "manager")) {
      return NextResponse.json(
        { error: "Forbidden: Manager privileges required to enqueue notifications." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const {
      idempotencyKey,
      recipientPhone,
      recipientEmail,
      recipientName,
      channel,
      notificationType,
      locale = "en",
      isMarketing = false,
      marketingOptIn = false,
      bookingId,
      payload,
    } = body;

    if (!idempotencyKey || !recipientName || !channel || !notificationType) {
      return NextResponse.json(
        { error: "Missing required fields: idempotencyKey, recipientName, channel, and notificationType are required." },
        { status: 400 }
      );
    }

    const item = await enqueueNotification({
      idempotencyKey,
      recipientPhone,
      recipientEmail,
      recipientName,
      channel,
      notificationType,
      locale,
      isMarketing: Boolean(isMarketing),
      marketingOptIn: Boolean(marketingOptIn),
      bookingId,
      payload,
    });

    return NextResponse.json({
      success: true,
      item,
    }, { status: 201 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to enqueue notification";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
