import { describe, it, expect, beforeEach, vi } from "vitest";
import {
  getCreditBalance,
  calculateMemberBookingTotals,
  reserveCreditsForBooking,
  redeemCreditsOnCompletion,
  releaseCreditsOnCancellation,
  adjustMemberCredits,
  InsufficientCreditsError,
} from "@/server/membership/ledger";
import {
  initiateMembershipPurchase,
  activateMembership,
  resetMemoryMembershipDataForTesting,
  memoryLedger,
} from "@/server/membership/purchase";
import {
  togglePlanPublished,
  resetMemoryPlansForTesting,
  setPlanEntitlements,
} from "@/server/membership/plans";
import { resetMemoryIntentsForTesting } from "@/server/payments/intents";
import * as authGuards from "@/server/auth/guards";
import type { Service } from "@/types/database";

describe("Membership Credit Ledger and Booking Redemption (Task 19)", () => {
  const TEST_PLAN_ID = "p1000000-0000-0000-0000-000000000001";
  const HAIRCUT_SERVICE_ID = "s1000000-0000-0000-0000-000000000001";
  const MASSAGE_SERVICE_ID = "s1000000-0000-0000-0000-000000000003";

  const mockHaircut: Service = {
    id: HAIRCUT_SERVICE_ID,
    category_id: "c1",
    code: "HAIR-01",
    name_en: "Signature Haircut",
    name_si: "කොණ්ඩ කැපීම",
    description_en: null,
    description_si: null,
    price_lkr: 1500,
    duration_minutes: 30,
    buffer_minutes: 5,
    is_quote_required: false,
    is_active: true,
    display_order: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  const mockMassage: Service = {
    id: MASSAGE_SERVICE_ID,
    category_id: "c2",
    code: "MASS-01",
    name_en: "Head Massage",
    name_si: "හිස සම්බාහනය",
    description_en: null,
    description_si: null,
    price_lkr: 2000,
    duration_minutes: 30,
    buffer_minutes: 5,
    is_quote_required: false,
    is_active: true,
    display_order: 2,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  let activeMembershipId = "";
  let activeCycleId = "";
  let membershipNumber = "";

  beforeEach(async () => {
    vi.restoreAllMocks();
    resetMemoryMembershipDataForTesting();
    resetMemoryPlansForTesting();
    resetMemoryIntentsForTesting();

    vi.spyOn(authGuards, "requireAuthUser").mockResolvedValue({
      id: "manager-id",
      email: "manager@rukabarber.lk",
      role: "manager",
      displayName: "Manager Dinuka",
      preferredLocale: "en",
    });

    await togglePlanPublished(TEST_PLAN_ID, true);

    // Entitlements: 2 Haircuts included, 15% discount on add-ons
    await setPlanEntitlements(TEST_PLAN_ID, [
      {
        service_id: HAIRCUT_SERVICE_ID,
        credit_quantity: 2,
        discount_percentage: 0,
        title_en: "2 Signature Haircuts",
        title_si: "කොණ්ඩ කැපීම් 2ක්",
      },
      {
        service_id: null,
        credit_quantity: 0,
        discount_percentage: 15,
        title_en: "15% off add-ons",
        title_si: "අමතර සේවා 15% වට්ටමක්",
      },
    ]);

    const purchase = await initiateMembershipPurchase({
      planId: TEST_PLAN_ID,
      customerName: "Kamal Perera",
      customerPhone: "077 123 4567",
      paymentMethod: "online",
    });

    const activation = await activateMembership({
      membershipId: purchase.membership.id,
      paymentMethod: "payhere",
      actorType: "system",
    });

    activeMembershipId = activation.membership.id;
    activeCycleId = activation.cycle.id;
    membershipNumber = activation.membership.membership_number;
  });

  describe("1. Append-Only Credit Balance Calculation", () => {
    it("accurately calculates available balance using append-only ledger entries", async () => {
      // Initially, 2 Haircuts granted
      const initialBalance = await getCreditBalance({
        membershipId: activeMembershipId,
        cycleId: activeCycleId,
        serviceId: HAIRCUT_SERVICE_ID,
      });

      expect(initialBalance.totalGranted).toBe(2);
      expect(initialBalance.currentlyReserved).toBe(0);
      expect(initialBalance.totalRedeemed).toBe(0);
      expect(initialBalance.available).toBe(2);
    });
  });

  describe("2. Credit Reservation & Concurrency Guard", () => {
    it("reserves credits for a booking without immediately finalizing redemption", async () => {
      const bookingId = "bk_test_001";
      const reservations = await reserveCreditsForBooking({
        membershipId: activeMembershipId,
        bookingId,
        serviceIds: [HAIRCUT_SERVICE_ID],
      });

      expect(reservations.length).toBe(1);
      expect(reservations[0]!.entry_type).toBe("reserve");
      expect(reservations[0]!.quantity).toBe(1);

      // Available balance is now 1 (1 reserved)
      const balance = await getCreditBalance({
        membershipId: activeMembershipId,
        cycleId: activeCycleId,
        serviceId: HAIRCUT_SERVICE_ID,
      });

      expect(balance.totalGranted).toBe(2);
      expect(balance.currentlyReserved).toBe(1);
      expect(balance.available).toBe(1);
    });

    it("prevents reserving more credits than available (double-spend guard)", async () => {
      // First booking reserves 1
      await reserveCreditsForBooking({
        membershipId: activeMembershipId,
        bookingId: "bk_1",
        serviceIds: [HAIRCUT_SERVICE_ID],
      });

      // Second booking reserves 1
      await reserveCreditsForBooking({
        membershipId: activeMembershipId,
        bookingId: "bk_2",
        serviceIds: [HAIRCUT_SERVICE_ID],
      });

      // Third booking attempts to reserve when available = 0 -> throws InsufficientCreditsError
      await expect(
        reserveCreditsForBooking({
          membershipId: activeMembershipId,
          bookingId: "bk_3",
          serviceIds: [HAIRCUT_SERVICE_ID],
        })
      ).rejects.toThrow(InsufficientCreditsError);
    });

    it("handles duplicate reservation attempts idempotently without duplicate debit", async () => {
      const bookingId = "bk_idempotent_test";

      const firstRes = await reserveCreditsForBooking({
        membershipId: activeMembershipId,
        bookingId,
        serviceIds: [HAIRCUT_SERVICE_ID],
      });

      const secondRes = await reserveCreditsForBooking({
        membershipId: activeMembershipId,
        bookingId,
        serviceIds: [HAIRCUT_SERVICE_ID],
      });

      expect(firstRes[0]!.id).toBe(secondRes[0]!.id);

      // Ledger has exactly 1 reserve entry (not 2)
      const reserveEntries = memoryLedger.filter(
        (l) => l.booking_id === bookingId && l.entry_type === "reserve"
      );
      expect(reserveEntries.length).toBe(1);
    });
  });

  describe("3. Service Completion & Final Redemption", () => {
    it("redeems reserved credits exactly once upon service completion", async () => {
      const bookingId = "bk_complete_test";
      await reserveCreditsForBooking({
        membershipId: activeMembershipId,
        bookingId,
        serviceIds: [HAIRCUT_SERVICE_ID],
      });

      const redeems = await redeemCreditsOnCompletion({ bookingId });
      expect(redeems.length).toBe(1);
      expect(redeems[0]!.entry_type).toBe("redeem");

      // Balance now shows 1 redeemed, 0 currently reserved, 1 available
      const balance = await getCreditBalance({
        membershipId: activeMembershipId,
        cycleId: activeCycleId,
        serviceId: HAIRCUT_SERVICE_ID,
      });

      expect(balance.totalRedeemed).toBe(1);
      expect(balance.currentlyReserved).toBe(0);
      expect(balance.available).toBe(1);

      // Repeated redemption call is idempotent
      const duplicateRedeems = await redeemCreditsOnCompletion({ bookingId });
      expect(duplicateRedeems.length).toBe(1);
      expect(duplicateRedeems[0]!.id).toBe(redeems[0]!.id);
    });
  });

  describe("4. Cancellation Policy & Credit Release", () => {
    it("releases reserved credits back to available balance on eligible cancellation", async () => {
      const bookingId = "bk_cancel_eligible";
      await reserveCreditsForBooking({
        membershipId: activeMembershipId,
        bookingId,
        serviceIds: [HAIRCUT_SERVICE_ID],
      });

      // Eligible cancellation
      const releases = await releaseCreditsOnCancellation({
        bookingId,
        isEligibleForRefund: true,
        reason: "Customer cancelled > 2 hours in advance",
      });

      expect(releases.length).toBe(1);
      expect(releases[0]!.entry_type).toBe("release");

      // Available balance is restored to 2
      const balance = await getCreditBalance({
        membershipId: activeMembershipId,
        cycleId: activeCycleId,
        serviceId: HAIRCUT_SERVICE_ID,
      });

      expect(balance.totalReleased).toBe(1);
      expect(balance.currentlyReserved).toBe(0);
      expect(balance.available).toBe(2);
    });

    it("forfeits reserved credits on ineligible cancellation without restoring balance", async () => {
      const bookingId = "bk_cancel_late";
      await reserveCreditsForBooking({
        membershipId: activeMembershipId,
        bookingId,
        serviceIds: [HAIRCUT_SERVICE_ID],
      });

      // Late cancellation (not eligible)
      const forfeits = await releaseCreditsOnCancellation({
        bookingId,
        isEligibleForRefund: false,
        reason: "Late cancellation under 2 hours",
      });

      expect(forfeits.length).toBe(1);
      expect(forfeits[0]!.entry_type).toBe("expire");

      // Available balance remains 1 (credit is forfeited/expired, not restored)
      const balance = await getCreditBalance({
        membershipId: activeMembershipId,
        cycleId: activeCycleId,
        serviceId: HAIRCUT_SERVICE_ID,
      });

      expect(balance.totalExpired).toBe(1);
      expect(balance.available).toBe(1);
    });
  });

  describe("5. Member Mixed-Basket Booking Calculation", () => {
    it("calculates covered services at 0 LKR and applies non-stacking discounts to add-ons", async () => {
      const calc = await calculateMemberBookingTotals({
        membershipNumber,
        services: [mockHaircut, mockMassage],
      });

      // Haircut covered by included credit
      expect(calc.coveredItems.length).toBe(1);
      expect(calc.coveredItems[0]!.serviceId).toBe(HAIRCUT_SERVICE_ID);
      expect(calc.coveredItems[0]!.finalPriceLkr).toBe(0);

      // Head Massage discounted by 15% (2000 - 15% = 1700 LKR)
      expect(calc.paidItems.length).toBe(1);
      expect(calc.paidItems[0]!.serviceId).toBe(MASSAGE_SERVICE_ID);
      expect(calc.paidItems[0]!.discountPercent).toBe(15);
      expect(calc.paidItems[0]!.finalPriceLkr).toBe(1700);

      // Total payable amount
      expect(calc.totalPriceLkr).toBe(1700);
      expect(calc.totalCreditsToReserve).toBe(1);
    });

    it("handles multiple identical services in one basket, charging discounted price when quota is exhausted", async () => {
      // 3 Haircuts requested, but only 2 credits available in membership
      const calc = await calculateMemberBookingTotals({
        membershipNumber,
        services: [mockHaircut, mockHaircut, mockHaircut],
      });

      expect(calc.coveredItems.length).toBe(2);
      expect(calc.paidItems.length).toBe(1); // 3rd haircut is paid (with add-on discount)
      expect(calc.totalCreditsToReserve).toBe(2);
    });
  });

  describe("6. Staff Credit Adjustments & Safety", () => {
    it("allows staff manual adjustment with recorded actor and mandatory reason note", async () => {
      const adjustment = await adjustMemberCredits({
        membershipId: activeMembershipId,
        cycleId: activeCycleId,
        serviceId: HAIRCUT_SERVICE_ID,
        quantityChange: 1, // Add 1 goodwill haircut
        notes: "Goodwill courtesy credit for salon anniversary",
        actorId: "staff_dinuka",
      });

      expect(adjustment.entry_type).toBe("adjustment");
      expect(adjustment.quantity).toBe(1);

      const balance = await getCreditBalance({
        membershipId: activeMembershipId,
        cycleId: activeCycleId,
        serviceId: HAIRCUT_SERVICE_ID,
      });

      // 2 granted + 1 adjusted = 3 available
      expect(balance.available).toBe(3);
    });

    it("rejects adjustments without a valid explanatory note", async () => {
      await expect(
        adjustMemberCredits({
          membershipId: activeMembershipId,
          cycleId: activeCycleId,
          quantityChange: 1,
          notes: "", // Empty note
          actorId: "staff_01",
        })
      ).rejects.toThrow(/explanatory note/);
    });

    it("prohibits negative adjustments that would reduce balance below zero", async () => {
      await expect(
        adjustMemberCredits({
          membershipId: activeMembershipId,
          cycleId: activeCycleId,
          serviceId: HAIRCUT_SERVICE_ID,
          quantityChange: -10, // Trying to deduct 10 when only 2 available
          notes: "Audit correction",
          actorId: "staff_01",
        })
      ).rejects.toThrow(/Available balance is only 2/);
    });
  });
});
