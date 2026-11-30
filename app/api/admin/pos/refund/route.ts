import { NextResponse } from "next/server";
import { requireAuthUser } from "@/server/auth/guards";
import { createRefundRecord } from "@/server/payments/pos";
import type { RefundMethod } from "@/types/database";

export async function POST(request: Request) {
  try {
    const user = await requireAuthUser("manager");
    const body = (await request.json()) as {
      receiptId?: string;
      bookingId?: string;
      amountLkr: number;
      reason: string;
      refundMethod: RefundMethod;
      processImmediately?: boolean;
    };

    const record = await createRefundRecord({
      ...body,
      requestedBy: user.id,
      approvedBy: user.id,
      processImmediately: body.processImmediately ?? true,
    });

    return NextResponse.json({
      success: true,
      refund: record,
    });
  } catch (error: any) {
    const status =
      error.message?.includes("forbidden") || error.message?.includes("unauthorized")
        ? 403
        : 400;
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to record refund.",
      },
      { status }
    );
  }
}
