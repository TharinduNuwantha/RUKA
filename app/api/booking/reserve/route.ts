import { NextRequest, NextResponse } from "next/server";
import {
  createBookingTransaction,
  SlotUnavailableError,
  type CreateBookingInput,
} from "@/server/booking/service";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as CreateBookingInput;

    if (!body.startTime) {
      return NextResponse.json(
        { error: "Field 'startTime' (ISO 8601 string) is required." },
        { status: 400 }
      );
    }

    if (!body.staffId) {
      return NextResponse.json(
        { error: "Field 'staffId' is required." },
        { status: 400 }
      );
    }

    if (!body.serviceIds || !Array.isArray(body.serviceIds) || body.serviceIds.length === 0) {
      return NextResponse.json(
        { error: "Field 'serviceIds' must be a non-empty array." },
        { status: 400 }
      );
    }

    if (!body.customerId && !body.guestCustomer) {
      return NextResponse.json(
        { error: "Either 'customerId' or 'guestCustomer' details must be provided." },
        { status: 400 }
      );
    }

    const booking = await createBookingTransaction(body);

    return NextResponse.json(booking, { status: 201 });
  } catch (err: unknown) {
    if (err instanceof SlotUnavailableError) {
      return NextResponse.json(
        {
          code: "SLOT_UNAVAILABLE",
          error: err.message,
        },
        { status: 409 }
      );
    }

    const message = err instanceof Error ? err.message : "Failed to create booking.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
