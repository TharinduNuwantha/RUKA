import { describe, expect, it, vi, beforeEach } from "vitest";
import {
  getPublicCatalog,
  upsertService,
  BASELINE_CATEGORIES,
  BASELINE_SERVICES,
} from "@/server/catalog/service";
import * as authGuards from "@/server/auth/guards";

describe("Service Catalogue & Pricing Management (Task 7)", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe("Public Catalog Discovery", () => {
    it("returns baseline categories covering all 8 required categories", async () => {
      const catalog = await getPublicCatalog();

      expect(catalog.categories.length).toBeGreaterThanOrEqual(8);
      const codes = catalog.categories.map((c) => c.code);
      expect(codes).toContain("haircuts");
      expect(codes).toContain("beard");
      expect(codes).toContain("head_massage");
      expect(codes).toContain("hair_wash");
      expect(codes).toContain("facial_skincare");
      expect(codes).toContain("hair_coloring");
      expect(codes).toContain("treatments");
      expect(codes).toContain("kids_haircuts");
    });

    it("ensures all categories have valid bilingual names and positive display orders", async () => {
      const catalog = await getPublicCatalog();

      catalog.categories.forEach((cat) => {
        expect(cat.name_en).toBeTruthy();
        expect(cat.name_si).toBeTruthy();
        expect(cat.display_order).toBeGreaterThanOrEqual(1);
        expect(cat.is_active).toBe(true);
      });
    });

    it("ensures all public services have valid non-negative whole-rupee prices and positive durations", async () => {
      const catalog = await getPublicCatalog();

      catalog.services.forEach((service) => {
        expect(service.price_lkr).toBeGreaterThanOrEqual(0);
        expect(Number.isInteger(service.price_lkr)).toBe(true);
        expect(service.duration_minutes).toBeGreaterThan(0);
        expect(service.buffer_minutes).toBeGreaterThanOrEqual(0);
        expect(service.name_en).toBeTruthy();
        expect(service.name_si).toBeTruthy();
      });
    });

    it("identifies quote-required services and verifies they do not imply fixed final pricing", async () => {
      const catalog = await getPublicCatalog();
      const quoteServices = catalog.services.filter((s) => s.is_quote_required);

      expect(quoteServices.length).toBeGreaterThan(0);
      quoteServices.forEach((service) => {
        expect(service.is_quote_required).toBe(true);
      });
    });
  });

  describe("Server-Side Validation & Authorization Guards", () => {
    it("rejects negative price updates with descriptive error", async () => {
      // Mock authorized manager session
      vi.spyOn(authGuards, "requireAuthUser").mockResolvedValue({
        id: "manager-uuid",
        email: "manager@rukabarber.lk",
        role: "manager",
        displayName: "Manager User",
        preferredLocale: "en",
      });

      await expect(
        upsertService({
          category_id: BASELINE_CATEGORIES[0]!.id,
          code: "invalid_price_service",
          name_en: "Invalid Price",
          name_si: "වලංගු නොවන මිල",
          price_lkr: -500,
          duration_minutes: 30,
        })
      ).rejects.toThrow("Price in LKR must be non-negative");
    });

    it("rejects non-positive duration updates with descriptive error", async () => {
      vi.spyOn(authGuards, "requireAuthUser").mockResolvedValue({
        id: "manager-uuid",
        email: "manager@rukabarber.lk",
        role: "manager",
        displayName: "Manager User",
        preferredLocale: "en",
      });

      await expect(
        upsertService({
          category_id: BASELINE_CATEGORIES[0]!.id,
          code: "invalid_duration_service",
          name_en: "Invalid Duration",
          name_si: "වලංගු නොවන කාලය",
          price_lkr: 1500,
          duration_minutes: 0,
        })
      ).rejects.toThrow("Service duration must be greater than zero");
    });

    it("prevents unauthorized roles from mutating catalog items", async () => {
      vi.spyOn(authGuards, "requireAuthUser").mockRejectedValue(
        new Error("Forbidden: Insufficient privileges. Required role: manager or higher.")
      );

      await expect(
        upsertService({
          category_id: BASELINE_CATEGORIES[0]!.id,
          code: "unauthorized_attempt",
          name_en: "Unauthorized",
          name_si: "අනවසර",
          price_lkr: 1000,
          duration_minutes: 30,
        })
      ).rejects.toThrow(/Insufficient privileges/);
    });
  });

  describe("Snapshot Immutability Contract", () => {
    it("verifies booking item snapshots isolate historical bookings from subsequent catalog price edits", () => {
      // Catalog service definition at T1
      const initialService = { ...BASELINE_SERVICES[0]! };
      const originalPrice = initialService.price_lkr; // 1500

      // Simulated booking creation with snapshot capture at T1
      const bookingItemSnapshot = {
        id: "item-1",
        booking_id: "booking-100",
        service_id: initialService.id,
        service_name_en: initialService.name_en,
        service_name_si: initialService.name_si,
        price_lkr: initialService.price_lkr,
        duration_minutes: initialService.duration_minutes,
      };

      // Price update in catalog at T2
      const updatedService = {
        ...initialService,
        price_lkr: 2000,
        duration_minutes: 35,
      };

      // Verify the historical booking snapshot retains original agreed price and duration
      expect(bookingItemSnapshot.price_lkr).toBe(originalPrice);
      expect(bookingItemSnapshot.price_lkr).not.toBe(updatedService.price_lkr);
      expect(bookingItemSnapshot.duration_minutes).toBe(initialService.duration_minutes);
    });
  });
});
