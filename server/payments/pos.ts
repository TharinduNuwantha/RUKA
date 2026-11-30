import crypto from "crypto";
import { getSupabaseAdminClient } from "@/server/supabase/admin";
import { getColomboParts } from "@/lib/datetime";
import { activateMembership } from "@/server/membership/purchase";
import { MOCK_BOOKINGS_STORE } from "@/server/booking/availability";
import type {
  PosReceipt,
  PosPaymentEntry,
  RefundRecord,
  PosPaymentMethod,
  PosReceiptStatus,
  VerificationStatus,
  RefundStatus,
  RefundMethod,
  Json,
} from "@/types/database";

export interface PosPaymentTenderInput {
  method: PosPaymentMethod;
  amountLkr: number;
  referenceNote?: string;
  isVerified?: boolean; // For Bank Transfer/LANKAQR, default true if cashier confirms in person
}

export interface PosCheckoutItemInput {
  serviceId?: string;
  name: string;
  priceLkr: number;
  quantity?: number;
}

export interface ProcessPosCheckoutInput {
  bookingId?: string;
  membershipId?: string;
  customerId?: string;
  customerName?: string;
  customerPhone?: string;
  items: PosCheckoutItemInput[];
  payments: PosPaymentTenderInput[];
  staffId?: string;
  staffName: string;
  notes?: string;
  allowOverpayment?: boolean;
}

export interface BookingPaymentBalanceResult {
  bookingId: string;
  totalPriceLkr: number;
  depositRequiredLkr: number;
  totalPaidLkr: number;
  balanceDueLkr: number;
  status: "unpaid" | "deposit_paid" | "partially_paid" | "fully_paid" | "overpaid";
  receipts: PosReceipt[];
}

export interface DailyPaymentReportResult {
  date: string;
  timezone: string;
  totalGrossLkr: number;
  totalRefundsLkr: number;
  netSettledLkr: number;
  cashDrawerExpectedLkr: number;
  totalTransactionsCount: number;
  breakdownByMethod: {
    cash: number;
    card_pos: number;
    lanka_qr: number;
    bank_transfer: number;
    payhere: number;
  };
  receipts: Array<{
    id: string;
    receiptNumber: string;
    createdAt: string;
    staffName: string;
    totalTenderedLkr: number;
    changeReturnedLkr: number;
    netAmountLkr: number;
    methods: PosPaymentMethod[];
  }>;
}

// In-memory fallback stores for test and unconfigured environments
export const memoryReceipts: PosReceipt[] = [];
export const memoryPaymentEntries: PosPaymentEntry[] = [];
export const memoryRefunds: RefundRecord[] = [];

export function resetMemoryPosDataForTesting(): void {
  memoryReceipts.length = 0;
  memoryPaymentEntries.length = 0;
  memoryRefunds.length = 0;
}

/**
 * Generates an official RUKA BARBER receipt number: RK-REC-YYMMDD-XXXXXX
 */
export function generateReceiptNumber(date = new Date()): string {
  const parts = getColomboParts(date);
  const yy = String(parts.year).slice(-2);
  const mm = String(parts.month).padStart(2, "0");
  const dd = String(parts.day).padStart(2, "0");
  const hex = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `RK-REC-${yy}${mm}${dd}-${hex}`;
}

/**
 * Generates an official refund record number: RK-REF-YYMMDD-XXXXXX
 */
export function generateRefundNumber(date = new Date()): string {
  const parts = getColomboParts(date);
  const yy = String(parts.year).slice(-2);
  const mm = String(parts.month).padStart(2, "0");
  const dd = String(parts.day).padStart(2, "0");
  const hex = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `RK-REF-${yy}${mm}${dd}-${hex}`;
}

/**
 * Computes authoritative outstanding balance and deposit status for a booking.
 */
export async function getBookingPaymentBalance(
  bookingId: string
): Promise<BookingPaymentBalanceResult> {
  // 1. Locate booking
  let totalPriceLkr = 0;

  if (process.env.SUPABASE_SERVICE_ROLE_KEY && process.env.NEXT_PUBLIC_SUPABASE_URL) {
    try {
      const supabase = getSupabaseAdminClient();
      const { data: bData } = await supabase
        .from("bookings")
        .select("id, total_price_lkr")
        .eq("id", bookingId)
        .single();
      if (bData) {
        totalPriceLkr = (bData as unknown as { total_price_lkr: number }).total_price_lkr;
      }
    } catch {
      // Fallback to mock store
    }
  }

  if (totalPriceLkr === 0) {
    const mockB = MOCK_BOOKINGS_STORE.find((b) => b.id === bookingId);
    if (mockB) {
      totalPriceLkr = mockB.total_price_lkr;
    }
  }

  // Standard deposit requirement: 1,500 LKR or full price if less
  const depositRequiredLkr = Math.min(1500, totalPriceLkr);

  // 2. Aggregate settled payments linked to this booking
  const receiptsForBooking = memoryReceipts.filter(
    (r) => r.booking_id === bookingId && r.status !== "voided"
  );

  let totalPaidLkr = 0;
  for (const r of receiptsForBooking) {
    const entries = memoryPaymentEntries.filter(
      (e) => e.receipt_id === r.id && e.verification_status === "verified"
    );
    const sumTendered = entries.reduce((acc, curr) => acc + curr.amount_lkr, 0);
    // Net paid from this receipt (excluding returned cash change)
    const netReceipt = Math.max(0, sumTendered - r.change_returned_lkr);
    totalPaidLkr += netReceipt;
  }

  const balanceDueLkr = Math.max(0, totalPriceLkr - totalPaidLkr);

  let status: BookingPaymentBalanceResult["status"] = "unpaid";
  if (totalPaidLkr >= totalPriceLkr && totalPriceLkr > 0) {
    status = totalPaidLkr > totalPriceLkr ? "overpaid" : "fully_paid";
  } else if (totalPaidLkr >= depositRequiredLkr && depositRequiredLkr > 0) {
    status = "deposit_paid";
  } else if (totalPaidLkr > 0) {
    status = "partially_paid";
  }

  return {
    bookingId,
    totalPriceLkr,
    depositRequiredLkr,
    totalPaidLkr,
    balanceDueLkr,
    status,
    receipts: receiptsForBooking,
  };
}

/**
 * Authoritatively executes a POS checkout transaction supporting cash, card, LANKAQR,
 * bank transfer, and split tender methods with change calculation and audit trails.
 */
export async function processPosCheckout(
  input: ProcessPosCheckoutInput
): Promise<{ receipt: PosReceipt; entries: PosPaymentEntry[] }> {
  if (!input.staffName || input.staffName.trim() === "") {
    throw new Error("Staff cashier name is required for POS payment attribution.");
  }

  if (!input.payments || input.payments.length === 0) {
    throw new Error("At least one payment tender must be provided for POS checkout.");
  }

  // 1. Calculate total due from items or booking
  let totalDueLkr = 0;
  if (input.items && input.items.length > 0) {
    totalDueLkr = input.items.reduce((acc, curr) => {
      const qty = curr.quantity && curr.quantity > 0 ? curr.quantity : 1;
      return acc + curr.priceLkr * qty;
    }, 0);
  } else if (input.bookingId) {
    const balance = await getBookingPaymentBalance(input.bookingId);
    totalDueLkr = balance.balanceDueLkr;
  }

  if (totalDueLkr <= 0) {
    throw new Error("Checkout total due must be greater than zero LKR.");
  }

  // 2. Validate tenders
  let totalTenderedLkr = 0;
  let nonCashTenderedLkr = 0;
  let cashTenderedLkr = 0;

  for (const p of input.payments) {
    if (p.amountLkr <= 0 || !Number.isInteger(p.amountLkr)) {
      throw new Error(`Invalid payment amount: ${p.amountLkr}. Amounts must be positive whole rupees.`);
    }
    totalTenderedLkr += p.amountLkr;
    if (p.method === "cash") {
      cashTenderedLkr += p.amountLkr;
    } else {
      nonCashTenderedLkr += p.amountLkr;
    }
  }

  // 3. Underpayment and Overpayment validation
  if (totalTenderedLkr < totalDueLkr) {
    // If partial payment / deposit on booking, that's allowed!
    // But if items checkout without booking, tender must meet total due
    if (!input.bookingId && !input.membershipId) {
      throw new Error(
        `Insufficient tender: ${totalTenderedLkr} LKR tendered, but ${totalDueLkr} LKR is due.`
      );
    }
  }

  // Check overpayment on non-cash
  if (nonCashTenderedLkr > totalDueLkr && !input.allowOverpayment) {
    throw new Error(
      `Electronic/card tenders (${nonCashTenderedLkr} LKR) exceed the amount due (${totalDueLkr} LKR). Overpayment is not allowed without an explicit manager override.`
    );
  }

  // Calculate change returned
  let changeReturnedLkr = 0;
  if (totalTenderedLkr > totalDueLkr) {
    // Change can only be returned from cash tendered
    const potentialChange = totalTenderedLkr - totalDueLkr;
    if (potentialChange > cashTenderedLkr && !input.allowOverpayment) {
      throw new Error(
        `Change of ${potentialChange} LKR exceeds cash tendered (${cashTenderedLkr} LKR).`
      );
    }
    changeReturnedLkr = potentialChange;
  }

  // 4. Duplicate reference guard for bank transfer / card auth codes
  for (const p of input.payments) {
    if (p.referenceNote && p.referenceNote.trim() !== "") {
      const ref = p.referenceNote.trim();
      const duplicate = memoryPaymentEntries.find(
        (e) => e.reference_note === ref && e.verification_status !== "rejected"
      );
      if (duplicate) {
        throw new Error(
          `A payment with reference "${ref}" has already been recorded (Receipt ID: ${duplicate.receipt_id}). Duplicate submission rejected.`
        );
      }
    }
  }

  // 5. Create POS Receipt
  const receiptId = `rec_${crypto.randomBytes(8).toString("hex")}`;
  const receiptNumber = generateReceiptNumber();
  const nowIso = new Date().toISOString();

  const receipt: PosReceipt = {
    id: receiptId,
    receipt_number: receiptNumber,
    booking_id: input.bookingId || null,
    customer_id: input.customerId || null,
    membership_id: input.membershipId || null,
    staff_id: input.staffId || null,
    staff_name: input.staffName,
    total_due_lkr: totalDueLkr,
    total_tendered_lkr: totalTenderedLkr,
    change_returned_lkr: changeReturnedLkr,
    status: "issued",
    items_breakdown: input.items as unknown as Json,
    notes: input.notes || null,
    created_at: nowIso,
  };

  // 6. Create Payment Entries
  const createdEntries: PosPaymentEntry[] = [];
  for (const p of input.payments) {
    const entryId = `entry_${crypto.randomBytes(8).toString("hex")}`;
    // Unverified slips / remote transfers with isVerified: false start in pending_verification
    const verificationStatus: VerificationStatus =
      p.isVerified === false ? "pending_verification" : "verified";

    const entry: PosPaymentEntry = {
      id: entryId,
      receipt_id: receiptId,
      payment_method: p.method,
      amount_lkr: p.amountLkr,
      reference_note: p.referenceNote || null,
      verification_status: verificationStatus,
      verified_by: verificationStatus === "verified" ? input.staffId || null : null,
      verified_at: verificationStatus === "verified" ? nowIso : null,
      created_at: nowIso,
    };

    memoryPaymentEntries.push(entry);
    createdEntries.push(entry);
  }

  memoryReceipts.push(receipt);

  // 7. Downstream side-effects: membership activation
  if (input.membershipId) {
    const verifiedSum = createdEntries
      .filter((e) => e.verification_status === "verified")
      .reduce((sum, e) => sum + e.amount_lkr, 0);

    if (verifiedSum >= totalDueLkr) {
      const primaryMethod = input.payments[0]?.method || "cash";
      await activateMembership({
        membershipId: input.membershipId,
        paymentMethod: primaryMethod,
        paymentId: receiptNumber,
        actorId: input.staffId || "staff_pos",
        actorType: "staff",
      });
    }
  }

  return { receipt, entries: createdEntries };
}

/**
 * Staff verification action for pending LANKAQR or Bank Transfer payments.
 */
export async function verifyTransferPayment(input: {
  entryId: string;
  verifiedBy: string;
  status: "verified" | "rejected";
  note?: string;
}): Promise<PosPaymentEntry> {
  const entry = memoryPaymentEntries.find((e) => e.id === input.entryId);
  if (!entry) {
    throw new Error(`Payment entry with ID "${input.entryId}" not found.`);
  }

  if (entry.verification_status === "verified") {
    return entry; // Idempotent
  }

  entry.verification_status = input.status;
  entry.verified_by = input.verifiedBy;
  entry.verified_at = new Date().toISOString();
  if (input.note) {
    entry.reference_note = `${entry.reference_note ? entry.reference_note + " | " : ""}${input.note}`;
  }

  // If receipt is tied to a membership and now fully verified, activate
  const receipt = memoryReceipts.find((r) => r.id === entry.receipt_id);
  if (receipt && receipt.membership_id && input.status === "verified") {
    const allEntries = memoryPaymentEntries.filter((e) => e.receipt_id === receipt.id);
    const verifiedSum = allEntries
      .filter((e) => e.verification_status === "verified")
      .reduce((sum, e) => sum + e.amount_lkr, 0);

    if (verifiedSum >= receipt.total_due_lkr) {
      await activateMembership({
        membershipId: receipt.membership_id,
        paymentMethod: "bank_transfer",
        paymentId: receipt.receipt_number,
        actorId: input.verifiedBy,
        actorType: "staff",
      });
    }
  }

  return entry;
}

/**
 * Records and processes a refund with mandatory reason and staff actor attribution.
 * Strictly maintains records and prevents refunds exceeding the paid balance.
 */
export async function createRefundRecord(input: {
  receiptId?: string;
  bookingId?: string;
  amountLkr: number;
  reason: string;
  refundMethod: RefundMethod;
  requestedBy: string;
  approvedBy?: string;
  processImmediately?: boolean;
}): Promise<RefundRecord> {
  if (!input.reason || input.reason.trim() === "") {
    throw new Error("A clear explanatory reason is mandatory to create or process a refund.");
  }

  if (input.amountLkr <= 0 || !Number.isInteger(input.amountLkr)) {
    throw new Error("Refund amount must be a positive whole rupee integer.");
  }

  let maxRefundableLkr = Infinity;
  let receipt: PosReceipt | undefined;

  if (input.receiptId) {
    receipt = memoryReceipts.find((r) => r.id === input.receiptId);
    if (!receipt) {
      throw new Error(`POS Receipt with ID "${input.receiptId}" not found.`);
    }

    // Sum previous processed refunds on this receipt
    const priorRefunds = memoryRefunds
      .filter((rf) => rf.receipt_id === input.receiptId && rf.status === "processed")
      .reduce((sum, rf) => sum + rf.amount_lkr, 0);

    const netPaidOnReceipt = receipt.total_tendered_lkr - receipt.change_returned_lkr;
    maxRefundableLkr = Math.max(0, netPaidOnReceipt - priorRefunds);

    if (input.amountLkr > maxRefundableLkr) {
      throw new Error(
        `Requested refund (${input.amountLkr} LKR) exceeds remaining refundable balance (${maxRefundableLkr} LKR) on receipt ${receipt.receipt_number}.`
      );
    }
  }

  const refundId = `ref_${crypto.randomBytes(8).toString("hex")}`;
  const refundNumber = generateRefundNumber();
  const nowIso = new Date().toISOString();

  const isProcessed = Boolean(input.processImmediately && input.approvedBy);
  const status: RefundStatus = isProcessed ? "processed" : "requested";

  const record: RefundRecord = {
    id: refundId,
    receipt_id: input.receiptId || null,
    booking_id: input.bookingId || null,
    refund_number: refundNumber,
    amount_lkr: input.amountLkr,
    reason: input.reason.trim(),
    refund_method: input.refundMethod,
    status,
    requested_by: input.requestedBy,
    approved_by: input.approvedBy || null,
    processed_by: isProcessed ? input.approvedBy || null : null,
    processed_at: isProcessed ? nowIso : null,
    created_at: nowIso,
  };

  memoryRefunds.push(record);

  // Update receipt status
  if (receipt && isProcessed) {
    const totalRefundedNow = memoryRefunds
      .filter((rf) => rf.receipt_id === receipt.id && rf.status === "processed")
      .reduce((sum, rf) => sum + rf.amount_lkr, 0);

    const netPaid = receipt.total_tendered_lkr - receipt.change_returned_lkr;
    const newStatus: PosReceiptStatus =
      totalRefundedNow >= netPaid ? "refunded" : "partially_refunded";
    receipt.status = newStatus;
  }

  return record;
}

/**
 * Generates an auditable daily payment report in Asia/Colombo timezone.
 * Explicitly groups by payment timestamp, distinguishing payment date from booking/service date.
 */
export async function getDailyPaymentReport(
  dateIsoString: string,
  timezone = "Asia/Colombo"
): Promise<DailyPaymentReportResult> {
  // Target date YYYY-MM-DD
  const targetDateStr = (dateIsoString || "").split("T")[0] || "";

  const breakdownByMethod = {
    cash: 0,
    card_pos: 0,
    lanka_qr: 0,
    bank_transfer: 0,
    payhere: 0,
  };

  const receiptsList: DailyPaymentReportResult["receipts"] = [];

  // Filter receipts created on this calendar day in Asia/Colombo
  for (const r of memoryReceipts) {
    if (r.status === "voided") continue;

    const parts = getColomboParts(new Date(r.created_at));
    const receiptDateStr = `${parts.year}-${String(parts.month).padStart(2, "0")}-${String(parts.day).padStart(2, "0")}`;

    if (receiptDateStr === targetDateStr) {
      const entries = memoryPaymentEntries.filter(
        (e) => e.receipt_id === r.id && e.verification_status === "verified"
      );

      const methods = Array.from(new Set(entries.map((e) => e.payment_method)));
      const tendered = entries.reduce((sum, e) => sum + e.amount_lkr, 0);
      const net = Math.max(0, tendered - r.change_returned_lkr);

      for (const e of entries) {
        if (e.payment_method in breakdownByMethod) {
          // If cash, deduct change returned from cash breakdown
          if (e.payment_method === "cash") {
            breakdownByMethod.cash += Math.max(0, e.amount_lkr - r.change_returned_lkr);
          } else {
            breakdownByMethod[e.payment_method] += e.amount_lkr;
          }
        }
      }

      receiptsList.push({
        id: r.id,
        receiptNumber: r.receipt_number,
        createdAt: r.created_at,
        staffName: r.staff_name,
        totalTenderedLkr: r.total_tendered_lkr,
        changeReturnedLkr: r.change_returned_lkr,
        netAmountLkr: net,
        methods,
      });
    }
  }

  const totalGrossLkr = Object.values(breakdownByMethod).reduce((sum, v) => sum + v, 0);

  // Compute refunds processed on this date in Asia/Colombo
  let totalRefundsLkr = 0;
  let cashRefundsLkr = 0;

  for (const rf of memoryRefunds) {
    if (rf.status === "processed" && rf.processed_at) {
      const parts = getColomboParts(new Date(rf.processed_at));
      const refDateStr = `${parts.year}-${String(parts.month).padStart(2, "0")}-${String(parts.day).padStart(2, "0")}`;
      if (refDateStr === targetDateStr) {
        totalRefundsLkr += rf.amount_lkr;
        if (rf.refund_method === "cash") {
          cashRefundsLkr += rf.amount_lkr;
        }
      }
    }
  }

  const netSettledLkr = Math.max(0, totalGrossLkr - totalRefundsLkr);
  const cashDrawerExpectedLkr = Math.max(0, breakdownByMethod.cash - cashRefundsLkr);

  return {
    date: targetDateStr,
    timezone,
    totalGrossLkr,
    totalRefundsLkr,
    netSettledLkr,
    cashDrawerExpectedLkr,
    totalTransactionsCount: receiptsList.length,
    breakdownByMethod,
    receipts: receiptsList,
  };
}
