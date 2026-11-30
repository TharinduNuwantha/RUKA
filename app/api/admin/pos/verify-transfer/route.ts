import { NextResponse } from "next/server";
import { requireAuthUser } from "@/server/auth/guards";
import { verifyTransferPayment } from "@/server/payments/pos";

export async function POST(request: Request) {
  try {
    const user = await requireAuthUser("manager");
    const body = (await request.json()) as {
      entryId: string;
      status: "verified" | "rejected";
      note?: string;
    };

    if (!body.entryId) {
      return NextResponse.json(
        { success: false, error: "entryId is required." },
        { status: 400 }
      );
    }

    const updatedEntry = await verifyTransferPayment({
      entryId: body.entryId,
      verifiedBy: user.id,
      status: body.status || "verified",
      note: body.note,
    });

    return NextResponse.json({
      success: true,
      entry: updatedEntry,
    });
  } catch (error: any) {
    const status =
      error.message?.includes("forbidden") || error.message?.includes("unauthorized")
        ? 403
        : 400;
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to verify transfer payment.",
      },
      { status }
    );
  }
}
