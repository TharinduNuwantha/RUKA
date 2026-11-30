import { NextResponse } from "next/server";
import { requireAuthUser } from "@/server/auth/guards";
import {
  transitionQueueEntry,
  reassignQueueEntry,
  callNextInQueue,
  joinWalkinQueue,
  AppointmentPriorityConflictError,
} from "@/server/queue/service";
import type { QueueEntryStatus } from "@/types/database";

export async function POST(request: Request) {
  try {
    const user = await requireAuthUser("staff");
    const body = (await request.json()) as {
      action: "transition" | "reassign" | "call_next" | "add_walkin";
      entryId?: string;
      toStatus?: QueueEntryStatus;
      assignedStaffId?: string;
      newStaffId?: string;
      staffId?: string;
      reason?: string;
      customerName?: string;
      customerPhone?: string;
      serviceId?: string;
      preferredStaffId?: string | null;
      notes?: string;
    };

    if (body.action === "call_next") {
      if (!body.staffId) {
        return NextResponse.json(
          { success: false, error: "staffId is required for call_next." },
          { status: 400 }
        );
      }
      const entry = await callNextInQueue({
        staffId: body.staffId,
        actorId: user.id,
        actorName: user.displayName,
      });
      return NextResponse.json({ success: true, entry });
    }

    if (body.action === "reassign") {
      if (!body.entryId || !body.newStaffId) {
        return NextResponse.json(
          { success: false, error: "entryId and newStaffId are required." },
          { status: 400 }
        );
      }
      const entry = await reassignQueueEntry({
        entryId: body.entryId,
        newStaffId: body.newStaffId,
        actorId: user.id,
        actorName: user.displayName,
        reason: body.reason,
      });
      return NextResponse.json({ success: true, entry });
    }

    if (body.action === "add_walkin") {
      if (!body.customerName || !body.customerPhone || !body.serviceId) {
        return NextResponse.json(
          { success: false, error: "customerName, customerPhone, and serviceId are required." },
          { status: 400 }
        );
      }
      const entry = await joinWalkinQueue({
        isStaffWalkin: true,
        customerName: body.customerName,
        customerPhone: body.customerPhone,
        serviceId: body.serviceId,
        preferredStaffId: body.preferredStaffId || null,
        notes: body.notes,
        bypassHoursCheck: true,
      });
      return NextResponse.json({ success: true, entry });
    }

    if (!body.entryId || !body.toStatus) {
      return NextResponse.json(
        { success: false, error: "entryId and toStatus are required." },
        { status: 400 }
      );
    }

    const entry = await transitionQueueEntry({
      entryId: body.entryId,
      toStatus: body.toStatus,
      assignedStaffId: body.assignedStaffId,
      actorId: user.id,
      actorName: user.displayName,
      reason: body.reason,
    });

    return NextResponse.json({ success: true, entry });
  } catch (error: unknown) {
    const status =
      error instanceof AppointmentPriorityConflictError
        ? 409
        : error instanceof Error &&
            (error.message.includes("UNAUTHORIZED") || error.message.includes("FORBIDDEN"))
          ? 403
          : 400;
    const message = error instanceof Error ? error.message : "Queue action failed.";
    return NextResponse.json({ success: false, error: message }, { status });
  }
}
