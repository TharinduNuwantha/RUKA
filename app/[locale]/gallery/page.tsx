import { GalleryShowcase } from "@/components/public/gallery-showcase";
import {
  getPublicGallery,
  getActivePublicPromotions,
  getPublicApprovedReviews,
} from "@/server/cms/service";
import type { SupportedLocale } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function PublicGalleryPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = (await params) as { locale: SupportedLocale };
  const [gallery, promotions, reviews] = await Promise.all([
    getPublicGallery(),
    getActivePublicPromotions(),
    getPublicApprovedReviews(),
  ]);

  return (
    <GalleryShowcase
      locale={locale === "si" ? "si" : "en"}
      gallery={gallery}
      promotions={promotions}
      reviews={reviews}
    />
  );
}
