import { describe, expect, it } from "vitest";
import fs from "fs";
import path from "path";
import { formatBusinessHoursSummary, buildSalonWhatsAppUrl } from "@/lib/business-hours";
import { BASELINE_BUSINESS_HOURS } from "@/server/staff/service";
import { SALON_SEO_CONFIG } from "@/lib/seo/config";
import sitemap from "@/app/sitemap";

describe("Task 30: Functional Audit & Public Website Consistency", () => {
  it("formats authoritative business hours consistently in English and Sinhala", () => {
    const enGroups = formatBusinessHoursSummary(BASELINE_BUSINESS_HOURS, "en");
    const siGroups = formatBusinessHoursSummary(BASELINE_BUSINESS_HOURS, "si");

    expect(enGroups).toHaveLength(2);
    expect(enGroups[0]).toEqual({
      label: "Tuesday – Sunday",
      timeText: "09:00 – 20:00",
      isClosed: false,
    });
    expect(enGroups[1]).toEqual({
      label: "Monday",
      timeText: "Closed",
      isClosed: true,
    });

    expect(siGroups).toHaveLength(2);
    expect(siGroups[0]!.isClosed).toBe(false);
    expect(siGroups[0]!.timeText).toBe("09:00 – 20:00");
    expect(siGroups[1]).toEqual({
      label: "සඳුදා",
      timeText: "වසා ඇත",
      isClosed: true,
    });
  });

  it("builds valid WhatsApp URL from SALON_SEO_CONFIG contact", () => {
    const url = buildSalonWhatsAppUrl(SALON_SEO_CONFIG.contact.whatsapp, "Hello RUKA");
    expect(url).toBe("https://wa.me/94771234567?text=Hello%20RUKA");
  });

  it("removes dev diagnostic cards, duplicate header/footer/main, and dead CTA from homepage", () => {
    const homeSource = fs.readFileSync(
      path.resolve(process.cwd(), "app/[locale]/page.tsx"),
      "utf-8"
    );

    expect(homeSource).not.toContain("LKR Currency Formatting");
    expect(homeSource).not.toContain("Colombo Timezone Formatting");
    expect(homeSource).not.toContain("<header");
    expect(homeSource).not.toContain("<footer");
    expect(homeSource).not.toContain("<main");
    expect(homeSource).not.toContain("LanguageSwitcher");
    expect(homeSource).toContain("href={`/${locale}/book`}");
    expect(homeSource).toContain("getBusinessHours");
    expect(homeSource).toContain("getPublicCatalog");
  });

  it("includes terms page route and exposes /en/terms & /si/terms in sitemap", () => {
    const termsPath = path.resolve(process.cwd(), "app/[locale]/terms/page.tsx");
    expect(fs.existsSync(termsPath)).toBe(true);

    const urls = sitemap().map((e) => e.url);
    expect(urls).toContain(`${SALON_SEO_CONFIG.baseUrl}/en/terms`);
    expect(urls).toContain(`${SALON_SEO_CONFIG.baseUrl}/si/terms`);
  });

  it("confirms functional audit and remediation tasks 30–39 exist", () => {
    expect(fs.existsSync(path.resolve(process.cwd(), "docs/functional_audit.md"))).toBe(true);
    for (let t = 30; t <= 39; t++) {
      expect(fs.existsSync(path.resolve(process.cwd(), `tasks/task${t}.md`))).toBe(true);
    }
  });
});
