import { describe, it, expect, beforeEach, vi } from "vitest";
import crypto from "crypto";
import {
  processPayHereWebhook,
  sanitizeCardNumber,
  sanitizeWebhookPayload,
  memoryPayments,
  memoryPaymentEvents,
  type PayHereCallbackPayload,
} from "@/server/payments/webhook";
import { createPaymentIntent, memoryIntents } from "@/server/payments/intents";
import { togglePlanPublished, resetMemoryPlansForTesting } from "@/server/membership/plans";
import * as authGuards from "@/server/auth/guards";

function generateTestCallbackSig(
  merchantId: string,
  orderId: string,
  amountStr: string,
  currency: string,
  statusCode: string,
  secret: string
): string {
  const secretHash = crypto
    .createHash("md5")
    .update(secret.trim())
    .digest("hex")
    .toUpperCase();

  const rawHashString = `${merchantId.trim()}${orderId.trim()}${amountStr.trim()}${currency.trim()}${statusCode.trim()}${secretHash}`;

  return crypto
    .createHash("md5")
    .update(rawHashString)
    .digest("hex")
    .toUpperCase();
}

describe("PayHere Callback Verification, Idempotency and Reconciliation (Task 17)", () => {
  const TEST_MERCHANT_ID = "1211111";
  const TEST_SECRET = "4T0pS3cr3tM3rch4nt";
  let activeOrderId = "";
  const PLAN_PRICE = 1690;

  beforeEach(async () => {
    vi.restoreAllMocks();
    memoryPayments.length = 0;
    memoryPaymentEvents.length = 0;
    memoryIntents.length = 0;
    resetMemoryPlansForTesting();

    // Mock auth guard for plan publishing
    vi.spyOn(authGuards, "requireAuthUser").mockResolvedValue({
      id: "manager-id",
      email: "manager@rukabarber.lk",
      role: "manager",
      displayName: "Manager Dinuka",
      preferredLocale: "en",
    });

    // Ensure test plan is published
    await togglePlanPublished("a1000000-0000-4000-8000-000000000001", true);

    const intentResult = await createPaymentIntent({
      purpose: "membership_purchase",
      plan_id: "a1000000-0000-4000-8000-000000000001",
      customer_name: "Kamal Silva",
      customer_email: "kamal@example.com",
      customer_phone: "0771234567",
    });

    activeOrderId = intentResult.intent.order_id;
  });

  describe("Callback Signature Verification", () => {
    it("successfully verifies valid MD5 callback signature and captures payment", async () => {
      const amountStr = "1690.00";
      const statusCode = "2";
      const sig = generateTestCallbackSig(
        TEST_MERCHANT_ID,
        activeOrderId,
        amountStr,
        "LKR",
        statusCode,
        TEST_SECRET
      );

      const payload: PayHereCallbackPayload = {
        merchant_id: TEST_MERCHANT_ID,
        order_id: activeOrderId,
        payment_id: "payhere_trans_001",
        payhere_amount: amountStr,
        payhere_currency: "LKR",
        status_code: statusCode,
        md5sig: sig,
        method: "VISA",
        card_holder_name: "Kamal Silva",
        card_no: "************4567",
      };

      const result = await processPayHereWebhook(payload);

      expect(result.success).toBe(true);
      expect(result.statusCode).toBe(200);
      expect(result.message).toContain("Payment successfully captured");
      expect(result.duplicate).toBe(false);

      // Verify payment record
      expect(memoryPayments.length).toBe(1);
      expect(memoryPayments[0]?.order_id).toBe(activeOrderId);
      expect(memoryPayments[0]?.provider_payment_id).toBe("payhere_trans_001");
      expect(memoryPayments[0]?.amount_lkr).toBe(PLAN_PRICE);
      expect(memoryPayments[0]?.status).toBe("successful");

      // Verify intent status updated
      const updatedIntent = memoryIntents.find((i) => i.order_id === activeOrderId);
      expect(updatedIntent?.status).toBe("successful");

      // Verify audit event logged
      expect(memoryPaymentEvents.length).toBe(1);
      expect(memoryPaymentEvents[0]?.signature_valid).toBe(true);
    });

    it("rejects callback with invalid/forged signature", async () => {
      const payload: PayHereCallbackPayload = {
        merchant_id: TEST_MERCHANT_ID,
        order_id: activeOrderId,
        payment_id: "payhere_forged_001",
        payhere_amount: "1690.00",
        payhere_currency: "LKR",
        status_code: "2",
        md5sig: "FORGED_SIGNATURE_INVALID_HASH",
      };

      const result = await processPayHereWebhook(payload);

      expect(result.success).toBe(false);
      expect(result.statusCode).toBe(400);
      expect(result.message).toContain("Invalid PayHere MD5 signature");

      // Zero payments recorded
      expect(memoryPayments.length).toBe(0);

      // Audit event logged with signature_valid = false
      expect(memoryPaymentEvents.length).toBe(1);
      expect(memoryPaymentEvents[0]?.signature_valid).toBe(false);
    });

    it("rejects callback with mismatched merchant ID", async () => {
      const payload: PayHereCallbackPayload = {
        merchant_id: "WRONG_MERCHANT_999",
        order_id: activeOrderId,
        payment_id: "payhere_trans_002",
        payhere_amount: "1690.00",
        payhere_currency: "LKR",
        status_code: "2",
        md5sig: "SOME_SIG",
      };

      const result = await processPayHereWebhook(payload);

      expect(result.success).toBe(false);
      expect(result.statusCode).toBe(400);
      expect(result.message).toContain("Merchant ID mismatch");
      expect(memoryPayments.length).toBe(0);
    });
  });

  describe("Amount and Currency Tampering Protection", () => {
    it("rejects callback when received amount is lower than expected intent amount", async () => {
      // Underpayment attempt: trying to settle 1690 LKR with 100 LKR
      const tamperedAmount = "100.00";
      const statusCode = "2";
      const sig = generateTestCallbackSig(
        TEST_MERCHANT_ID,
        activeOrderId,
        tamperedAmount,
        "LKR",
        statusCode,
        TEST_SECRET
      );

      const payload: PayHereCallbackPayload = {
        merchant_id: TEST_MERCHANT_ID,
        order_id: activeOrderId,
        payment_id: "payhere_tampered_001",
        payhere_amount: tamperedAmount,
        payhere_currency: "LKR",
        status_code: statusCode,
        md5sig: sig,
      };

      const result = await processPayHereWebhook(payload);

      expect(result.success).toBe(false);
      expect(result.statusCode).toBe(400);
      expect(result.message).toContain("Amount mismatch");

      // Zero payments captured
      expect(memoryPayments.length).toBe(0);

      // Verify tampering event captured
      const event = memoryPaymentEvents[0];
      expect(event).toBeDefined();
      const eventPayload = (event?.sanitized_payload || {}) as Record<string, unknown>;
      expect(eventPayload.tamper_reason).toContain("Amount mismatch");
    });

    it("rejects callback when currency is not LKR", async () => {
      const statusCode = "2";
      const sig = generateTestCallbackSig(
        TEST_MERCHANT_ID,
        activeOrderId,
        "1690.00",
        "USD",
        statusCode,
        TEST_SECRET
      );

      const payload: PayHereCallbackPayload = {
        merchant_id: TEST_MERCHANT_ID,
        order_id: activeOrderId,
        payment_id: "payhere_currency_tamper",
        payhere_amount: "1690.00",
        payhere_currency: "USD",
        status_code: statusCode,
        md5sig: sig,
      };

      const result = await processPayHereWebhook(payload);

      expect(result.success).toBe(false);
      expect(result.statusCode).toBe(400);
      expect(result.message).toContain("Currency mismatch");
      expect(memoryPayments.length).toBe(0);
    });

    it("rejects callback for non-existent order ID", async () => {
      const unknownOrderId = "RK-PAY-999999-999999";
      const sig = generateTestCallbackSig(
        TEST_MERCHANT_ID,
        unknownOrderId,
        "1690.00",
        "LKR",
        "2",
        TEST_SECRET
      );

      const payload: PayHereCallbackPayload = {
        merchant_id: TEST_MERCHANT_ID,
        order_id: unknownOrderId,
        payment_id: "payhere_unknown_001",
        payhere_amount: "1690.00",
        payhere_currency: "LKR",
        status_code: "2",
        md5sig: sig,
      };

      const result = await processPayHereWebhook(payload);

      expect(result.success).toBe(false);
      expect(result.statusCode).toBe(404);
      expect(result.message).toContain("Unknown order reference");
    });
  });

  describe("Idempotency & Duplicate Webhook Suppression", () => {
    it("handles duplicate webhook callbacks idempotently without double crediting", async () => {
      const amountStr = "1690.00";
      const statusCode = "2";
      const sig = generateTestCallbackSig(
        TEST_MERCHANT_ID,
        activeOrderId,
        amountStr,
        "LKR",
        statusCode,
        TEST_SECRET
      );

      const payload: PayHereCallbackPayload = {
        merchant_id: TEST_MERCHANT_ID,
        order_id: activeOrderId,
        payment_id: "payhere_idempotent_test",
        payhere_amount: amountStr,
        payhere_currency: "LKR",
        status_code: statusCode,
        md5sig: sig,
        method: "MASTER",
      };

      // First webhook delivery
      const firstResult = await processPayHereWebhook(payload);
      expect(firstResult.success).toBe(true);
      expect(firstResult.duplicate).toBe(false);
      expect(memoryPayments.length).toBe(1);

      // Duplicate delivery from network retry
      const secondResult = await processPayHereWebhook(payload);
      expect(secondResult.success).toBe(true);
      expect(secondResult.statusCode).toBe(200);
      expect(secondResult.duplicate).toBe(true);
      expect(secondResult.message).toContain("idempotent duplicate");

      // Payments list must strictly still be 1 (zero double-capture)
      expect(memoryPayments.length).toBe(1);
    });
  });

  describe("Non-Success Status Codes Handling", () => {
    it("updates intent to processing on status 0 (Pending)", async () => {
      const sig = generateTestCallbackSig(
        TEST_MERCHANT_ID,
        activeOrderId,
        "1690.00",
        "LKR",
        "0",
        TEST_SECRET
      );

      const payload: PayHereCallbackPayload = {
        merchant_id: TEST_MERCHANT_ID,
        order_id: activeOrderId,
        payment_id: "payhere_pend_001",
        payhere_amount: "1690.00",
        payhere_currency: "LKR",
        status_code: "0",
        md5sig: sig,
        status_message: "Bank approval pending",
      };

      const result = await processPayHereWebhook(payload);
      expect(result.success).toBe(true);

      const intent = memoryIntents.find((i) => i.order_id === activeOrderId);
      expect(intent?.status).toBe("processing");
      expect(memoryPayments.length).toBe(0);
    });

    it("updates intent to cancelled on status -1 (Canceled)", async () => {
      const sig = generateTestCallbackSig(
        TEST_MERCHANT_ID,
        activeOrderId,
        "1690.00",
        "LKR",
        "-1",
        TEST_SECRET
      );

      const payload: PayHereCallbackPayload = {
        merchant_id: TEST_MERCHANT_ID,
        order_id: activeOrderId,
        payment_id: "payhere_canc_001",
        payhere_amount: "1690.00",
        payhere_currency: "LKR",
        status_code: "-1",
        md5sig: sig,
      };

      const result = await processPayHereWebhook(payload);
      expect(result.success).toBe(true);

      const intent = memoryIntents.find((i) => i.order_id === activeOrderId);
      expect(intent?.status).toBe("cancelled");
      expect(memoryPayments.length).toBe(0);
    });

    it("updates intent to failed on status -2 (Failed)", async () => {
      const sig = generateTestCallbackSig(
        TEST_MERCHANT_ID,
        activeOrderId,
        "1690.00",
        "LKR",
        "-2",
        TEST_SECRET
      );

      const payload: PayHereCallbackPayload = {
        merchant_id: TEST_MERCHANT_ID,
        order_id: activeOrderId,
        payment_id: "payhere_fail_001",
        payhere_amount: "1690.00",
        payhere_currency: "LKR",
        status_code: "-2",
        md5sig: sig,
        status_message: "Insufficient funds",
      };

      const result = await processPayHereWebhook(payload);
      expect(result.success).toBe(true);

      const intent = memoryIntents.find((i) => i.order_id === activeOrderId);
      expect(intent?.status).toBe("failed");
      expect(memoryPayments.length).toBe(0);
    });

    it("updates intent to refunded on status -3 (Chargedback)", async () => {
      const sig = generateTestCallbackSig(
        TEST_MERCHANT_ID,
        activeOrderId,
        "1690.00",
        "LKR",
        "-3",
        TEST_SECRET
      );

      const payload: PayHereCallbackPayload = {
        merchant_id: TEST_MERCHANT_ID,
        order_id: activeOrderId,
        payment_id: "payhere_cb_001",
        payhere_amount: "1690.00",
        payhere_currency: "LKR",
        status_code: "-3",
        md5sig: sig,
      };

      const result = await processPayHereWebhook(payload);
      expect(result.success).toBe(true);

      const intent = memoryIntents.find((i) => i.order_id === activeOrderId);
      expect(intent?.status).toBe("cancelled");
      expect((intent?.metadata as Record<string, unknown>)?.chargeback_at).toBeDefined();
    });
  });

  describe("Security & Redaction", () => {
    it("sanitizes card numbers keeping only the last 4 digits", () => {
      expect(sanitizeCardNumber("4111 2222 3333 4567")).toBe("**** **** **** 4567");
      expect(sanitizeCardNumber("5200821234567890")).toBe("**** **** **** 7890");
      expect(sanitizeCardNumber("")).toBeUndefined();
    });

    it("strips cardholder name and redacts sensitive payload in audit records", () => {
      const sanitized = sanitizeWebhookPayload({
        merchant_id: TEST_MERCHANT_ID,
        order_id: "ORD_TEST",
        payment_id: "PAY_TEST",
        payhere_amount: "1690.00",
        payhere_currency: "LKR",
        status_code: "2",
        md5sig: "HASH",
        card_holder_name: "Private Customer Name",
        card_no: "4111111111111234",
      });

      expect(sanitized.card_holder_name).toBe("[REDACTED]");
      expect(sanitized.card_no_masked).toBe("**** **** **** 1234");
      expect((sanitized as Record<string, unknown>).card_no).toBeUndefined();
    });
  });
});
