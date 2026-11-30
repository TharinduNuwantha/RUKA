import { describe, it, expect, beforeEach, vi } from "vitest";
import { generateOperationalReport } from "@/server/reports/service";
import { MOCK_BOOKINGS_STORE } from "@/server/booking/availability";
import { MOCK_BOOKING_ITEMS_STORE } from "@/server/booking/service";
import { BASELINE_STAFF } from "@/server/staff/service";
import {
  processPosCheckout,
  createRefundRecord,
  resetMemoryPosDataForTesting,
} from "@/server/payments/pos";
import { memoryPayments } from "@/server/payments/webhook";
import { resetMemoryMembershipDataForTesting } from "@/server/membership/purchase";
import { GET as getReportsRoute } from "@/app/api/admin/reports/route";
import * as authGuards from "@/server/auth/guards";
import type { Booking } from "@/types/database";

describe("Operational Dashboard and Business Reports (Task 24)", () => {
  const STAFF_1 = BASELINE_STAFF[0]!.id;

  beforeEach(() => {
    MOCK_BOOKINGS_STORE.length = 0;
    MOCK_BOOKING_ITEMS_STORE.length = 0;
    resetMemoryPosDataForTesting();
    memoryPayments.length = 0;
    resetMemoryMembershipDataForTesting();
  });

  it("1. Returns exact zeros when no records exist (never fabricates sample figures)", async () => {
    const report = await generateOperationalReport({
      fromDate: "2026-12-01",
      toDate: "2026-12-01",
    });

    expect(report.bookings.totalCount).toBe(0);
    expect(report.bookings.scheduledBookingValueLkr).toBe(0);
    expect(report.finance.revenueCollectedGrossLkr).toBe(0);
    expect(report.finance.revenueCollectedNetLkr).toBe(0);
    expect(report.finance.outstandingBookingBalanceLkr).toBe(0);
    expect(report.memberships.activeCount).toBe(0);
  });

  it("2. Distinguishes scheduled booking value from revenue collected and tracks outstanding balance", async () => {
    // Tuesday 2026-12-01 10:00 AM Colombo = 04:30 UTC
    const booking: Booking = {
      id: "bk_rep_1",
      booking_reference: "RK-261201-REP1",
      customer_id: "c1",
      staff_id: STAFF_1,
      status: "confirmed",
      channel: "online_guest",
      start_time: "2026-12-01T04:30:00.000Z",
      end_time: "2026-12-01T05:30:00.000Z",
      total_price_lkr: 4000,
      total_duration_minutes: 60,
      notes: null,
      cancellation_reason: null,
      cancelled_at: null,
      policy_snapshot: {},
      created_at: "2026-12-01T04:00:00.000Z",
      updated_at: "2026-12-01T04:00:00.000Z",
    };
    MOCK_BOOKINGS_STORE.push(booking);

    // Unpaid booking: scheduled value = 4000, revenue collected = 0, outstanding = 4000
    const reportBeforePay = await generateOperationalReport({
      fromDate: "2026-12-01",
      toDate: "2026-12-01",
    });
    expect(reportBeforePay.bookings.scheduledBookingValueLkr).toBe(4000);
    expect(reportBeforePay.finance.revenueCollectedNetLkr).toBe(0);
    expect(reportBeforePay.finance.outstandingBookingBalanceLkr).toBe(4000);

    // Staff utilization: 60 mins booked out of 660 mins (09:00-20:00) -> ~9.1%
    const staffUtil = reportBeforePay.staffUtilization.find((s) => s.staffId === STAFF_1);
    expect(staffUtil?.bookedMinutes).toBe(60);
    expect(staffUtil?.scheduledMinutes).toBe(660);
    expect(staffUtil?.utilizationPercent).toBe(9.1);
  });

  it("3. Excludes cancelled bookings from scheduled value and deducts processed refunds from net revenue", async () => {
    const cancelledBooking: Booking = {
      id: "bk_rep_cancel",
      booking_reference: "RK-261201-CANC",
      customer_id: "c1",
      staff_id: STAFF_1,
      status: "cancelled",
      channel: "online_guest",
      start_time: "2026-12-01T06:00:00.000Z",
      end_time: "2026-12-01T06:30:00.000Z",
      total_price_lkr: 2500,
      total_duration_minutes: 30,
      notes: null,
      cancellation_reason: "Customer sick",
      cancelled_at: "2026-12-01T05:00:00.000Z",
      policy_snapshot: {},
      created_at: "2026-12-01T04:00:00.000Z",
      updated_at: "2026-12-01T05:00:00.000Z",
    };
    MOCK_BOOKINGS_STORE.push(cancelledBooking);

    // Process 3000 LKR cash checkout and 500 LKR refund today
    const checkout = await processPosCheckout({
      items: [{ name: "Haircut", priceLkr: 3000 }],
      payments: [{ method: "cash", amountLkr: 3000 }],
      staffId: "st_1",
      staffName: "Cashier",
    });

    await createRefundRecord({
      receiptId: checkout.receipt.id,
      amountLkr: 500,
      reason: "Service discount adjustment",
      refundMethod: "cash",
      requestedBy: "st_1",
      approvedBy: "mgr_1",
      processImmediately: true,
    });

    const todayColombo = new Date(Date.now() + 330 * 60_000).toISOString().split("T")[0]!;
    const report = await generateOperationalReport({
      fromDate: todayColombo < "2026-12-01" ? todayColombo : "2026-12-01",
      toDate: todayColombo > "2026-12-01" ? todayColombo : "2026-12-01",
    });

    expect(report.bookings.byStatus.cancelled).toBe(1);
    expect(report.bookings.scheduledBookingValueLkr).toBe(0);
    expect(report.finance.revenueCollectedGrossLkr).toBe(3000);
    expect(report.finance.refundsProcessedLkr).toBe(500);
    expect(report.finance.revenueCollectedNetLkr).toBe(2500);
  });

  it("4. Enforces manager-level role authorization on GET /api/admin/reports", async () => {
    vi.spyOn(authGuards, "requireAuthUser").mockRejectedValueOnce(
      new Error("FORBIDDEN: Insufficient role")
    );

    const resDenied = await getReportsRoute(new Request("http://localhost/api/admin/reports"));
    expect(resDenied.status).toBe(403);

    vi.spyOn(authGuards, "requireAuthUser").mockResolvedValueOnce({
      id: "mgr_1",
      role: "manager",
      displayName: "Manager",
      email: "mgr@ruka.lk",
      preferredLocale: "en",
    });

    const resAllowed = await getReportsRoute(new Request("http://localhost/api/admin/reports"));
    expect(resAllowed.status).toBe(200);
  });
});
