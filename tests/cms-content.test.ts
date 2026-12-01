import { describe, it, expect, beforeEach } from "vitest";
import {
  getPublicCmsSections,
  upsertCmsSection,
  getPublicGallery,
  upsertGalleryItem,
  getActivePublicPromotions,
  upsertPromotion,
  validatePromotionDiscount,
  getPublicApprovedReviews,
  submitCustomerReview,
  moderateReview,
  resetMemoryCmsForTesting,
  PrivatePhotoLeakError,
  GalleryValidationError,
} from "@/server/cms/service";

describe("CMS, Gallery, Promotions and Reviews (Task 23)", () => {
  beforeEach(() => {
    resetMemoryCmsForTesting();
  });

  it("1. Separates draft and published localized CMS sections", async () => {
    await upsertCmsSection({
      section_key: "about_story",
      title_en: "Our Heritage",
      title_si: "අපගේ උරුමය",
      body_en: "Draft story",
      body_si: "කෙටුම්පත් කතාව",
      status: "draft",
      actorId: "mgr_1",
    });

    const pub1 = await getPublicCmsSections();
    expect(pub1.some((s) => s.section_key === "about_story")).toBe(false);

    await upsertCmsSection({
      section_key: "about_story",
      title_en: "Our Heritage",
      title_si: "අපගේ උරුමය",
      body_en: "Published story",
      body_si: "ප්‍රකාශිත කතාව",
      status: "published",
      actorId: "mgr_1",
    });

    const pub2 = await getPublicCmsSections();
    expect(pub2.some((s) => s.section_key === "about_story")).toBe(true);
  });

  it("2. Blocks private customer photo leaks and enforces bilingual alt text & rights consent", async () => {
    await expect(
      upsertGalleryItem({
        image_url: "https://storage.supabase.co/private-style-photos/cust_1/pho_1.jpg",
        caption_en: "Leaked",
        caption_si: "Leaked",
        alt_text_en: "Alt",
        alt_text_si: "Alt",
        is_published: true,
        rights_source: "commissioned",
        model_consent_recorded: true,
      })
    ).rejects.toThrow(PrivatePhotoLeakError);

    // Missing alt text -> GalleryValidationError
    await expect(
      upsertGalleryItem({
        image_url: "/images/gallery/cut-1.jpg",
        caption_en: "Colombo Taper",
        caption_si: "කොළඹ ටේපර්",
        alt_text_en: "",
        alt_text_si: "කොණ්ඩා කැපීම",
        is_published: true,
        rights_source: "commissioned_ruka_shoot",
        model_consent_recorded: true,
      })
    ).rejects.toThrow(GalleryValidationError);

    // Missing consent when publishing -> GalleryValidationError
    await expect(
      upsertGalleryItem({
        image_url: "/images/gallery/cut-1.jpg",
        caption_en: "Colombo Taper",
        caption_si: "කොළඹ ටේපර්",
        alt_text_en: "Sri Lankan gentleman with executive taper haircut",
        alt_text_si: "ශ්‍රී ලාංකික මහත්මයෙකුගේ කොණ්ඩා මෝස්තරය",
        is_published: true,
        rights_source: "commissioned_ruka_shoot",
        model_consent_recorded: false,
      })
    ).rejects.toThrow(GalleryValidationError);

    const saved = await upsertGalleryItem({
      image_url: "/images/gallery/cut-1.jpg",
      caption_en: "Colombo Taper",
      caption_si: "කොළඹ ටේපර්",
      alt_text_en: "Sri Lankan gentleman with executive taper haircut",
      alt_text_si: "ශ්‍රී ලාංකික මහත්මයෙකුගේ කොණ්ඩා මෝස්තරය",
      is_published: true,
      rights_source: "commissioned_ruka_shoot",
      model_consent_recorded: true,
    });
    expect(saved.is_published).toBe(true);
    const pubGal = await getPublicGallery();
    expect(pubGal.length).toBe(1);
  });

  it("3. Validates promotion active dates and service eligibility server-side", async () => {
    const SERVICE_A = "11000000-0000-4000-8000-000000000001";
    const SERVICE_B = "11000000-0000-4000-8000-000000000002";

    await upsertPromotion({
      code: "AVURUDU15",
      title_en: "New Year Grooming",
      title_si: "අවුරුදු සත්කාර",
      description_en: "15% off Haircuts",
      description_si: "කොණ්ඩා කැපීම සඳහා 15% වට්ටමක්",
      discount_percent: 15,
      eligible_service_ids: [SERVICE_A],
      starts_at: "2026-12-01T00:00:00.000Z",
      ends_at: "2026-12-10T23:59:59.000Z",
      terms_en: "Valid on Haircuts only",
      terms_si: "කොණ්ඩා කැපීම සඳහා පමණි",
      is_published: true,
      is_active: true,
    });

    // Outside window (before start) -> not returned & invalid
    const beforeStart = new Date("2026-11-30T12:00:00.000Z");
    expect((await getActivePublicPromotions(beforeStart)).length).toBe(0);
    const resEarly = await validatePromotionDiscount({
      code: "AVURUDU15",
      serviceId: SERVICE_A,
      priceLkr: 2000,
      now: beforeStart,
    });
    expect(resEarly.valid).toBe(false);

    // Inside window, ineligible service -> invalid
    const duringPromo = new Date("2026-12-05T10:00:00.000Z");
    expect((await getActivePublicPromotions(duringPromo)).length).toBe(1);
    const resWrongService = await validatePromotionDiscount({
      code: "AVURUDU15",
      serviceId: SERVICE_B,
      priceLkr: 2000,
      now: duringPromo,
    });
    expect(resWrongService.valid).toBe(false);

    // Inside window, eligible service -> 15% off 2000 = 1700 LKR
    const resValid = await validatePromotionDiscount({
      code: "AVURUDU15",
      serviceId: SERVICE_A,
      priceLkr: 2000,
      now: duringPromo,
    });
    expect(resValid.valid).toBe(true);
    expect(resValid.discountLkr).toBe(300);
    expect(resValid.finalPriceLkr).toBe(1700);
  });

  it("4. Moderates customer reviews so only approved genuine reviews appear publicly", async () => {
    const rev = await submitCustomerReview({
      customerName: "Roshan De Silva",
      rating: 5,
      commentEn: "Calm atmosphere and sharp fade.",
      bookingReference: "RK-261201-ABCD",
    });

    expect(rev.status).toBe("pending");
    expect(rev.is_verified_visit).toBe(true);
    expect((await getPublicApprovedReviews()).length).toBe(0);

    await moderateReview({
      reviewId: rev.id,
      status: "approved",
      actorId: "mgr_1",
    });

    const publicReviews = await getPublicApprovedReviews();
    expect(publicReviews.length).toBe(1);
    expect(publicReviews[0]!.customer_name).toBe("Roshan De Silva");
  });
});
