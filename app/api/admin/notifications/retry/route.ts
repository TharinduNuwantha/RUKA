import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/server/auth/guards";
import { hasRequiredRole } from "@/lib/auth/roles";
import { retryNotification } from "@/server/notifications/service";
import type { UserRole } from "@/types/database";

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
 * POST /api/admin/notifications/retry
 * Retries delivery of a failed or unconfigured outbox item.
 */
export async function POST(request: Request) {
  try {
    const user = await resolveManagerUser(request);
    if (!user || !hasRequiredRole(user.role, "manager")) {
      return NextResponse.json(
        { error: "Forbidden: Manager privileges required to retry notifications." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { outboxId } = body;

    if (!outboxId) {
      return NextResponse.json(
        { error: "Missing required field: outboxId is required." },
        { status: 400 }
      );
    }

    const result = await retryNotification(outboxId);

    return NextResponse.json({
      success: result.success,
      status: result.status,
      result,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to retry notification";
    const status = message.includes("Maximum retry attempts") ? 429 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
