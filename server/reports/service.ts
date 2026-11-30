import { getColomboParts } from "@/lib/datetime";
import { MOCK_BOOKINGS_STORE } from "@/server/booking/availability";
import { MOCK_BOOKING_ITEMS_STORE } from "@/server/booking/service";
import { BASELINE_STAFF, BASELINE_BUSINESS_HOURS } from "@/server/staff/service";
import { memoryReceipts, memoryPaymentEntries, memoryRefunds } from "@/server/payments/pos";
import { memoryPayments } from "@/server/payments/webhook";
import { memoryMemberships, memoryCycles, memoryLedger } from "@/server/membership/purchase";
import type { PosPaymentMethod } from "@/types/database";

export interface ReportFilterInput {
  fromDate: string; // YYYY-MM-DD in Asia/Colombo
  toDate: string;   // YYYY-MM-DD in Asia/Colombo
  staffId?: string;
  serviceId?: string;
  paymentMethod?: PosPaymentMethod;
}

export interface OperationalReportResult {
  filters: ReportFilterInput;
  metricDefinitions: {
    timezone: "Asia/Colombo";
    revenueBasis: string;
    bookingValueBasis: string;
    utilizationFormula: string;
  };
  bookings: {
    totalCount: number;
    byStatus: {
      pending: number;
      confirmed: number;
      in_service: number;
      completed: number;
      cancelled: number;
      no_show: number;
    };
    scheduledBookingValueLkr: number; // Not revenue collected
    serviceMix: Array<{ serviceId: string; serviceName: string; count: number; valueLkr: number }>;
  };
  staffUtilization: Array<{
    staffId: string;
    staffName: string;
    bookedMinutes: number;
    scheduledMinutes: number;
    utilizationPercent: number;
    completedCount: number;
  }>;
  finance: {
    revenueCollectedGrossLkr: number;
    refundsProcessedLkr: number;
    revenueCollectedNetLkr: number;
    pendingVerificationLkr: number;
    outstandingBookingBalanceLkr: number;
    byMethod: {
      cash: number;
      card_pos: number;
      lanka_qr: number;
      bank_transfer: number;
      payhere: number;
    };
  };
  memberships: {
    activeCount: number;
    pendingPaymentCount: number;
    expiredCount: number;
    cyclesCreatedInPeriod: number;
    creditsGranted: number;
    creditsReserved: number;
    creditsRedeemed: number;
    creditsReleased: number;
    creditsExpired: number;
  };
}

function toColomboDateStr(isoStr: string): string {
  const parts = getColomboParts(new Date(isoStr));
  return `${parts.year}-${String(parts.month).padStart(2, "0")}-${String(parts.day).padStart(2, "0")}`;
}

function isInDateRange(isoStr: string, fromDate: string, toDate: string): boolean {
  const d = toColomboDateStr(isoStr);
  return d >= fromDate && d <= toDate;
}

function parseHmToMinutes(hm: string): number {
  const [hStr, mStr] = hm.split(":");
  return (Number(hStr) || 0) * 60 + (Number(mStr) || 0);
}

/**
 * Generates an authoritative, reconciled Operational & Business Report
 * strictly from underlying domain records in Asia/Colombo timezone.
 * Empty states return exact zeros — never fabricated sample figures.
 */
export async function generateOperationalReport(
  filters: ReportFilterInput
): Promise<OperationalReportResult> {
  const { fromDate, toDate, staffId, serviceId, paymentMethod } = filters;

  // 1. Booking KPIs (grouped by appointment start_time in Asia/Colombo)
  let filteredBookings = MOCK_BOOKINGS_STORE.filter((b) =>
    isInDateRange(b.start_time, fromDate, toDate)
  );
  if (staffId) {
    filteredBookings = filteredBookings.filter((b) => b.staff_id === staffId);
  }
  if (serviceId) {
    const matchingBookingIds = new Set(
      MOCK_BOOKING_ITEMS_STORE.filter((it) => it.service_id === serviceId).map((it) => it.booking_id)
    );
    filteredBookings = filteredBookings.filter((b) => matchingBookingIds.has(b.id));
  }

  const byStatus = {
    pending: 0,
    confirmed: 0,
    in_service: 0,
    completed: 0,
    cancelled: 0,
    no_show: 0,
  };

  let scheduledBookingValueLkr = 0;
  for (const b of filteredBookings) {
    byStatus[b.status] += 1;
    if (b.status !== "cancelled" && b.status !== "no_show") {
      scheduledBookingValueLkr += b.total_price_lkr;
    }
  }

  // Service mix
  const bookingIdSet = new Set(filteredBookings.map((b) => b.id));
  const mixMap = new Map<string, { serviceId: string; serviceName: string; count: number; valueLkr: number }>();
  for (const item of MOCK_BOOKING_ITEMS_STORE) {
    if (!bookingIdSet.has(item.booking_id)) continue;
    if (serviceId && item.service_id !== serviceId) continue;
    const prev = mixMap.get(item.service_id) || {
      serviceId: item.service_id,
      serviceName: item.service_name_en,
      count: 0,
      valueLkr: 0,
    };
    prev.count += 1;
    prev.valueLkr += item.service_price_lkr;
    mixMap.set(item.service_id, prev);
  }

  // 2. Staff Utilization
  // Count number of days in [fromDate, toDate] inclusive
  const startDayMs = new Date(`${fromDate}T00:00:00.000Z`).getTime();
  const endDayMs = new Date(`${toDate}T00:00:00.000Z`).getTime();
  const dayCount = Math.max(1, Math.round((endDayMs - startDayMs) / 86_400_000) + 1);

  const staffTargets = staffId
    ? BASELINE_STAFF.filter((s) => s.id === staffId)
    : BASELINE_STAFF.filter((s) => s.is_active);

  const staffUtilization = staffTargets.map((st) => {
    const staffBookings = filteredBookings.filter(
      (b) =>
        b.staff_id === st.id &&
        (b.status === "confirmed" || b.status === "in_service" || b.status === "completed")
    );
    const bookedMinutes = staffBookings.reduce((sum, b) => sum + b.total_duration_minutes, 0);
    const completedCount = staffBookings.filter((b) => b.status === "completed").length;

    // Calculate scheduled minutes across the date range using business hours
    let scheduledMinutes = 0;
    for (let i = 0; i < dayCount; i++) {
      const d = new Date(startDayMs + i * 86_400_000);
      const dow = d.getUTCDay();
      const bh = BASELINE_BUSINESS_HOURS.find(
        (h) => h.day_of_week === dow && !h.is_closed
      );
      if (bh) {
        scheduledMinutes += Math.max(
          0,
          parseHmToMinutes(bh.close_time) - parseHmToMinutes(bh.open_time)
        );
      }
    }

    const utilizationPercent =
      scheduledMinutes > 0
        ? Math.round((bookedMinutes / scheduledMinutes) * 1000) / 10
        : 0;

    return {
      staffId: st.id,
      staffName: st.nickname || st.full_name,
      bookedMinutes,
      scheduledMinutes,
      utilizationPercent,
      completedCount,
    };
  });

  // 3. Finance Summary (strictly by payment settlement timestamp in Asia/Colombo)
  const byMethod = {
    cash: 0,
    card_pos: 0,
    lanka_qr: 0,
    bank_transfer: 0,
    payhere: 0,
  };

  let pendingVerificationLkr = 0;

  for (const r of memoryReceipts) {
    if (r.status === "voided") continue;
    if (!isInDateRange(r.created_at, fromDate, toDate)) continue;

    const entries = memoryPaymentEntries.filter((e) => e.receipt_id === r.id);
    for (const e of entries) {
      if (paymentMethod && e.payment_method !== paymentMethod) continue;

      if (e.verification_status === "pending_verification") {
        pendingVerificationLkr += e.amount_lkr;
        continue;
      }
      if (e.verification_status !== "verified") continue;

      if (e.payment_method === "cash") {
        byMethod.cash += Math.max(0, e.amount_lkr - r.change_returned_lkr);
      } else {
        byMethod[e.payment_method] += e.amount_lkr;
      }
    }
  }

  // Include settled online PayHere payments
  for (const p of memoryPayments) {
    if (p.status !== "successful") continue;
    const settledTs = p.settled_at || p.created_at;
    if (!isInDateRange(settledTs, fromDate, toDate)) continue;
    if (paymentMethod && paymentMethod !== "payhere") continue;
    byMethod.payhere += p.amount_lkr;
  }

  const revenueCollectedGrossLkr = Object.values(byMethod).reduce((sum, v) => sum + v, 0);

  let refundsProcessedLkr = 0;
  for (const rf of memoryRefunds) {
    if (rf.status === "processed" && rf.processed_at && isInDateRange(rf.processed_at, fromDate, toDate)) {
      refundsProcessedLkr += rf.amount_lkr;
    }
  }

  const revenueCollectedNetLkr = Math.max(0, revenueCollectedGrossLkr - refundsProcessedLkr);

  // Outstanding balance across active non-cancelled bookings in range
  let outstandingBookingBalanceLkr = 0;
  for (const b of filteredBookings) {
    if (b.status === "cancelled" || b.status === "no_show") continue;
    const paidForBooking = memoryReceipts
      .filter((r) => r.booking_id === b.id && r.status !== "voided")
      .reduce((sum, r) => {
        const verified = memoryPaymentEntries
          .filter((e) => e.receipt_id === r.id && e.verification_status === "verified")
          .reduce((s, e) => s + e.amount_lkr, 0);
        return sum + Math.max(0, verified - r.change_returned_lkr);
      }, 0);
    outstandingBookingBalanceLkr += Math.max(0, b.total_price_lkr - paidForBooking);
  }

  // 4. Membership Summary
  const activeCount = memoryMemberships.filter((m) => m.status === "active").length;
  const pendingPaymentCount = memoryMemberships.filter((m) => m.status === "pending").length;
  const expiredCount = memoryMemberships.filter((m) => m.status === "expired").length;
  const cyclesCreatedInPeriod = memoryCycles.filter((c) =>
    isInDateRange(c.created_at, fromDate, toDate)
  ).length;

  let creditsGranted = 0;
  let creditsReserved = 0;
  let creditsRedeemed = 0;
  let creditsReleased = 0;
  let creditsExpired = 0;

  for (const led of memoryLedger) {
    if (!isInDateRange(led.created_at, fromDate, toDate)) continue;
    if (led.entry_type === "grant") creditsGranted += led.quantity;
    else if (led.entry_type === "reserve") creditsReserved += led.quantity;
    else if (led.entry_type === "redeem") creditsRedeemed += led.quantity;
    else if (led.entry_type === "release") creditsReleased += led.quantity;
    else if (led.entry_type === "expire") creditsExpired += led.quantity;
  }

  return {
    filters,
    metricDefinitions: {
      timezone: "Asia/Colombo",
      revenueBasis:
        "Revenue Collected reflects verified payment settlements & PayHere captures grouped by settlement timestamp, minus processed refunds.",
      bookingValueBasis:
        "Scheduled Booking Value sums total_price_lkr of non-cancelled/non-no-show bookings by appointment date; it is distinct from cash/revenue collected.",
      utilizationFormula:
        "Utilization (%) = Booked Minutes (confirmed/in_service/completed) / Scheduled Shift Minutes * 100.",
    },
    bookings: {
      totalCount: filteredBookings.length,
      byStatus,
      scheduledBookingValueLkr,
      serviceMix: Array.from(mixMap.values()),
    },
    staffUtilization,
    finance: {
      revenueCollectedGrossLkr,
      refundsProcessedLkr,
      revenueCollectedNetLkr,
      pendingVerificationLkr,
      outstandingBookingBalanceLkr,
      byMethod,
    },
    memberships: {
      activeCount,
      pendingPaymentCount,
      expiredCount,
      cyclesCreatedInPeriod,
      creditsGranted,
      creditsReserved,
      creditsRedeemed,
      creditsReleased,
      creditsExpired,
    },
  };
}
