import { describe, it, expect, beforeEach, vi } from "vitest";
import {
  processPosCheckout,
  getBookingPaymentBalance,
  verifyTransferPayment,
  createRefundRecord,
  getDailyPaymentReport,
  generateReceiptNumber,
  generateRefundNumber,
  resetMemoryPosDataForTesting,
  memoryReceipts,
} from "@/server/payments/pos";
import { MOCK_BOOKINGS_STORE } from "@/server/booking/availability";
import { resetMemoryMembershipDataForTesting, initiateMembershipPurchase } from "@/server/membership/purchase";
import {
  resetMemoryPlansForTesting,
  togglePlanPublished,
  getMembershipPlanById,
} from "@/server/membership/plans";
import { resetMemoryIntentsForTesting } from "@/server/payments/intents";
import * as authGuards from "@/server/auth/guards";
import type { Booking } from "@/types/database";

describe("Offline Payments, Deposits, POS and Refund Records (Task 20)", () => {
  const TEST_STAFF_ID = "st_001";
  const TEST_STAFF_NAME = "Kasun Receptionist";
  const TEST_MANAGER_ID = "mgr_001";

  beforeEach(() => {
    resetMemoryPosDataForTesting();
    resetMemoryMembershipDataForTesting();
    resetMemoryPlansForTesting();
    resetMemoryIntentsForTesting();
    vi.spyOn(authGuards, "requireAuthUser").mockResolvedValue({
      id: "admin_test",
      role: "owner",
      displayName: "Test Owner",
      email: "owner@ruka.lk",
      preferredLocale: "en",
    } as unknown as authGuards.AuthSessionUser);
  });

  describe("1. Receipt & Refund Number Generation", () => {
    it("generates collision-resistant receipt numbers adhering to RK-REC-YYMMDD-XXXXXX format", () => {
      const rec1 = generateReceiptNumber();
      const rec2 = generateReceiptNumber();

      expect(rec1).toMatch(/^RK-REC-\d{6}-[0-9A-F]{6}$/);
      expect(rec2).toMatch(/^RK-REC-\d{6}-[0-9A-F]{6}$/);
      expect(rec1).not.toBe(rec2);
    });

    it("generates collision-resistant refund numbers adhering to RK-REF-YYMMDD-XXXXXX format", () => {
      const ref1 = generateRefundNumber();
      const ref2 = generateRefundNumber();

      expect(ref1).toMatch(/^RK-REF-\d{6}-[0-9A-F]{6}$/);
      expect(ref2).toMatch(/^RK-REF-\d{6}-[0-9A-F]{6}$/);
      expect(ref1).not.toBe(ref2);
    });
  });

  describe("2. Booking Balance & Deposit Tracking", () => {
    it("correctly identifies unpaid state and computes deposit requirement", async () => {
      const testBookingId = "bk_pos_test_101";
      const mockBooking: Booking = {
        id: testBookingId,
        booking_reference: "RK-261201-TEST",
        customer_id: "c1",
        staff_id: "s1",
        status: "confirmed",
        channel: "online_guest",
        start_time: "2026-12-01T04:00:00Z",
        end_time: "2026-12-01T05:00:00Z",
        total_price_lkr: 4500,
        total_duration_minutes: 60,
        notes: null,
        cancellation_reason: null,
        cancelled_at: null,
        policy_snapshot: {},
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      MOCK_BOOKINGS_STORE.push(mockBooking);

      const balance = await getBookingPaymentBalance(testBookingId);
      expect(balance.totalPriceLkr).toBe(4500);
      expect(balance.depositRequiredLkr).toBe(1500);
      expect(balance.totalPaidLkr).toBe(0);
      expect(balance.balanceDueLkr).toBe(4500);
      expect(balance.status).toBe("unpaid");
    });

    it("tracks deposit payment, updating balance due and transitioning status to deposit_paid", async () => {
      const testBookingId = "bk_pos_test_102";
      const mockBooking: Booking = {
        id: testBookingId,
        booking_reference: "RK-261201-DEP",
        customer_id: "c1",
        staff_id: "s1",
        status: "confirmed",
        channel: "online_guest",
        start_time: "2026-12-01T04:00:00Z",
        end_time: "2026-12-01T05:00:00Z",
        total_price_lkr: 4500,
        total_duration_minutes: 60,
        notes: null,
        cancellation_reason: null,
        cancelled_at: null,
        policy_snapshot: {},
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      MOCK_BOOKINGS_STORE.push(mockBooking);

      // Customer pays 1,500 LKR deposit
      await processPosCheckout({
        bookingId: testBookingId,
        items: [{ name: "Appointment Deposit", priceLkr: 1500 }],
        payments: [{ method: "card_pos", amountLkr: 1500, referenceNote: "AUTH-8921" }],
        staffId: TEST_STAFF_ID,
        staffName: TEST_STAFF_NAME,
      });

      const balance = await getBookingPaymentBalance(testBookingId);
      expect(balance.totalPaidLkr).toBe(1500);
      expect(balance.balanceDueLkr).toBe(3000);
      expect(balance.status).toBe("deposit_paid");
    });

    it("transitions status to fully_paid when final balance is settled", async () => {
      const testBookingId = "bk_pos_test_103";
      const mockBooking: Booking = {
        id: testBookingId,
        booking_reference: "RK-261201-FULL",
        customer_id: "c1",
        staff_id: "s1",
        status: "confirmed",
        channel: "online_guest",
        start_time: "2026-12-01T04:00:00Z",
        end_time: "2026-12-01T05:00:00Z",
        total_price_lkr: 2000,
        total_duration_minutes: 30,
        notes: null,
        cancellation_reason: null,
        cancelled_at: null,
        policy_snapshot: {},
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      MOCK_BOOKINGS_STORE.push(mockBooking);

      await processPosCheckout({
        bookingId: testBookingId,
        items: [{ name: "Beard Sculpting", priceLkr: 2000 }],
        payments: [{ method: "cash", amountLkr: 2000 }],
        staffId: TEST_STAFF_ID,
        staffName: TEST_STAFF_NAME,
      });

      const balance = await getBookingPaymentBalance(testBookingId);
      expect(balance.totalPaidLkr).toBe(2000);
      expect(balance.balanceDueLkr).toBe(0);
      expect(balance.status).toBe("fully_paid");
    });
  });

  describe("3. POS Checkout & Change Calculation", () => {
    it("processes cash tender with exact change returned when customer tenders higher note", async () => {
      const res = await processPosCheckout({
        items: [{ name: "Haircut", priceLkr: 3200 }],
        payments: [{ method: "cash", amountLkr: 5000 }], // Customer hands 5,000 LKR note
        staffId: TEST_STAFF_ID,
        staffName: TEST_STAFF_NAME,
      });

      expect(res.receipt.total_due_lkr).toBe(3200);
      expect(res.receipt.total_tendered_lkr).toBe(5000);
      expect(res.receipt.change_returned_lkr).toBe(1800); // 5000 - 3200 = 1800 LKR change
      expect(res.entries.length).toBe(1);
      expect(res.entries[0]!.payment_method).toBe("cash");
      expect(res.entries[0]!.verification_status).toBe("verified");
    });

    it("rejects overpayment on card/electronic methods without explicit manager override", async () => {
      await expect(
        processPosCheckout({
          items: [{ name: "Classic Haircut", priceLkr: 2500 }],
          payments: [{ method: "card_pos", amountLkr: 3000 }], // Trying to charge 3,000 on card for 2,500 bill
          staffId: TEST_STAFF_ID,
          staffName: TEST_STAFF_NAME,
          allowOverpayment: false,
        })
      ).rejects.toThrow(/exceed the amount due/);
    });

    it("allows split payment across cash and card POS terminals on a single receipt", async () => {
      const res = await processPosCheckout({
        items: [{ name: "Haircut & Head Massage", priceLkr: 4500 }],
        payments: [
          { method: "cash", amountLkr: 2000 },
          { method: "card_pos", amountLkr: 2500, referenceNote: "POS-SLIP-7819" },
        ],
        staffId: TEST_STAFF_ID,
        staffName: TEST_STAFF_NAME,
      });

      expect(res.receipt.total_due_lkr).toBe(4500);
      expect(res.receipt.total_tendered_lkr).toBe(4500);
      expect(res.receipt.change_returned_lkr).toBe(0);
      expect(res.entries.length).toBe(2);

      const cashEntry = res.entries.find((e) => e.payment_method === "cash");
      const cardEntry = res.entries.find((e) => e.payment_method === "card_pos");
      expect(cashEntry?.amount_lkr).toBe(2000);
      expect(cardEntry?.amount_lkr).toBe(2500);
      expect(cardEntry?.reference_note).toBe("POS-SLIP-7819");
    });

    it("detects and rejects duplicate payment references (e.g. reused bank slip or auth code)", async () => {
      const referenceNote = "LANKAQR-TXN-998877";

      // First payment with this reference succeeds
      await processPosCheckout({
        items: [{ name: "Service A", priceLkr: 1500 }],
        payments: [{ method: "lanka_qr", amountLkr: 1500, referenceNote }],
        staffId: TEST_STAFF_ID,
        staffName: TEST_STAFF_NAME,
      });

      // Second payment attempting to use the same reference is rejected
      await expect(
        processPosCheckout({
          items: [{ name: "Service B", priceLkr: 2000 }],
          payments: [{ method: "lanka_qr", amountLkr: 2000, referenceNote }],
          staffId: TEST_STAFF_ID,
          staffName: TEST_STAFF_NAME,
        })
      ).rejects.toThrow(/Duplicate submission rejected/);
    });
  });

  describe("4. Bank Transfer / LANKAQR Settlement Verification", () => {
    it("records bank transfer in pending_verification status until staff confirms settlement", async () => {
      const res = await processPosCheckout({
        items: [{ name: "VIP Grooming Package", priceLkr: 6000 }],
        payments: [
          {
            method: "bank_transfer",
            amountLkr: 6000,
            referenceNote: "SLIP-BOC-20261130-4411",
            isVerified: false, // Customer uploaded slip, awaiting bank confirmation
          },
        ],
        staffId: TEST_STAFF_ID,
        staffName: TEST_STAFF_NAME,
      });

      expect(res.entries[0]!.verification_status).toBe("pending_verification");
      expect(res.entries[0]!.verified_by).toBeNull();

      // Manager verifies bank transfer
      const verified = await verifyTransferPayment({
        entryId: res.entries[0]!.id,
        verifiedBy: TEST_MANAGER_ID,
        status: "verified",
        note: "Confirmed in Commercial Bank statement",
      });

      expect(verified.verification_status).toBe("verified");
      expect(verified.verified_by).toBe(TEST_MANAGER_ID);
      expect(verified.verified_at).not.toBeNull();
      expect(verified.reference_note).toContain("Confirmed in Commercial Bank statement");
    });
  });

  describe("5. Offline Membership Payment Activation", () => {
    it("activates pending membership when offline POS payment covers the plan price", async () => {
      const planId = "a1000000-0000-4000-8000-000000000001";
      await togglePlanPublished(planId, true);
      const plan = await getMembershipPlanById(planId);

      // Customer purchases membership with offline payment
      const purchase = await initiateMembershipPurchase({
        planId,
        customerName: "Kamal Silva",
        customerPhone: "077 555 4433",
        paymentMethod: "pay_at_salon",
      });

      expect(purchase.membership.status).toBe("pending");

      // Staff records cash payment at salon register
      await processPosCheckout({
        membershipId: purchase.membership.id,
        items: [{ name: "Essential Membership Plan", priceLkr: plan!.price_lkr }],
        payments: [{ method: "cash", amountLkr: plan!.price_lkr }],
        staffId: TEST_STAFF_ID,
        staffName: TEST_STAFF_NAME,
      });

      // Membership is now activated!
      expect(purchase.membership.status).toBe("active");
      expect(purchase.membership.membership_number).toBeDefined();
    });
  });

  describe("6. Refund Records & Safety Constraints", () => {
    it("requires a non-empty explanatory reason to log a refund", async () => {
      await expect(
        createRefundRecord({
          amountLkr: 1500,
          reason: "", // Empty reason
          refundMethod: "cash",
          requestedBy: TEST_STAFF_ID,
        })
      ).rejects.toThrow(/explanatory reason is mandatory/);
    });

    it("prohibits refunding more than the net paid balance on a receipt", async () => {
      const res = await processPosCheckout({
        items: [{ name: "Express Groom", priceLkr: 2000 }],
        payments: [{ method: "cash", amountLkr: 2000 }],
        staffId: TEST_STAFF_ID,
        staffName: TEST_STAFF_NAME,
      });

      // Attempting to refund 3,000 on a 2,000 receipt
      await expect(
        createRefundRecord({
          receiptId: res.receipt.id,
          amountLkr: 3000,
          reason: "Customer complaint",
          refundMethod: "cash",
          requestedBy: TEST_STAFF_ID,
          approvedBy: TEST_MANAGER_ID,
          processImmediately: true,
        })
      ).rejects.toThrow(/exceeds remaining refundable balance/);
    });

    it("records partial refund and updates receipt status to partially_refunded", async () => {
      const res = await processPosCheckout({
        items: [{ name: "Full Package", priceLkr: 5000 }],
        payments: [{ method: "cash", amountLkr: 5000 }],
        staffId: TEST_STAFF_ID,
        staffName: TEST_STAFF_NAME,
      });

      const refund = await createRefundRecord({
        receiptId: res.receipt.id,
        amountLkr: 1500,
        reason: "Customer omitted head massage due to time constraint",
        refundMethod: "cash",
        requestedBy: TEST_STAFF_ID,
        approvedBy: TEST_MANAGER_ID,
        processImmediately: true,
      });

      expect(refund.status).toBe("processed");
      expect(refund.amount_lkr).toBe(1500);
      expect(refund.processed_by).toBe(TEST_MANAGER_ID);

      const receipt = memoryReceipts.find((r) => r.id === res.receipt.id);
      expect(receipt?.status).toBe("partially_refunded");
    });
  });

  describe("7. Daily Cash Drawer & Payment Reconciliation Report", () => {
    it("aggregates daily payment totals by settlement timestamp in Asia/Colombo", async () => {
      // Record 3 payments on today's date
      await processPosCheckout({
        items: [{ name: "Service 1", priceLkr: 2000 }],
        payments: [{ method: "cash", amountLkr: 2000 }],
        staffId: TEST_STAFF_ID,
        staffName: TEST_STAFF_NAME,
      });

      await processPosCheckout({
        items: [{ name: "Service 2", priceLkr: 3500 }],
        payments: [{ method: "card_pos", amountLkr: 3500 }],
        staffId: TEST_STAFF_ID,
        staffName: TEST_STAFF_NAME,
      });

      await processPosCheckout({
        items: [{ name: "Service 3", priceLkr: 1500 }],
        payments: [{ method: "lanka_qr", amountLkr: 1500 }],
        staffId: TEST_STAFF_ID,
        staffName: TEST_STAFF_NAME,
      });

      // Record a cash refund of 500 LKR
      await createRefundRecord({
        amountLkr: 500,
        reason: "Hair gel return",
        refundMethod: "cash",
        requestedBy: TEST_STAFF_ID,
        approvedBy: TEST_MANAGER_ID,
        processImmediately: true,
      });

      const todayStr = new Date().toISOString().split("T")[0]!;
      const report = await getDailyPaymentReport(todayStr);

      expect(report.totalTransactionsCount).toBe(3);
      expect(report.breakdownByMethod.cash).toBe(2000);
      expect(report.breakdownByMethod.card_pos).toBe(3500);
      expect(report.breakdownByMethod.lanka_qr).toBe(1500);
      expect(report.totalGrossLkr).toBe(7000);
      expect(report.totalRefundsLkr).toBe(500);
      expect(report.netSettledLkr).toBe(6500);
      // Expected cash in drawer = 2000 cash - 500 cash refund = 1500
      expect(report.cashDrawerExpectedLkr).toBe(1500);
    });
  });
});
