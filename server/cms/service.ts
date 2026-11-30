import crypto from "crypto";
import type {
  CmsSection,
  CmsStatus,
  GalleryItem,
  Promotion,
  CustomerReview,
  ReviewModerationStatus,
  Json,
} from "@/types/database";

export class PrivatePhotoLeakError extends Error {
  code = "PRIVATE_PHOTO_LEAK";
  constructor(message: string) {
    super(message);
    this.name = "PrivatePhotoLeakError";
  }
}

export class GalleryValidationError extends Error {
  code = "GALLERY_VALIDATION_ERROR";
  constructor(message: string) {
    super(message);
    this.name = "GalleryValidationError";
  }
}

export class PromotionValidationError extends Error {
  code = "PROMOTION_VALIDATION_ERROR";
  constructor(message: string) {
    super(message);
    this.name = "PromotionValidationError";
  }
}

const DEFAULT_CMS_SECTIONS: CmsSection[] = [
  {
    id: "cms_hero_01",
    section_key: "home_hero",
    title_en: "Colombo's Modern Grooming Heritage",
    title_si: "කොළඹ නවීන පිරිමි කොණ්ඩා සැකසුම් උරුමය",
    body_en: "Precision barbering, hot-towel rituals, and calm hospitality in the heart of Colombo 03.",
    body_si: "කොළඹ 03 හදවතේ නිරවද්‍ය කොණ්ඩා සැකසීම, උණුසුම් තුවා සත්කාර සහ සන්සුන් ආගන්තුක සත්කාරය.",
    seo_title_en: "RUKA BARBER | Men's Grooming & Barber Salon in Colombo 03",
    seo_title_si: "RUKA BARBER | කොළඹ 03 පිරිමි කොණ්ඩා සැකසුම් මධ්‍යස්ථානය",
    seo_desc_en: "Book your haircut, beard sculpting, and scalp ritual online in Colombo.",
    seo_desc_si: "කොළඹ ඔබේ කොණ්ඩා කැපීම සහ රැවුල සැකසීම මාර්ගගතව වෙන්කරවා ගන්න.",
    status: "published",
    updated_by: null,
    updated_at: "2026-11-30T00:00:00.000Z",
  },
];

// In-memory stores
export const memoryCmsSections: CmsSection[] = [...DEFAULT_CMS_SECTIONS];
export const memoryGalleryItems: GalleryItem[] = [];
export const memoryPromotions: Promotion[] = [];
export const memoryReviews: CustomerReview[] = [];

export function resetMemoryCmsForTesting(): void {
  memoryCmsSections.length = 0;
  memoryCmsSections.push({ ...DEFAULT_CMS_SECTIONS[0]! });
  memoryGalleryItems.length = 0;
  memoryPromotions.length = 0;
  memoryReviews.length = 0;
}

// --- 1. CMS Sections ---

export async function getPublicCmsSections(): Promise<CmsSection[]> {
  return memoryCmsSections.filter((s) => s.status === "published");
}

export async function getAllCmsSectionsAdmin(): Promise<CmsSection[]> {
  return [...memoryCmsSections];
}

export async function upsertCmsSection(input: {
  section_key: string;
  title_en: string;
  title_si: string;
  body_en: string;
  body_si: string;
  seo_title_en?: string | null;
  seo_title_si?: string | null;
  seo_desc_en?: string | null;
  seo_desc_si?: string | null;
  status: CmsStatus;
  actorId: string;
}): Promise<CmsSection> {
  if (!input.section_key || !input.title_en.trim() || !input.title_si.trim()) {
    throw new Error("section_key, title_en, and title_si are required.");
  }

  const nowIso = new Date().toISOString();
  const existing = memoryCmsSections.find((s) => s.section_key === input.section_key);
  if (existing) {
    existing.title_en = input.title_en.trim();
    existing.title_si = input.title_si.trim();
    existing.body_en = input.body_en.trim();
    existing.body_si = input.body_si.trim();
    existing.seo_title_en = input.seo_title_en ?? existing.seo_title_en;
    existing.seo_title_si = input.seo_title_si ?? existing.seo_title_si;
    existing.seo_desc_en = input.seo_desc_en ?? existing.seo_desc_en;
    existing.seo_desc_si = input.seo_desc_si ?? existing.seo_desc_si;
    existing.status = input.status;
    existing.updated_by = input.actorId;
    existing.updated_at = nowIso;
    return { ...existing };
  }

  const created: CmsSection = {
    id: `cms_${crypto.randomBytes(6).toString("hex")}`,
    section_key: input.section_key.trim(),
    title_en: input.title_en.trim(),
    title_si: input.title_si.trim(),
    body_en: input.body_en.trim(),
    body_si: input.body_si.trim(),
    seo_title_en: input.seo_title_en ?? null,
    seo_title_si: input.seo_title_si ?? null,
    seo_desc_en: input.seo_desc_en ?? null,
    seo_desc_si: input.seo_desc_si ?? null,
    status: input.status,
    updated_by: input.actorId,
    updated_at: nowIso,
  };
  memoryCmsSections.push(created);
  return { ...created };
}

// --- 2. Gallery Items ---

export async function getPublicGallery(): Promise<GalleryItem[]> {
  return memoryGalleryItems
    .filter((g) => g.is_published)
    .sort((a, b) => a.display_order - b.display_order);
}

export async function getAllGalleryAdmin(): Promise<GalleryItem[]> {
  return [...memoryGalleryItems].sort((a, b) => a.display_order - b.display_order);
}

export async function upsertGalleryItem(input: {
  id?: string;
  image_url: string;
  caption_en: string;
  caption_si: string;
  alt_text_en: string;
  alt_text_si: string;
  display_order?: number;
  is_published: boolean;
  rights_source: string;
  model_consent_recorded: boolean;
}): Promise<GalleryItem> {
  if (input.image_url.includes("private-style-photos")) {
    throw new PrivatePhotoLeakError(
      "Private customer reference photos cannot be added to the public salon gallery."
    );
  }

  if (!input.alt_text_en?.trim() || !input.alt_text_si?.trim()) {
    throw new GalleryValidationError(
      "Bilingual alt text (alt_text_en and alt_text_si) is required for accessibility."
    );
  }

  if (input.is_published && (!input.rights_source?.trim() || !input.model_consent_recorded)) {
    throw new GalleryValidationError(
      "Publishing gallery imagery requires recorded rights_source and model_consent_recorded = true."
    );
  }

  const nowIso = new Date().toISOString();
  const existing = input.id ? memoryGalleryItems.find((g) => g.id === input.id) : undefined;
  if (existing) {
    existing.image_url = input.image_url.trim();
    existing.caption_en = input.caption_en.trim();
    existing.caption_si = input.caption_si.trim();
    existing.alt_text_en = input.alt_text_en.trim();
    existing.alt_text_si = input.alt_text_si.trim();
    existing.display_order = input.display_order ?? existing.display_order;
    existing.is_published = input.is_published;
    existing.rights_source = input.rights_source.trim();
    existing.model_consent_recorded = input.model_consent_recorded;
    existing.updated_at = nowIso;
    return { ...existing };
  }

  const item: GalleryItem = {
    id: `gal_${crypto.randomBytes(6).toString("hex")}`,
    image_url: input.image_url.trim(),
    caption_en: input.caption_en.trim(),
    caption_si: input.caption_si.trim(),
    alt_text_en: input.alt_text_en.trim(),
    alt_text_si: input.alt_text_si.trim(),
    display_order: input.display_order ?? memoryGalleryItems.length + 1,
    is_published: input.is_published,
    rights_source: input.rights_source.trim(),
    model_consent_recorded: input.model_consent_recorded,
    updated_at: nowIso,
  };
  memoryGalleryItems.push(item);
  return { ...item };
}

// --- 3. Promotions ---

export async function getActivePublicPromotions(now = new Date()): Promise<Promotion[]> {
  const nowMs = now.getTime();
  return memoryPromotions.filter((p) => {
    if (!p.is_published || !p.is_active) return false;
    const startMs = new Date(p.starts_at).getTime();
    const endMs = new Date(p.ends_at).getTime();
    return nowMs >= startMs && nowMs <= endMs;
  });
}

export async function getAllPromotionsAdmin(): Promise<Promotion[]> {
  return [...memoryPromotions];
}

export async function upsertPromotion(input: {
  code: string;
  title_en: string;
  title_si: string;
  description_en: string;
  description_si: string;
  discount_percent: number;
  eligible_service_ids?: string[];
  starts_at: string;
  ends_at: string;
  terms_en: string;
  terms_si: string;
  is_published: boolean;
  is_active: boolean;
}): Promise<Promotion> {
  if (input.discount_percent < 1 || input.discount_percent > 50 || !Number.isInteger(input.discount_percent)) {
    throw new PromotionValidationError("discount_percent must be an integer between 1 and 50.");
  }

  if (new Date(input.starts_at).getTime() >= new Date(input.ends_at).getTime()) {
    throw new PromotionValidationError("starts_at must be strictly before ends_at.");
  }

  const normalizedCode = input.code.trim().toUpperCase();
  const nowIso = new Date().toISOString();
  const existing = memoryPromotions.find((p) => p.code === normalizedCode);

  if (existing) {
    existing.title_en = input.title_en.trim();
    existing.title_si = input.title_si.trim();
    existing.description_en = input.description_en.trim();
    existing.description_si = input.description_si.trim();
    existing.discount_percent = input.discount_percent;
    existing.eligible_service_ids = (input.eligible_service_ids || []) as unknown as Json;
    existing.starts_at = input.starts_at;
    existing.ends_at = input.ends_at;
    existing.terms_en = input.terms_en.trim();
    existing.terms_si = input.terms_si.trim();
    existing.is_published = input.is_published;
    existing.is_active = input.is_active;
    existing.updated_at = nowIso;
    return { ...existing };
  }

  const promo: Promotion = {
    id: `prm_${crypto.randomBytes(6).toString("hex")}`,
    code: normalizedCode,
    title_en: input.title_en.trim(),
    title_si: input.title_si.trim(),
    description_en: input.description_en.trim(),
    description_si: input.description_si.trim(),
    discount_percent: input.discount_percent,
    eligible_service_ids: (input.eligible_service_ids || []) as unknown as Json,
    starts_at: input.starts_at,
    ends_at: input.ends_at,
    terms_en: input.terms_en.trim(),
    terms_si: input.terms_si.trim(),
    is_published: input.is_published,
    is_active: input.is_active,
    updated_at: nowIso,
  };
  memoryPromotions.push(promo);
  return { ...promo };
}

/**
 * Server-side discount validation for checkout.
 * Rejects unpublished, inactive, expired, or service-ineligible promotions.
 */
export async function validatePromotionDiscount(input: {
  code: string;
  serviceId: string;
  priceLkr: number;
  now?: Date;
}): Promise<{
  valid: boolean;
  discountPercent: number;
  discountLkr: number;
  finalPriceLkr: number;
  reason?: string;
}> {
  const now = input.now || new Date();
  const normalizedCode = input.code.trim().toUpperCase();
  const promo = memoryPromotions.find((p) => p.code === normalizedCode);

  if (!promo || !promo.is_published || !promo.is_active) {
    return {
      valid: false,
      discountPercent: 0,
      discountLkr: 0,
      finalPriceLkr: input.priceLkr,
      reason: "Promotion is not active or published.",
    };
  }

  const nowMs = now.getTime();
  if (nowMs < new Date(promo.starts_at).getTime() || nowMs > new Date(promo.ends_at).getTime()) {
    return {
      valid: false,
      discountPercent: 0,
      discountLkr: 0,
      finalPriceLkr: input.priceLkr,
      reason: "Promotion is outside its valid date range.",
    };
  }

  const eligibleIds = Array.isArray(promo.eligible_service_ids)
    ? (promo.eligible_service_ids as string[])
    : [];
  if (eligibleIds.length > 0 && !eligibleIds.includes(input.serviceId)) {
    return {
      valid: false,
      discountPercent: 0,
      discountLkr: 0,
      finalPriceLkr: input.priceLkr,
      reason: "Promotion is not applicable to this service.",
    };
  }

  const discountLkr = Math.round((input.priceLkr * promo.discount_percent) / 100);
  const finalPriceLkr = Math.max(0, input.priceLkr - discountLkr);

  return {
    valid: true,
    discountPercent: promo.discount_percent,
    discountLkr,
    finalPriceLkr,
  };
}

// --- 4. Reviews & Moderation ---

export async function getPublicApprovedReviews(): Promise<CustomerReview[]> {
  return memoryReviews.filter((r) => r.status === "approved");
}

export async function getAllReviewsAdmin(): Promise<CustomerReview[]> {
  return [...memoryReviews];
}

export async function submitCustomerReview(input: {
  customerName: string;
  rating: number;
  commentEn: string;
  commentSi?: string;
  bookingReference?: string;
}): Promise<CustomerReview> {
  if (!input.customerName.trim() || !input.commentEn.trim()) {
    throw new Error("Customer name and review comment are required.");
  }
  if (input.rating < 1 || input.rating > 5 || !Number.isInteger(input.rating)) {
    throw new Error("Rating must be an integer between 1 and 5.");
  }

  const review: CustomerReview = {
    id: `rev_${crypto.randomBytes(6).toString("hex")}`,
    customer_name: input.customerName.trim(),
    rating: input.rating,
    comment_en: input.commentEn.trim(),
    comment_si: input.commentSi?.trim() || null,
    booking_reference: input.bookingReference?.trim() || null,
    is_verified_visit: Boolean(input.bookingReference?.trim()),
    status: "pending", // Never auto-published
    moderated_by: null,
    moderated_at: null,
    created_at: new Date().toISOString(),
  };

  memoryReviews.push(review);
  return { ...review };
}

export async function moderateReview(input: {
  reviewId: string;
  status: ReviewModerationStatus;
  actorId: string;
}): Promise<CustomerReview> {
  const review = memoryReviews.find((r) => r.id === input.reviewId);
  if (!review) {
    throw new Error(`Review "${input.reviewId}" not found.`);
  }

  review.status = input.status;
  review.moderated_by = input.actorId;
  review.moderated_at = new Date().toISOString();
  return { ...review };
}
