import type { MetadataRoute } from "next";
import { SALON_SEO_CONFIG } from "@/lib/seo/config";
import { SUPPORTED_LOCALES } from "@/lib/constants";
import { BASELINE_SERVICES } from "@/server/catalog/service";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = SALON_SEO_CONFIG.baseUrl;
  const now = new Date();

  const publicRoutes = [
    { path: "", priority: 1.0, changeFrequency: "daily" as const },
    { path: "/services", priority: 0.9, changeFrequency: "weekly" as const },
    { path: "/barbers", priority: 0.8, changeFrequency: "weekly" as const },
    { path: "/memberships", priority: 0.8, changeFrequency: "weekly" as const },
    { path: "/gallery", priority: 0.7, changeFrequency: "weekly" as const },
    { path: "/about", priority: 0.7, changeFrequency: "monthly" as const },
    { path: "/contact", priority: 0.8, changeFrequency: "monthly" as const },
    { path: "/queue", priority: 0.6, changeFrequency: "daily" as const },
    { path: "/cancellation", priority: 0.4, changeFrequency: "monthly" as const },
    { path: "/privacy", priority: 0.4, changeFrequency: "monthly" as const },
    { path: "/terms", priority: 0.4, changeFrequency: "monthly" as const },
  ];

  const entries: MetadataRoute.Sitemap = [];

  // Generate localized pages for primary routes
  for (const route of publicRoutes) {
    for (const locale of SUPPORTED_LOCALES) {
      entries.push({
        url: `${baseUrl}/${locale}${route.path}`,
        lastModified: now,
        changeFrequency: route.changeFrequency,
        priority: route.priority,
        alternates: {
          languages: {
            en: `${baseUrl}/en${route.path}`,
            si: `${baseUrl}/si${route.path}`,
          },
        },
      });
    }
  }

  // Generate localized pages for individual active service slugs
  const activeServices = BASELINE_SERVICES.filter((s) => s.is_active);
  for (const service of activeServices) {
    for (const locale of SUPPORTED_LOCALES) {
      entries.push({
        url: `${baseUrl}/${locale}/services/${service.code}`,
        lastModified: now,
        changeFrequency: "weekly",
        priority: 0.8,
        alternates: {
          languages: {
            en: `${baseUrl}/en/services/${service.code}`,
            si: `${baseUrl}/si/services/${service.code}`,
          },
        },
      });
    }
  }

  return entries;
}
