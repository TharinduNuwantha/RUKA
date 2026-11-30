import { requireAuthUser } from "@/server/auth/guards";
import { CmsManager } from "@/components/admin/cms-manager";
import {
  getAllCmsSectionsAdmin,
  getAllGalleryAdmin,
  getAllPromotionsAdmin,
  getAllReviewsAdmin,
} from "@/server/cms/service";

export const dynamic = "force-dynamic";

export default async function AdminCmsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  await params;
  await requireAuthUser("manager");

  const [sections, gallery, promotions, reviews] = await Promise.all([
    getAllCmsSectionsAdmin(),
    getAllGalleryAdmin(),
    getAllPromotionsAdmin(),
    getAllReviewsAdmin(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-stone-100 font-serif">
          CMS, Gallery, Promotions & Reviews
        </h1>
        <p className="text-xs text-stone-400 mt-1">
          Manage bilingual public copy, rights-verified gallery media, promotional campaigns, and review moderation.
        </p>
      </div>

      <CmsManager
        initialSections={sections}
        initialGallery={gallery}
        initialPromotions={promotions}
        initialReviews={reviews}
      />
    </div>
  );
}
