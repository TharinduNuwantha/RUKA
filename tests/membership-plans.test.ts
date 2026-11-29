import { describe, expect, it, vi, beforeEach } from "vitest";
import {
  getPublicMembershipPlans,
  getAdminMembershipPlans,
  getMembershipPlanById,
  upsertMembershipPlan,
  setPlanEntitlements,
  togglePlanPublished,
  calculateEntitlementDiscount,
  createPlanSnapshot,
  resetMemoryPlansForTesting,
  BASELINE_MEMBERSHIP_PLANS,
  BASELINE_ENTITLEMENTS,
} from "@/server/membership/plans";
import * as authGuards from "@/server/auth/guards";

describe("Membership Plans & Entitlements Administration (Task 15)", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    resetMemoryPlansForTesting();
    // Default mock auth to manager
    vi.spyOn(authGuards, "requireAuthUser").mockResolvedValue({
      id: "test-user-id",
      email: "manager@rukabarber.lk",
      role: "manager",
      displayName: "Manager Dinuka",
      preferredLocale: "en",
    });
  });

  describe("Public Plan Discovery & Draft Isolation", () => {
    it("excludes all draft/unapproved packages from public discovery", async () => {
      // By default all 3 seed packages are draft (is_published = false)
      const publicPlans = await getPublicMembershipPlans();
      expect(publicPlans.length).toBe(0);
    });

    it("makes a plan visible to the public only after explicit publication", async () => {
      // Admin publishes the Essential plan
      await togglePlanPublished("p1000000-0000-0000-0000-000000000001", true);

      const publicPlans = await getPublicMembershipPlans();
      expect(publicPlans.length).toBe(1);
      const plan = publicPlans[0]!;
      expect(plan.code).toBe("essential");
      expect(plan.price_lkr).toBe(1690);
      expect(plan.currency).toBe("LKR");
      expect(plan.cycle_days).toBe(30);
      expect(plan.entitlements.length).toBe(2);
    });

    it("immediately hides plan from public when unpublished", async () => {
      await togglePlanPublished("p1000000-0000-0000-0000-000000000001", true);
      let publicPlans = await getPublicMembershipPlans();
      expect(publicPlans.length).toBe(1);

      await togglePlanPublished("p1000000-0000-0000-0000-000000000001", false);
      publicPlans = await getPublicMembershipPlans();
      expect(publicPlans.length).toBe(0);
    });
  });

  describe("Admin Plan Oversight & Access Controls", () => {
    it("allows managers to view all plans including draft packages", async () => {
      const adminPlans = await getAdminMembershipPlans();
      expect(adminPlans.length).toBe(3);

      const codes = adminPlans.map((p) => p.code);
      expect(codes).toContain("essential");
      expect(codes).toContain("regular");
      expect(codes).toContain("signature");

      // Verify single plan lookup by ID
      const singlePlan = await getMembershipPlanById("p1000000-0000-0000-0000-000000000001");
      expect(singlePlan).not.toBeNull();
      expect(singlePlan?.code).toBe("essential");

      // Verify all are draft initially
      adminPlans.forEach((plan) => {
        expect(plan.is_published).toBe(false);
        expect(plan.is_active).toBe(true);
        expect(plan.currency).toBe("LKR");
        expect(plan.cycle_days).toBe(30);
      });
    });

    it("enforces role guard against unauthorized users", async () => {
      vi.spyOn(authGuards, "requireAuthUser").mockRejectedValue(
        new Error("Forbidden: requires manager role")
      );

      await expect(getAdminMembershipPlans()).rejects.toThrow("Forbidden");
    });
  });

  describe("Plan Validation & Business Rules", () => {
    it("creates a new plan with valid bilingual names and whole-rupee price", async () => {
      const newPlan = await upsertMembershipPlan({
        code: "vip_unlimited_test",
        name_en: "VIP Grooming Club",
        name_si: "වීඅයිපී සාමාජිකත්වය",
        description_en: "Premium monthly grooming",
        description_si: "විශේෂිත මාසික සත්කාරය",
        price_lkr: 5500,
        cycle_days: 30,
        is_published: false,
      });

      expect(newPlan.id).toBeTruthy();
      expect(newPlan.price_lkr).toBe(5500);
      expect(newPlan.code).toBe("vip_unlimited_test");
    });

    it("rejects negative plan price", async () => {
      await expect(
        upsertMembershipPlan({
          code: "invalid_price",
          name_en: "Invalid Plan",
          name_si: "අවලංගු සැලසුම",
          price_lkr: -500,
        })
      ).rejects.toThrow("Plan price must be a non-negative whole rupee integer.");
    });

    it("rejects fractional currency amounts", async () => {
      await expect(
        upsertMembershipPlan({
          code: "fractional_price",
          name_en: "Invalid Plan",
          name_si: "අවලංගු සැලසුම",
          price_lkr: 1999.99,
        })
      ).rejects.toThrow("Plan price must be a non-negative whole rupee integer.");
    });

    it("rejects missing bilingual names", async () => {
      await expect(
        upsertMembershipPlan({
          code: "no_sinhala",
          name_en: "English Only",
          name_si: "   ",
          price_lkr: 2000,
        })
      ).rejects.toThrow("Bilingual plan names");
    });

    it("rejects non-positive cycle days", async () => {
      await expect(
        upsertMembershipPlan({
          code: "zero_cycle",
          name_en: "Zero Days",
          name_si: "ශුන්‍ය දින",
          price_lkr: 2000,
          cycle_days: 0,
        })
      ).rejects.toThrow("Cycle days must be a positive integer.");
    });
  });

  describe("Entitlement Validation & Privilege Rules", () => {
    it("prohibits unlimited entitlements (credit_quantity < 0)", async () => {
      await expect(
        setPlanEntitlements("p1000000-0000-0000-0000-000000000001", [
          {
            title_en: "Unlimited Haircuts",
            title_si: "අසීමිත කොණ්ඩ කැපීම්",
            credit_quantity: -1, // Unlimited attempt
          },
        ])
      ).rejects.toThrow("Entitlement credit quantity must be a non-negative integer. Unlimited credits are prohibited.");
    });

    it("rejects discount percentages greater than 100", async () => {
      await expect(
        setPlanEntitlements("p1000000-0000-0000-0000-000000000001", [
          {
            title_en: "Excessive Discount",
            title_si: "අධික වට්ටම",
            credit_quantity: 0,
            discount_percentage: 120,
          },
        ])
      ).rejects.toThrow("Discount percentage must be an integer between 0 and 100.");
    });

    it("updates entitlements and correctly stores privilege flags", async () => {
      const entitlements = await setPlanEntitlements(
        "p1000000-0000-0000-0000-000000000003",
        [
          {
            title_en: "2 Precision Haircuts",
            title_si: "නිරවද්‍ය කොණ්ඩ කැපීම් 2ක්",
            credit_quantity: 2,
            preferred_barber_access: true,
            early_booking_access: true,
          },
          {
            title_en: "15% Add-on Discount",
            title_si: "අමතර සේවාවන් සඳහා 15%ක වට්ටමක්",
            credit_quantity: 0,
            discount_percentage: 15,
            is_discount_eligible: true,
          },
        ]
      );

      expect(entitlements.length).toBe(2);
      const first = entitlements[0]!;
      const second = entitlements[1]!;
      expect(first.preferred_barber_access).toBe(true);
      expect(second.discount_percentage).toBe(15);
      expect(second.is_discount_eligible).toBe(true);
    });
  });

  describe("Server-Side Discount Calculation (Non-Stacking)", () => {
    const mockEntitlements = [
      {
        id: "e1",
        plan_id: "p1",
        service_id: null,
        category_id: null,
        title_en: "Rule A: 5% off",
        title_si: "නීතිය A",
        credit_quantity: 0,
        discount_percentage: 5,
        is_discount_eligible: true,
        preferred_barber_access: false,
        early_booking_access: false,
        created_at: new Date().toISOString(),
      },
      {
        id: "e2",
        plan_id: "p1",
        service_id: null,
        category_id: null,
        title_en: "Rule B: 10% off",
        title_si: "නීතිය B",
        credit_quantity: 0,
        discount_percentage: 10,
        is_discount_eligible: true,
        preferred_barber_access: false,
        early_booking_access: false,
        created_at: new Date().toISOString(),
      },
    ];

    it("calculates discount for eligible add-on using highest rate (non-stacking)", () => {
      // 1500 LKR service with 5% and 10% rules should apply 10% (150 LKR), NOT 15% (225 LKR)
      const result = calculateEntitlementDiscount(mockEntitlements, 1500, true);

      expect(result.discountPercentage).toBe(10);
      expect(result.discountLkr).toBe(150);
      expect(result.finalPriceLkr).toBe(1350);
    });

    it("does not apply discount if service is not an add-on", () => {
      const result = calculateEntitlementDiscount(mockEntitlements, 1500, false);

      expect(result.discountPercentage).toBe(0);
      expect(result.discountLkr).toBe(0);
      expect(result.finalPriceLkr).toBe(1500);
    });

    it("handles zero or empty entitlements safely", () => {
      const result = calculateEntitlementDiscount([], 1500, true);

      expect(result.discountPercentage).toBe(0);
      expect(result.discountLkr).toBe(0);
      expect(result.finalPriceLkr).toBe(1500);
    });
  });

  describe("Plan Snapshot Immutability", () => {
    it("creates an immutable snapshot preserving original purchased terms and benefits", () => {
      const plan = { ...BASELINE_MEMBERSHIP_PLANS[0]! };
      const entitlements = BASELINE_ENTITLEMENTS.filter((e) => e.plan_id === plan.id);

      const snapshot = createPlanSnapshot(plan, entitlements);

      expect(snapshot.plan_id).toBe(plan.id);
      expect(snapshot.price_lkr).toBe(1690);
      expect(snapshot.cycle_days).toBe(30);
      expect(snapshot.entitlements.length).toBe(2);

      // Verify that mutating original plan does not affect snapshot
      plan.price_lkr = 2500;
      expect(snapshot.price_lkr).toBe(1690);
    });
  });
});
