import type { MetadataRoute } from "next";
import { SALON_SEO_CONFIG } from "@/lib/seo/config";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = SALON_SEO_CONFIG.baseUrl;

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/api/",
          "/*/admin/",
          "/*/admin",
          "/*/members/",
          "/*/members",
          "/*/payment/",
          "/*/login",
          "/admin/",
          "/members/",
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}
