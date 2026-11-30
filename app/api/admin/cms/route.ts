import { NextResponse } from "next/server";
import { requireAuthUser } from "@/server/auth/guards";
import {
  getAllCmsSectionsAdmin,
  getAllGalleryAdmin,
  getAllPromotionsAdmin,
  getAllReviewsAdmin,
  upsertCmsSection,
  upsertGalleryItem,
  upsertPromotion,
  moderateReview,
  PrivatePhotoLeakError,
  GalleryValidationError,
  PromotionValidationError,
} from "@/server/cms/service";
import type { CmsStatus, ReviewModerationStatus } from "@/types/database";

export async function GET() {
  try {
    await requireAuthUser("manager");
    const [sections, gallery, promotions, reviews] = await Promise.all([
      getAllCmsSectionsAdmin(),
      getAllGalleryAdmin(),
      getAllPromotionsAdmin(),
      getAllReviewsAdmin(),
    ]);
    return NextResponse.json({ success: true, sections, gallery, promotions, reviews });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to load CMS data.";
    const status = message.includes("UNAUTHORIZED") || message.includes("FORBIDDEN") ? 403 : 400;
    return NextResponse.json({ success: false, error: message }, { status });
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireAuthUser("manager");
    const body = (await request.json()) as {
      resource: "section" | "gallery" | "promotion" | "review_moderate";
      payload: Record<string, unknown>;
    };

    if (body.resource === "section") {
      const p = body.payload;
      const section = await upsertCmsSection({
        section_key: String(p.section_key || ""),
        title_en: String(p.title_en || ""),
        title_si: String(p.title_si || ""),
        body_en: String(p.body_en || ""),
        body_si: String(p.body_si || ""),
        seo_title_en: p.seo_title_en ? String(p.seo_title_en) : null,
        seo_title_si: p.seo_title_si ? String(p.seo_title_si) : null,
        seo_desc_en: p.seo_desc_en ? String(p.seo_desc_en) : null,
        seo_desc_si: p.seo_desc_si ? String(p.seo_desc_si) : null,
        status: (p.status as CmsStatus) || "draft",
        actorId: user.id,
      });
      return NextResponse.json({ success: true, section });
    }

    if (body.resource === "gallery") {
      const p = body.payload;
      const item = await upsertGalleryItem({
        id: p.id ? String(p.id) : undefined,
        image_url: String(p.image_url || ""),
        caption_en: String(p.caption_en || ""),
        caption_si: String(p.caption_si || ""),
        alt_text_en: String(p.alt_text_en || ""),
        alt_text_si: String(p.alt_text_si || ""),
        display_order: typeof p.display_order === "number" ? p.display_order : undefined,
        is_published: Boolean(p.is_published),
        rights_source: String(p.rights_source || ""),
        model_consent_recorded: Boolean(p.model_consent_recorded),
      });
      return NextResponse.json({ success: true, item });
    }

    if (body.resource === "promotion") {
      const p = body.payload;
      const promo = await upsertPromotion({
        code: String(p.code || ""),
        title_en: String(p.title_en || ""),
        title_si: String(p.title_si || ""),
        description_en: String(p.description_en || ""),
        description_si: String(p.description_si || ""),
        discount_percent: Number(p.discount_percent || 0),
        eligible_service_ids: Array.isArray(p.eligible_service_ids)
          ? (p.eligible_service_ids as string[])
          : [],
        starts_at: String(p.starts_at || ""),
        ends_at: String(p.ends_at || ""),
        terms_en: String(p.terms_en || ""),
        terms_si: String(p.terms_si || ""),
        is_published: Boolean(p.is_published),
        is_active: Boolean(p.is_active),
      });
      return NextResponse.json({ success: true, promotion: promo });
    }

    if (body.resource === "review_moderate") {
      const p = body.payload;
      const review = await moderateReview({
        reviewId: String(p.reviewId || ""),
        status: p.status as ReviewModerationStatus,
        actorId: user.id,
      });
      return NextResponse.json({ success: true, review });
    }

    return NextResponse.json({ success: false, error: "Unsupported CMS resource." }, { status: 400 });
  } catch (error: unknown) {
    let status = 400;
    if (error instanceof PrivatePhotoLeakError) status = 403;
    if (error instanceof GalleryValidationError || error instanceof PromotionValidationError) {
      status = 422;
    }
    const message = error instanceof Error ? error.message : "CMS operation failed.";
    return NextResponse.json({ success: false, error: message }, { status });
  }
}
