import { NextResponse } from "next/server";
import {
  getPublicQueueBoard,
  getQueueEntryByCheckInToken,
} from "@/server/queue/service";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const checkInToken = searchParams.get("token");

    const board = await getPublicQueueBoard();
    let myTicket = null;
    if (checkInToken) {
      myTicket = await getQueueEntryByCheckInToken(checkInToken);
    }

    return NextResponse.json({
      success: true,
      ...board,
      myTicket,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to load queue status.";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
