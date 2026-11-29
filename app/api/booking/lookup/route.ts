import { NextRequest, NextResponse } from "next/server";
import { lookupGuestBooking } from "@/server/booking/service";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { reference?: string; phone?: string };

    if (!body.reference || !body.phone) {
      return NextResponse.json(
        { error: "Both 'reference' and 'phone' are required for secure lookup." },
        { status: 400 }
      );
    }

    const booking = await lookupGuestBooking({
      reference: body.reference,
      phone: body.phone,
    });

    // Mask phone for safe display
    const rawPhone = booking.customer.phone;
    const maskedPhone =
      rawPhone.length > 6
        ? `${rawPhone.slice(0, 6)}***${rawPhone.slice(-3)}`
        : rawPhone;

    return NextResponse.json({
      ...booking,
      customer: {
        ...booking.customer,
        phone: maskedPhone,
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Lookup failed.";
    if (message.includes("not found")) {
      return NextResponse.json({ error: message }, { status: 404 });
    }
    if (message.includes("verification failed")) {
      return NextResponse.json({ error: message }, { status: 403 });
    }
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
