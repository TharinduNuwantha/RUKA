import { NextResponse } from "next/server";
import {
  joinWalkinQueue,
  InvalidQrTokenError,
  QueueDisabledError,
  QueueFullError,
  RateLimitExceededError,
  DuplicateQueueJoinError,
} from "@/server/queue/service";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      qrToken?: string;
      customerName: string;
      customerPhone: string;
      serviceId: string;
      preferredStaffId?: string | null;
      notes?: string;
    };

    const forwardedFor = request.headers.get("x-forwarded-for");
    const clientIp = forwardedFor ? forwardedFor.split(",")[0]?.trim() : "unknown";

    const entry = await joinWalkinQueue({
      qrToken: body.qrToken,
      isStaffWalkin: false,
      customerName: body.customerName,
      customerPhone: body.customerPhone,
      serviceId: body.serviceId,
      preferredStaffId: body.preferredStaffId || null,
      notes: body.notes,
      clientIp,
    });

    return NextResponse.json({
      success: true,
      ticket: {
        tokenNumber: entry.token_number,
        position: entry.position,
        estimatedWaitMinutes: entry.estimated_wait_minutes,
        checkInToken: entry.check_in_token,
        status: entry.status,
      },
    });
  } catch (error: unknown) {
    let status = 400;
    if (error instanceof InvalidQrTokenError) status = 403;
    if (error instanceof RateLimitExceededError) status = 429;
    if (error instanceof QueueFullError || error instanceof QueueDisabledError) status = 409;
    if (error instanceof DuplicateQueueJoinError) status = 409;

    const message = error instanceof Error ? error.message : "Failed to join walk-in queue.";
    return NextResponse.json({ success: false, error: message }, { status });
  }
}
