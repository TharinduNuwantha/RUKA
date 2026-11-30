import { NextResponse } from "next/server";
import {
  getPublicCmsSections,
  getPublicGallery,
  getActivePublicPromotions,
  getPublicApprovedReviews,
} from "@/server/cms/service";

export async function GET() {
  try {
    const [sections, gallery, promotions, reviews] = await Promise.all([
      getPublicCmsSections(),
      getPublicGallery(),
      getActivePublicPromotions(),
      getPublicApprovedReviews(),
    ]);

    return NextResponse.json({
      success: true,
      sections,
      gallery,
      promotions,
      reviews,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to load public content.";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
