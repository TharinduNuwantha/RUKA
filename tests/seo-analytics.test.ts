import { describe, it, expect, beforeEach } from "vitest";
import {
  generateBarbershopSchema,
  generateBreadcrumbSchema,
  generateServiceSchema,
} from "@/lib/seo/schema";
import { BASELINE_SERVICES } from "@/server/catalog/service";
import sitemap from "@/app/sitemap";
import robots from "@/app/robots";
import {
  recordAnalyticsEvent,
  anonymizeClient,
  detectDeviceType,
  sanitizePath,
  clearSanitizedEvents,
  getSanitizedEvents,
} from "@/server/analytics/privacy";

describe("Task 26: SEO, Local Discovery & Privacy-Aware Analytics", () => {
  beforeEach(() => {
    clearSanitizedEvents();
  });

  describe("Schema.org Structured Data (JSON-LD)", () => {
    it("generates valid Barbershop schema with confirmed salon facts", () => {
      const schema = generateBarbershopSchema("en", BASELINE_SERVICES);

      expect(schema["@context"]).toBe("https://schema.org");
      expect(schema["@type"]).toContain("Barbershop");
      expect(schema["@type"]).toContain("HealthAndBeautyBusiness");
      expect(schema.name).toBe("RUKA BARBER");
      expect(schema.telephone).toBe("+94 11 234 5678");
      expect(schema.currenciesAccepted).toBe("LKR");
      expect(schema.address.streetAddress).toBe("No. 42, Horton Place");
      expect(schema.address.addressLocality).toBe("Colombo 07");
      expect(schema.address.addressCountry).toBe("LK");
      expect(schema.geo.latitude).toBeCloseTo(6.9147, 4);
      expect(schema.geo.longitude).toBeCloseTo(79.8731, 4);

      // Verify opening hours
      expect(schema.openingHoursSpecification).toHaveLength(1);
      const hours = schema.openingHoursSpecification![0]!;
      expect(hours.opens).toBe("09:00");
      expect(hours.closes).toBe("20:00");
      expect(hours.dayOfWeek).toContain("Tuesday");
      expect(hours.dayOfWeek).toContain("Sunday");
      expect(hours.dayOfWeek).not.toContain("Monday");

      // Verify service catalog
      expect(schema.hasOfferCatalog.itemListElement.length).toBeGreaterThan(0);
      expect(schema.hasOfferCatalog.itemListElement[0]!.priceCurrency).toBe("LKR");
    });

    it("generates Sinhala Barbershop schema with authentic localized descriptions", () => {
      const schema = generateBarbershopSchema("si", BASELINE_SERVICES);
      expect(schema.description).toContain("ශ්‍රී ලාංකේය");
      expect(schema.url).toContain("/si");
    });

    it("generates hierarchical BreadcrumbList schema", () => {
      const breadcrumbs = [
        { name: "Home", url: "https://rukabarber.lk/en" },
        { name: "Services", url: "https://rukabarber.lk/en/services" },
        { name: "Skin Fade", url: "https://rukabarber.lk/en/services/skin_fade" },
      ];
      const schema = generateBreadcrumbSchema(breadcrumbs);

      expect(schema["@type"]).toBe("BreadcrumbList");
      expect(schema.itemListElement).toHaveLength(3);
      expect(schema.itemListElement[0]!.position).toBe(1);
      expect(schema.itemListElement[0]!.name).toBe("Home");
      expect(schema.itemListElement[2]!.name).toBe("Skin Fade");
    });

    it("generates individual Service schema with LKR pricing and provider details", () => {
      const service = BASELINE_SERVICES[0]!;
      const schema = generateServiceSchema(service, "en");

      expect(schema["@type"]).toBe("Service");
      expect(schema.name).toBe(service.name_en);
      expect(schema.offers.price).toBe(service.price_lkr);
      expect(schema.offers.priceCurrency).toBe("LKR");
      expect(schema.provider.name).toBe("RUKA BARBER");
    });
  });

  describe("Dynamic Sitemap & Robots Policy", () => {
    it("generates sitemap with public localized routes and excludes private endpoints", () => {
      const entries = sitemap();
      expect(entries.length).toBeGreaterThan(15);

      const urls = entries.map((e) => e.url);

      // Must include English and Sinhala public routes
      expect(urls).toContain("https://rukabarber.lk/en");
      expect(urls).toContain("https://rukabarber.lk/si");
      expect(urls).toContain("https://rukabarber.lk/en/services");
      expect(urls).toContain("https://rukabarber.lk/si/services");
      expect(urls).toContain("https://rukabarber.lk/en/services/classic_haircut");
      expect(urls).toContain("https://rukabarber.lk/en/contact");

      // Must NOT include private administrative or member portals
      expect(urls.some((u) => u.includes("/admin/") || u.endsWith("/admin"))).toBe(false);
      expect(urls.some((u) => u.includes("/members/") || u.endsWith("/members"))).toBe(false);
      expect(urls.some((u) => u.includes("/payment/") || u.endsWith("/payment"))).toBe(false);
      expect(urls.some((u) => u.includes("/api/") || u.endsWith("/api"))).toBe(false);
    });

    it("generates robots.txt rules blocking private crawler paths", () => {
      const robotRules = robots();

      expect(robotRules.sitemap).toBe("https://rukabarber.lk/sitemap.xml");

      const rules = Array.isArray(robotRules.rules) ? robotRules.rules[0] : robotRules.rules;
      expect(rules?.userAgent).toBe("*");
      expect(rules?.allow).toBe("/");

      const disallows = Array.isArray(rules?.disallow)
        ? rules?.disallow
        : rules?.disallow
          ? [rules.disallow]
          : [];
      expect(disallows).toContain("/api/");
      expect(disallows).toContain("/*/admin/");
      expect(disallows).toContain("/*/members/");
      expect(disallows).toContain("/*/payment/");
    });
  });

  describe("Privacy-Aware Analytics Engine", () => {
    it("records clean pageview events without PII", async () => {
      const result = await recordAnalyticsEvent({
        eventName: "page_view",
        path: "/en/services?ref=social&utm_source=test",
        locale: "en",
        userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X)",
        ipAddress: "192.168.1.100",
      });

      expect(result.recorded).toBe(true);

      const events = getSanitizedEvents();
      expect(events).toHaveLength(1);

      const event = events[0]!;
      // Path must have query parameters stripped
      expect(event.path).toBe("/en/services");
      expect(event.deviceType).toBe("mobile");
      // Session hash must be a non-reversible hash, not the raw IP
      expect(event.anonymizedSessionHash).not.toBe("192.168.1.100");
      expect(event.anonymizedSessionHash).toHaveLength(16);
    });

    it("rejects event payloads containing customer PII (phone, email, notes, style)", async () => {
      // Test payload with customer phone number
      const phoneResult = await recordAnalyticsEvent({
        eventName: "booking_attempt",
        path: "/en/book",
        metadata: {
          customer_phone: "+94771234567",
        },
      });
      expect(phoneResult.recorded).toBe(false);
      expect(phoneResult.reason).toBe("PII_REJECTED");

      // Test payload with customer email
      const emailResult = await recordAnalyticsEvent({
        eventName: "inquiry",
        path: "/en/contact",
        metadata: {
          email: "customer@example.com",
        },
      });
      expect(emailResult.recorded).toBe(false);
      expect(emailResult.reason).toBe("PII_REJECTED");

      // Test payload with membership ID
      const memberResult = await recordAnalyticsEvent({
        eventName: "card_scan",
        path: "/en/members",
        metadata: {
          membership_id: "mem-uuid-1234",
        },
      });
      expect(memberResult.recorded).toBe(false);
      expect(memberResult.reason).toBe("PII_REJECTED");

      expect(getSanitizedEvents()).toHaveLength(0);
    });

    it("honors Do Not Track (DNT) and drops telemetry", async () => {
      const result = await recordAnalyticsEvent({
        eventName: "page_view",
        path: "/en",
        doNotTrack: true,
      });

      expect(result.recorded).toBe(false);
      expect(result.reason).toBe("DNT_HONORED");
      expect(getSanitizedEvents()).toHaveLength(0);
    });

    it("anonymizes IP addresses deterministically within a day and prevents reverse lookup", () => {
      const hash1 = anonymizeClient("203.0.113.195", "Mozilla/5.0");
      const hash2 = anonymizeClient("203.0.113.195", "Mozilla/5.0");
      const hashOther = anonymizeClient("198.51.100.22", "Mozilla/5.0");

      expect(hash1).toBe(hash2);
      expect(hash1).not.toBe(hashOther);
      expect(hash1).not.toContain("203.0.113.195");
    });

    it("correctly sanitizes paths and strips query params", () => {
      expect(sanitizePath("/en/services?token=secret123&phone=0771234567")).toBe("/en/services");
      expect(sanitizePath("/si/book#step2")).toBe("/si/book");
    });

    it("detects device category accurately", () => {
      expect(detectDeviceType("Mozilla/5.0 (iPhone; CPU iPhone OS 16_0)")).toBe("mobile");
      expect(detectDeviceType("Mozilla/5.0 (iPad; CPU OS 15_0 like Mac OS X)")).toBe("tablet");
      expect(detectDeviceType("Mozilla/5.0 (Windows NT 10.0; Win64; x64)")).toBe("desktop");
      expect(detectDeviceType("Googlebot/2.1 (+http://www.google.com/bot.html)")).toBe("bot");
    });
  });
});
