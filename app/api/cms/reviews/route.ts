import { NextResponse } from "next/server";
import { submitCustomerReview } from "@/server/cms/service";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      customerName: string;
      rating: number;
      commentEn: string;
      commentSi?: string;
      bookingReference?: string;
    };

    const review = await submitCustomerReview(body);
    return NextResponse.json({
      success: true,
      review,
      message: "Thank you. Your review has been submitted for moderation.",
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to submit review.";
    return NextResponse.json({ success: false, error: message }, { status: 400 });
  }
}
