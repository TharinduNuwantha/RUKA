import manifestData from "@/scripts/image-manifest.json";

export interface ManifestImageEntry {
  id: string;
  section: "hero" | "gallery" | "services" | "textures" | "about";
  categoryCode?: string;
  publicId: string;
  secureUrl: string;
  width: number;
  height: number;
  aspectRatio: string;
}

const manifest = manifestData as {
  generatedAt: string | null;
  images: Record<string, ManifestImageEntry>;
};

export interface CloudinaryTransformOptions {
  width?: number;
  height?: number;
  crop?: "fill" | "fit" | "scale" | "thumb";
  gravity?: "auto" | "face" | "faces" | "center";
  quality?: "auto" | "auto:best" | "auto:good" | number;
  blur?: number;
}

/**
 * Applies Cloudinary delivery transforms (f_auto, q_auto, responsive width, g_face)
 * to a Cloudinary URL. Returns non-Cloudinary URLs unchanged.
 */
export function buildCloudinaryUrl(
  url: string,
  options: CloudinaryTransformOptions = {}
): string {
  if (!url || !url.includes("res.cloudinary.com") || !url.includes("/upload/")) {
    return url;
  }

  const transforms: string[] = ["f_auto", `q_${options.quality ?? "auto"}`];
  if (options.width) transforms.push(`w_${options.width}`);
  if (options.height) transforms.push(`h_${options.height}`);
  if (options.crop) transforms.push(`c_${options.crop}`);
  if (options.gravity) transforms.push(`g_${options.gravity}`);
  if (options.blur) transforms.push(`e_blur:${options.blur}`);

  return url.replace("/upload/", `/upload/${transforms.join(",")}/`);
}

/**
 * Returns a tiny blurred Cloudinary data/URL placeholder for next/image blurDataURL.
 */
export function buildCloudinaryBlurUrl(url: string): string {
  return buildCloudinaryUrl(url, {
    width: 32,
    quality: 20,
    blur: 800,
  });
}

export function getManifestImage(id: string): ManifestImageEntry | null {
  return manifest.images?.[id] ?? null;
}

export function getImage(
  slotKey: string,
  options: { w?: number; h?: number; crop?: "fill" | "fit" | "scale" | "thumb"; portrait?: boolean } = {}
): { src: string; blurDataURL: string; width: number; height: number } | null {
  const entry = getManifestImage(slotKey);
  if (!entry?.secureUrl) return null;
  return {
    src: buildCloudinaryUrl(entry.secureUrl, {
      width: options.w ?? entry.width,
      height: options.h,
      crop: options.crop ?? "fill",
      gravity: options.portrait ? "face" : "auto",
    }),
    blurDataURL: buildCloudinaryBlurUrl(entry.secureUrl),
    width: options.w ?? entry.width,
    height: options.h ?? entry.height,
  };
}

export function getManifestSectionImages(
  section: ManifestImageEntry["section"]
): ManifestImageEntry[] {
  return Object.values(manifest.images ?? {}).filter((img) => img.section === section);
}

const CATEGORY_TO_IMAGE_ID: Record<string, string> = {
  haircuts: "service-haircuts",
  beard: "service-beard",
  head_massage: "service-head-massage",
  hair_wash: "service-hair-wash",
  facial_skincare: "service-facial-skincare",
  hair_coloring: "service-hair-coloring",
  treatments: "service-treatments",
  kids_haircuts: "service-kids-haircuts",
};

export function getBarberStandInImage(fullName?: string | null, nickname?: string | null): ManifestImageEntry | null {
  const key = `${nickname ?? ""} ${fullName ?? ""}`.toLowerCase();
  if (key.includes("kasun")) return manifest.images?.["barber-kasun"] ?? null;
  if (key.includes("dinuka")) return manifest.images?.["barber-dinuka"] ?? null;
  if (key.includes("nuwan")) return manifest.images?.["barber-nuwan"] ?? null;
  return manifest.images?.["barber-default"] ?? manifest.images?.["barber-kasun"] ?? null;
}

export function getCategoryImage(categoryCode?: string | null): ManifestImageEntry | null {
  if (categoryCode) {
    const normalized = categoryCode.toLowerCase().trim();
    const mappedId = CATEGORY_TO_IMAGE_ID[normalized];
    if (mappedId && manifest.images?.[mappedId]) {
      return manifest.images[mappedId];
    }
  }
  return manifest.images?.["service-haircuts"] ?? manifest.images?.["hero-interior-main"] ?? null;
}
