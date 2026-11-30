import { NextResponse } from "next/server";
import { requireAuthUser } from "@/server/auth/guards";
import {
  getQueueConfig,
  updateQueueConfig,
  rotateQueueQrToken,
  getAdminQueueList,
} from "@/server/queue/service";

export async function GET() {
  try {
    await requireAuthUser("staff");
    const [config, entries] = await Promise.all([
      getQueueConfig(),
      getAdminQueueList(),
    ]);
    return NextResponse.json({ success: true, config, entries });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to load admin queue.";
    const status = message.includes("UNAUTHORIZED") || message.includes("FORBIDDEN") ? 403 : 400;
    return NextResponse.json({ success: false, error: message }, { status });
  }
}

export async function PATCH(request: Request) {
  try {
    await requireAuthUser("manager");
    const body = (await request.json()) as {
      action?: "rotate_qr" | "update_config";
      is_enabled?: boolean;
      is_paused?: boolean;
      max_queue_size?: number;
      open_time?: string;
      close_time?: string;
    };

    if (body.action === "rotate_qr") {
      const config = await rotateQueueQrToken();
      return NextResponse.json({ success: true, config });
    }

    const config = await updateQueueConfig({
      is_enabled: body.is_enabled,
      is_paused: body.is_paused,
      max_queue_size: body.max_queue_size,
      open_time: body.open_time,
      close_time: body.close_time,
    });

    return NextResponse.json({ success: true, config });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to update queue config.";
    const status = message.includes("UNAUTHORIZED") || message.includes("FORBIDDEN") ? 403 : 400;
    return NextResponse.json({ success: false, error: message }, { status });
  }
}
