import { describe, expect, it, vi, beforeEach } from "vitest";
import crypto from "crypto";
import {
  generatePayHereHash,
  getPayHereConfig,
  buildPayHereCheckoutPayload,
} from "@/server/payments/payhere";
import {
  createPaymentIntent,
  getPaymentIntentByOrderId,
  resetMemoryIntentsForTesting,
} from "@/server/payments/intents";
import {
  togglePlanPublished,
  resetMemoryPlansForTesting,
} from "@/server/membership/plans";
import * as authGuards from "@/server/auth/guards";

describe("PayHere One-Time Checkout Adapter & Payment Intents (Task 16)", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    delete process.env.PAYHERE_MODE;
    delete process.env.PAYHERE_MERCHANT_ID;
    delete process.env.PAYHERE_MERCHANT_SECRET;
    resetMemoryIntentsForTesting();
    resetMemoryPlansForTesting();

    // Default mock auth to manager
    vi.spyOn(authGuards, "requireAuthUser").mockResolvedValue({
      id: "manager-id",
      email: "manager@rukabarber.lk",
      role: "manager",
      displayName: "Manager Dinuka",
      preferredLocale: "en",
    });
  });

  describe("PayHere Hash Generation & Security", () => {
    it("computes uppercase MD5 hash matching official PayHere algorithm", () => {
      const merchantId = "1211111";
      const orderId = "RK-PAY-TEST-001";
      const amount = 1690;
      const currency = "LKR";
      const merchantSecret = "4T0pS3cr3tM3rch4nt";

      const hash = generatePayHereHash(merchantId, orderId, amount, currency, merchantSecret);

      // Verify manually with crypto
      const formattedAmount = "1690.00";
      const hashedSecret = crypto
        .createHash("md5")
        .update(merchantSecret)
        .digest("hex")
        .toUpperCase();
      const expectedHash = crypto
        .createHash("md5")
        .update(`${merchantId}${orderId}${formattedAmount}${currency}${hashedSecret}`)
        .digest("hex")
        .toUpperCase();

      expect(hash).toBe(expectedHash);
      expect(hash).toMatch(/^[0-9A-F]{32}$/);
    });

    it("rejects non-LKR currencies", () => {
      expect(() =>
        generatePayHereHash("1211111", "RK-001", 1500, "USD", "secret")
      ).toThrow("Invalid currency 'USD' for RUKA BARBER: only 'LKR' is permitted.");
    });

    it("rejects non-positive or fractional amounts", () => {
      expect(() =>
        generatePayHereHash("1211111", "RK-001", -500, "LKR", "secret")
      ).toThrow("Payment amount must be a positive whole rupee integer.");

      expect(() =>
        generatePayHereHash("1211111", "RK-001", 1499.5, "LKR", "secret")
      ).toThrow("Payment amount must be a positive whole rupee integer.");
    });

    it("rejects missing parameters", () => {
      expect(() =>
        generatePayHereHash("", "RK-001", 1500, "LKR", "secret")
      ).toThrow("Missing required parameters");
    });
  });

  describe("Sandbox vs Live Mode Configuration Guard", () => {
    it("defaults to sandbox mode in standard development", () => {
      const config = getPayHereConfig();
      expect(config.mode).toBe("sandbox");
      expect(config.checkoutUrl).toBe("https://sandbox.payhere.lk/pay/checkout");
    });

    it("guards against activating live mode without explicit credentials", () => {
      process.env.PAYHERE_MODE = "live";
      // No live merchant credentials provided
      expect(() => getPayHereConfig()).toThrow(/Live PayHere mode requires explicit/);
    });
  });

  describe("PayHere Checkout Payload Construction", () => {
    it("builds complete payload without leaking merchant secret to client", () => {
      const result = buildPayHereCheckoutPayload({
        orderId: "RK-PAY-TEST-002",
        items: "RUKA Essential Membership",
        amountLkr: 1690,
        customer: {
          firstName: "Kamal",
          lastName: "Silva",
          email: "kamal@example.com",
          phone: "+94771234567",
        },
      });

      expect(result.checkoutUrl).toBe("https://sandbox.payhere.lk/pay/checkout");
      expect(result.payload.amount).toBe("1690.00");
      expect(result.payload.currency).toBe("LKR");
      expect(result.payload.order_id).toBe("RK-PAY-TEST-002");
      expect(result.payload.phone).toBe("+94771234567");
      expect(result.payload.first_name).toBe("Kamal");
      expect(result.payload.last_name).toBe("Silva");
      expect(result.payload.hash).toBeTruthy();

      // STRICT SECURITY CHECK: merchant secret must never be anywhere in the payload object
      const payloadString = JSON.stringify(result.payload);
      expect(payloadString).not.toContain("4T0pS3cr3tM3rch4nt");
      expect((result.payload as unknown as Record<string, unknown>).merchant_secret).toBeUndefined();
    });
  });

  describe("Server Payment Intent Creation & Trusted Amount Isolation", () => {
    it("calculates payment amount strictly from trusted database plan record", async () => {
      // Publish the Essential plan so it is eligible
      await togglePlanPublished("a1000000-0000-4000-8000-000000000001", true);

      const result = await createPaymentIntent({
        purpose: "membership_purchase",
        plan_id: "a1000000-0000-4000-8000-000000000001",
        customer_name: "Kasun Perera",
        customer_email: "kasun@example.com",
        customer_phone: "0771234567",
      });

      expect(result.intent.order_id).toMatch(/^RK-PAY-/);
      expect(result.intent.expected_amount_lkr).toBe(1690); // Exactly plan's price
      expect(result.intent.currency).toBe("LKR");
      expect(result.intent.status).toBe("pending");
      expect(result.intent.provider).toBe("payhere");

      // Verify phone was normalized to +94 format
      expect((result.intent.metadata as Record<string, unknown>).customer_phone).toBe("+94771234567");

      // Verify checkout payload matches
      expect(result.checkoutPayload.amount).toBe("1690.00");
    });

    it("prevents purchasing draft/unapproved proposed packages without admin override", async () => {
      // By default Regular plan is draft (is_published: false)
      await expect(
        createPaymentIntent({
          purpose: "membership_purchase",
          plan_id: "a1000000-0000-4000-8000-000000000002",
          customer_name: "Guest User",
          customer_phone: "0771234567",
        })
      ).rejects.toThrow("This membership plan is currently an unapproved draft proposal and cannot be purchased.");
    });

    it("allows admin override to generate intent for draft packages during staging/testing", async () => {
      const result = await createPaymentIntent({
        purpose: "membership_purchase",
        plan_id: "a1000000-0000-4000-8000-000000000002",
        customer_name: "Staff Tester",
        customer_phone: "0771234567",
        is_admin_override: true,
      });

      expect(result.intent.expected_amount_lkr).toBe(3290);
      expect(result.intent.status).toBe("pending");
    });

    it("rejects invalid customer phone number", async () => {
      await expect(
        createPaymentIntent({
          purpose: "membership_purchase",
          plan_id: "a1000000-0000-4000-8000-000000000001",
          customer_name: "Kasun",
          customer_phone: "123", // invalid
        })
      ).rejects.toThrow("Invalid customer phone number.");
    });
  });

  describe("Authoritative Intent Status & Auto-Expiry", () => {
    it("retrieves payment intent by order ID from server database", async () => {
      await togglePlanPublished("a1000000-0000-4000-8000-000000000001", true);
      const created = await createPaymentIntent({
        purpose: "membership_purchase",
        plan_id: "a1000000-0000-4000-8000-000000000001",
        customer_name: "Nuwan Pradeep",
        customer_phone: "+94772345678",
      });

      const retrieved = await getPaymentIntentByOrderId(created.intent.order_id);
      expect(retrieved).not.toBeNull();
      expect(retrieved?.order_id).toBe(created.intent.order_id);
      expect(retrieved?.expected_amount_lkr).toBe(1690);
      expect(retrieved?.status).toBe("pending");
    });

    it("auto-expires pending intent past expires_at timestamp", async () => {
      await togglePlanPublished("a1000000-0000-4000-8000-000000000001", true);
      const created = await createPaymentIntent({
        purpose: "membership_purchase",
        plan_id: "a1000000-0000-4000-8000-000000000001",
        customer_name: "Nuwan Pradeep",
        customer_phone: "+94772345678",
      });

      // Simulate expiry by backdating expires_at
      created.intent.expires_at = new Date(Date.now() - 10000).toISOString();

      const retrieved = await getPaymentIntentByOrderId(created.intent.order_id);
      expect(retrieved?.status).toBe("expired");
    });
  });
});
