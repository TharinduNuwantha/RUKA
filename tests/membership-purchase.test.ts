import { describe, it, expect, beforeEach, vi } from "vitest";
import {
  initiateMembershipPurchase,
  activateMembership,
  activateMembershipByOrderId,
  initiateMembershipRenewal,
  getMemberPortalData,
  resetMemoryMembershipDataForTesting,
  memoryMemberships,
  memoryCycles,
  memoryLedger,
  memoryCustomers,
} from "@/server/membership/purchase";
import {
  togglePlanPublished,
  resetMemoryPlansForTesting,
  setPlanEntitlements,
} from "@/server/membership/plans";
import { resetMemoryIntentsForTesting } from "@/server/payments/intents";
import * as authGuards from "@/server/auth/guards";
import type { Payment } from "@/types/database";

describe("Membership Purchase, Activation and Member Portal (Task 18)", () => {
  const TEST_PLAN_ID = "p1000000-0000-0000-0000-000000000001"; // Essential Plan (1690 LKR)

  beforeEach(async () => {
    vi.restoreAllMocks();
    resetMemoryMembershipDataForTesting();
    resetMemoryPlansForTesting();
    resetMemoryIntentsForTesting();

    // Mock auth guard for plan configuration
    vi.spyOn(authGuards, "requireAuthUser").mockResolvedValue({
      id: "manager-id",
      email: "manager@rukabarber.lk",
      role: "manager",
      displayName: "Manager Dinuka",
      preferredLocale: "en",
    });

    // Publish test plan
    await togglePlanPublished(TEST_PLAN_ID, true);

    // Set sample entitlements: 2 Haircuts, 1 Beard Trim, 15% add-on discount
    await setPlanEntitlements(TEST_PLAN_ID, [
      {
        service_id: "s1000000-0000-0000-0000-000000000001", // Signature Haircut
        credit_quantity: 2,
        discount_percentage: 0,
        title_en: "2 Signature Haircuts",
        title_si: "කොණ්ඩ කැපීම් 2ක්",
      },
      {
        service_id: "s1000000-0000-0000-0000-000000000002", // Beard Sculpting
        credit_quantity: 1,
        discount_percentage: 0,
        title_en: "1 Beard Sculpting",
        title_si: "රැවුල කැපීම 1ක්",
      },
      {
        service_id: null,
        credit_quantity: 0,
        discount_percentage: 15,
        title_en: "15% off additional grooming",
        title_si: "අමතර සේවා සඳහා 15% වට්ටමක්",
      },
    ]);
  });

  describe("1. Purchase Initiation & Identity Linkage", () => {
    it("creates pending membership and PayHere checkout payload for online payment", async () => {
      const result = await initiateMembershipPurchase({
        planId: TEST_PLAN_ID,
        customerName: "Kasun Perera",
        customerPhone: "077 123 4567",
        customerEmail: "kasun@example.com",
        paymentMethod: "online",
      });

      expect(result.isActivated).toBe(false);
      expect(result.membership.status).toBe("pending");
      expect(result.membership.membership_number).toMatch(/^RK-MEM-/);

      // Verify customer record created and phone normalized
      expect(memoryCustomers.length).toBe(1);
      expect(memoryCustomers[0]?.phone).toBe("+94771234567");

      // Verify payment intent payload generated
      expect(result.paymentIntentResult).toBeDefined();
      expect(result.paymentIntentResult?.checkoutPayload.amount).toBe("1690.00");
      expect(result.paymentIntentResult?.checkoutPayload.currency).toBe("LKR");
      expect(result.paymentIntentResult?.intent.status).toBe("pending");
    });

    it("creates pending membership with salon settlement instructions for offline payment", async () => {
      const result = await initiateMembershipPurchase({
        planId: TEST_PLAN_ID,
        customerName: "Nuwan Fernando",
        customerPhone: "071 987 6543",
        paymentMethod: "pay_at_salon",
      });

      expect(result.isActivated).toBe(false);
      expect(result.membership.status).toBe("pending");
      expect(result.instructions).toContain("visit RUKA BARBER");
      expect(result.paymentIntentResult).toBeUndefined();
    });

    it("prevents purchasing draft/unapproved plans without admin override", async () => {
      // Unpublish plan
      await togglePlanPublished(TEST_PLAN_ID, false);

      await expect(
        initiateMembershipPurchase({
          planId: TEST_PLAN_ID,
          customerName: "Guest User",
          customerPhone: "077 111 2222",
          paymentMethod: "online",
        })
      ).rejects.toThrow(/draft mode/);
    });

    it("safely links to existing customer by phone preventing duplicate records", async () => {
      // First purchase
      await initiateMembershipPurchase({
        planId: TEST_PLAN_ID,
        customerName: "Kasun Perera",
        customerPhone: "077 123 4567",
        paymentMethod: "pay_at_salon",
      });

      expect(memoryCustomers.length).toBe(1);
      const customerId = memoryCustomers[0]?.id;

      // Second purchase with same phone
      await initiateMembershipPurchase({
        planId: TEST_PLAN_ID,
        customerName: "Kasun Perera",
        customerPhone: "0771234567",
        paymentMethod: "online",
      });

      // Customer count remains 1, linked to same ID
      expect(memoryCustomers.length).toBe(1);
      expect(memoryMemberships.length).toBe(2);
      expect(memoryMemberships[1]?.customer_id).toBe(customerId);
    });
  });

  describe("2. Authoritative Membership Activation", () => {
    it("activates membership, creates 30-day cycle, and grants quota credits upon verified payment", async () => {
      const purchase = await initiateMembershipPurchase({
        planId: TEST_PLAN_ID,
        customerName: "Kasun Perera",
        customerPhone: "077 123 4567",
        paymentMethod: "online",
      });

      // Before activation: 0 cycles, 0 ledger entries, status pending
      expect(memoryCycles.length).toBe(0);
      expect(memoryLedger.length).toBe(0);
      expect(purchase.membership.status).toBe("pending");

      // Simulate authoritative payment activation
      const activation = await activateMembership({
        membershipId: purchase.membership.id,
        paymentMethod: "payhere",
        paymentId: "pay_test_001",
        actorType: "system",
      });

      expect(activation.membership.status).toBe("active");
      expect(activation.cycle.cycle_number).toBe(1);
      expect(activation.cycle.status).toBe("active");

      // Verify 30-day cycle duration
      const startTime = new Date(activation.cycle.start_at).getTime();
      const endTime = new Date(activation.cycle.end_at).getTime();
      const durationDays = Math.round((endTime - startTime) / (24 * 60 * 60 * 1000));
      expect(durationDays).toBe(30);

      // Verify ledger quotas granted (2 Haircuts + 1 Beard Trim = 3 credits)
      expect(activation.grantedCredits).toBe(3);
      expect(memoryLedger.length).toBe(2);
      expect(memoryLedger.every((l) => l.entry_type === "grant")).toBe(true);
    });

    it("activates membership automatically via order reference from PayHere webhook", async () => {
      const purchase = await initiateMembershipPurchase({
        planId: TEST_PLAN_ID,
        customerName: "Kasun Perera",
        customerPhone: "077 123 4567",
        paymentMethod: "online",
      });

      const orderId = purchase.paymentIntentResult!.intent.order_id;

      const mockPayment: Payment = {
        id: "pay_captured_001",
        payment_intent_id: purchase.paymentIntentResult!.intent.id,
        order_id: orderId,
        provider: "payhere",
        provider_payment_id: "payhere_trans_123",
        amount_lkr: 1690,
        currency: "LKR",
        payment_method: "VISA",
        status: "successful",
        settled_at: new Date().toISOString(),
        raw_response: null,
        created_at: new Date().toISOString(),
      };

      // Call webhook dispatch handler
      await activateMembershipByOrderId(orderId, mockPayment);

      const updated = memoryMemberships.find((m) => m.id === purchase.membership.id);
      expect(updated?.status).toBe("active");
      expect(memoryCycles.length).toBe(1);
    });

    it("suppresses duplicate activation attempts idempotently", async () => {
      const purchase = await initiateMembershipPurchase({
        planId: TEST_PLAN_ID,
        customerName: "Kasun Perera",
        customerPhone: "077 123 4567",
        paymentMethod: "online",
      });

      const orderId = purchase.paymentIntentResult!.intent.order_id;

      const mockPayment: Payment = {
        id: "pay_001",
        payment_intent_id: "pi_001",
        order_id: orderId,
        provider: "payhere",
        provider_payment_id: "trans_001",
        amount_lkr: 1690,
        currency: "LKR",
        payment_method: "VISA",
        status: "successful",
        settled_at: new Date().toISOString(),
        raw_response: null,
        created_at: new Date().toISOString(),
      };

      // First webhook activation
      await activateMembershipByOrderId(orderId, mockPayment);
      expect(memoryCycles.length).toBe(1);
      expect(memoryLedger.length).toBe(2);

      // Duplicate webhook callback
      await activateMembershipByOrderId(orderId, mockPayment);
      // Still exactly 1 cycle and 2 grants (zero double granting)
      expect(memoryCycles.length).toBe(1);
      expect(memoryLedger.length).toBe(2);
    });
  });

  describe("3. Manual Renewal & Non-Auto-Billing", () => {
    it("generates a new payment intent for manual renewal without charging saved card", async () => {
      const purchase = await initiateMembershipPurchase({
        planId: TEST_PLAN_ID,
        customerName: "Kasun Perera",
        customerPhone: "077 123 4567",
        paymentMethod: "online",
      });

      // Activate first cycle
      await activateMembership({
        membershipId: purchase.membership.id,
        paymentMethod: "payhere",
        actorType: "system",
      });

      // Initiate manual renewal
      const renewal = await initiateMembershipRenewal(purchase.membership.id);
      expect(renewal.isActivated).toBe(false);
      expect(renewal.paymentIntentResult).toBeDefined();
      expect(renewal.paymentIntentResult?.checkoutPayload.amount).toBe("1690.00");

      // Verify second cycle is NOT created until payment is settled
      expect(memoryCycles.length).toBe(1);
    });
  });

  describe("4. Member Portal Data & Benefits Balance", () => {
    it("returns member portal data with accurate remaining quotas and validity", async () => {
      const purchase = await initiateMembershipPurchase({
        planId: TEST_PLAN_ID,
        customerName: "Kasun Perera",
        customerPhone: "077 123 4567",
        paymentMethod: "online",
      });

      await activateMembership({
        membershipId: purchase.membership.id,
        paymentMethod: "payhere",
        actorType: "system",
      });

      const portalData = await getMemberPortalData({
        phone: "077 123 4567",
      });

      expect(portalData).toBeDefined();
      expect(portalData?.customer.full_name).toBe("Kasun Perera");
      expect(portalData?.membership?.membership_number).toBe(purchase.membership.membership_number);
      expect(portalData?.currentCycle?.status).toBe("active");

      // Check entitlement balances (2 Haircuts remaining, 1 Beard Trim remaining, 15% discount)
      const haircutEnt = portalData?.entitlements.find(
        (e) => e.serviceId === "s1000000-0000-0000-0000-000000000001"
      );
      expect(haircutEnt?.totalGranted).toBe(2);
      expect(haircutEnt?.remaining).toBe(2);
      expect(haircutEnt?.reserved).toBe(0);

      const discountEnt = portalData?.entitlements.find((e) => e.serviceId === null);
      expect(discountEnt?.discountPercent).toBe(15);
    });

    it("returns null when lookup phone or number does not exist", async () => {
      const data = await getMemberPortalData({ phone: "077 999 9999" });
      expect(data).toBeNull();
    });
  });
});
