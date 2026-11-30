"use client";

import React, { useState } from "react";
import { formatLKR } from "@/lib/formatters";
import { PosReceiptModal } from "./pos-receipt-modal";
import type {
  PosReceipt,
  PosPaymentEntry,
  PosPaymentMethod,
  RefundMethod,
} from "@/types/database";

interface TenderState {
  method: PosPaymentMethod;
  amountLkr: number;
  referenceNote: string;
}

interface PosCheckoutProps {
  initialReport?: {
    date: string;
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
  };
}

export function PosCheckout({ initialReport }: PosCheckoutProps) {
  const [activeTab, setActiveTab] = useState<"checkout" | "drawer" | "refunds">("checkout");

  // Checkout State
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [bookingId, setBookingId] = useState("");
  const [serviceName, setServiceName] = useState("Signature Haircut & Beard Grooming");
  const [amountDue, setAmountDue] = useState(3500);

  // Tenders state (Supports Split Tenders)
  const [tenders, setTenders] = useState<TenderState[]>([
    { method: "cash", amountLkr: 3500, referenceNote: "" },
  ]);

  const [staffCashier, setStaffCashier] = useState("Staff Receptionist");
  const [cashierNotes, setCashierNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Completed receipt for modal
  const [issuedReceipt, setIssuedReceipt] = useState<{
    receipt: PosReceipt;
    entries: PosPaymentEntry[];
  } | null>(null);

  // Daily Drawer State
  const [reportDate, setReportDate] = useState<string>(
    initialReport?.date || (new Date().toISOString().split("T")[0] as string)
  );
  const [dailyReport, setDailyReport] = useState(initialReport);
  const [isLoadingReport, setIsLoadingReport] = useState(false);

  // Refunds State
  const [refundReceiptNo, setRefundReceiptNo] = useState("");
  const [refundAmount, setRefundAmount] = useState<number>(0);
  const [refundReason, setRefundReason] = useState("");
  const [refundMethod, setRefundMethod] = useState<RefundMethod>("cash");
  const [isRefunding, setIsRefunding] = useState(false);

  // Calculations
  const totalTendered = tenders.reduce((acc, t) => acc + (t.amountLkr || 0), 0);
  const changeToReturn = Math.max(0, totalTendered - amountDue);

  const handleTenderChange = <K extends keyof TenderState>(
    index: number,
    field: K,
    val: TenderState[K]
  ) => {
    setTenders((prev) =>
      prev.map((t, idx) => (idx === index ? { ...t, [field]: val } : t))
    );
  };

  const addTenderSplit = () => {
    const remaining = Math.max(0, amountDue - totalTendered);
    setTenders((prev) => [
      ...prev,
      { method: "card_pos", amountLkr: remaining, referenceNote: "" },
    ]);
  };

  const removeTenderSplit = (index: number) => {
    if (tenders.length <= 1) return;
    setTenders((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleQuickCash = (amount: number) => {
    if (tenders.length === 1 && tenders[0]?.method === "cash") {
      setTenders([{ method: "cash", amountLkr: amount, referenceNote: "" }]);
    }
  };

  const handleProcessCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage(null);

    try {
      const res = await fetch("/api/admin/pos/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingId: bookingId || undefined,
          customerName: customerName || undefined,
          customerPhone: customerPhone || undefined,
          items: [{ name: serviceName, priceLkr: amountDue, quantity: 1 }],
          payments: tenders.map((t) => ({
            method: t.method,
            amountLkr: t.amountLkr,
            referenceNote: t.referenceNote || undefined,
          })),
          staffName: staffCashier,
          notes: cashierNotes || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "POS checkout failed.");
      }

      setIssuedReceipt({ receipt: data.receipt, entries: data.entries });
      setMessage({ type: "success", text: `Payment confirmed! Receipt ${data.receipt.receipt_number} issued.` });
      // Reset form
      setBookingId("");
      setCustomerName("");
      setCustomerPhone("");
      setCashierNotes("");
    } catch (err: unknown) {
      const errText = err instanceof Error ? err.message : "Checkout error.";
      setMessage({ type: "error", text: errText });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFetchReport = async (dateStr: string) => {
    setIsLoadingReport(true);
    try {
      const res = await fetch(`/api/admin/pos/daily-report?date=${dateStr}`);
      const data = await res.json();
      if (data.success && data.report) {
        setDailyReport(data.report);
      }
    } catch (err) {
      console.error("Failed to load daily report:", err);
    } finally {
      setIsLoadingReport(false);
    }
  };

  const handleProcessRefund = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsRefunding(true);
    setMessage(null);

    try {
      const res = await fetch("/api/admin/pos/refund", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          receiptId: refundReceiptNo || undefined,
          amountLkr: refundAmount,
          reason: refundReason,
          refundMethod,
          processImmediately: true,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Refund processing failed.");
      }

      setMessage({
        type: "success",
        text: `Refund record ${data.refund.refund_number} processed (${formatLKR(refundAmount)} via ${refundMethod}).`,
      });
      setRefundAmount(0);
      setRefundReason("");
      setRefundReceiptNo("");
    } catch (err: unknown) {
      const errText = err instanceof Error ? err.message : "Failed to record refund.";
      setMessage({ type: "error", text: errText });
    } finally {
      setIsRefunding(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Navigation Tabs */}
      <div className="flex border-b border-stone-800 gap-4">
        <button
          onClick={() => setActiveTab("checkout")}
          className={`py-3 px-4 font-semibold text-sm border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === "checkout"
              ? "border-amber-500 text-amber-500"
              : "border-transparent text-stone-400 hover:text-stone-200"
          }`}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Point of Sale (Quick Pay)
        </button>

        <button
          onClick={() => {
            setActiveTab("drawer");
            if (!dailyReport) handleFetchReport(reportDate);
          }}
          className={`py-3 px-4 font-semibold text-sm border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === "drawer"
              ? "border-amber-500 text-amber-500"
              : "border-transparent text-stone-400 hover:text-stone-200"
          }`}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          Daily Cash Drawer & Reconciliation
        </button>

        <button
          onClick={() => setActiveTab("refunds")}
          className={`py-3 px-4 font-semibold text-sm border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === "refunds"
              ? "border-amber-500 text-amber-500"
              : "border-transparent text-stone-400 hover:text-stone-200"
          }`}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
          </svg>
          Refund Records & Adjustments
        </button>
      </div>

      {/* Status Notifications */}
      {message && (
        <div
          className={`p-4 rounded-lg text-sm flex items-center justify-between ${
            message.type === "success"
              ? "bg-emerald-950/60 border border-emerald-600/40 text-emerald-300"
              : "bg-red-950/60 border border-red-600/40 text-red-300"
          }`}
        >
          <span>{message.text}</span>
          <button onClick={() => setMessage(null)} className="text-xs font-bold underline ml-4">
            Dismiss
          </button>
        </div>
      )}

      {/* TAB 1: POS CHECKOUT */}
      {activeTab === "checkout" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Order & Service Details */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-stone-900 border border-stone-800 rounded-xl p-6 space-y-4">
              <h3 className="text-base font-semibold text-amber-400 flex items-center gap-2">
                <span>1. Service / Basket Items</span>
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-stone-400 mb-1">Service / Item Name</label>
                  <input
                    type="text"
                    value={serviceName}
                    onChange={(e) => setServiceName(e.target.value)}
                    className="w-full bg-stone-950 border border-stone-800 rounded-lg px-3 py-2 text-sm text-stone-200 focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-stone-400 mb-1">Amount Due (LKR)</label>
                  <input
                    type="number"
                    value={amountDue}
                    onChange={(e) => {
                      const v = parseInt(e.target.value) || 0;
                      setAmountDue(v);
                      if (tenders.length === 1 && tenders[0]) {
                        setTenders([{ method: tenders[0].method, amountLkr: v, referenceNote: tenders[0].referenceNote }]);
                      }
                    }}
                    className="w-full bg-stone-950 border border-stone-800 rounded-lg px-3 py-2 text-sm text-stone-200 font-mono font-bold focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                <div>
                  <label className="block text-xs text-stone-400 mb-1">Customer Name (Optional)</label>
                  <input
                    type="text"
                    placeholder="Walk-in Guest"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full bg-stone-950 border border-stone-800 rounded-lg px-3 py-2 text-sm text-stone-200 focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-stone-400 mb-1">Phone Number (Optional)</label>
                  <input
                    type="text"
                    placeholder="077 123 4567"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full bg-stone-950 border border-stone-800 rounded-lg px-3 py-2 text-sm text-stone-200 focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-stone-400 mb-1">Booking ID (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. bk_12345"
                    value={bookingId}
                    onChange={(e) => setBookingId(e.target.value)}
                    className="w-full bg-stone-950 border border-stone-800 rounded-lg px-3 py-2 text-sm text-stone-200 font-mono focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>
            </div>

            {/* Payment Tenders & Split Breakdown */}
            <div className="bg-stone-900 border border-stone-800 rounded-xl p-6 space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-base font-semibold text-amber-400">2. Payment Tenders & Splits</h3>
                <button
                  type="button"
                  onClick={addTenderSplit}
                  className="text-xs text-amber-400 hover:text-amber-300 font-medium flex items-center gap-1"
                >
                  + Add Split Payment
                </button>
              </div>

              <div className="space-y-3">
                {tenders.map((tender, idx) => (
                  <div
                    key={idx}
                    className="p-3 bg-stone-950/80 border border-stone-800/80 rounded-lg flex flex-wrap gap-3 items-center"
                  >
                    <div className="w-40">
                      <label className="block text-[11px] text-stone-500 mb-1">Method</label>
                      <select
                        value={tender.method}
                        onChange={(e) =>
                          handleTenderChange(idx, "method", e.target.value as PosPaymentMethod)
                        }
                        className="w-full bg-stone-900 border border-stone-800 rounded px-2.5 py-1.5 text-xs text-stone-200 focus:outline-none focus:border-amber-500"
                      >
                        <option value="cash">Cash Tender</option>
                        <option value="card_pos">Card POS Terminal</option>
                        <option value="lanka_qr">LANKAQR Mobile Pay</option>
                        <option value="bank_transfer">Bank Transfer (Verified)</option>
                        <option value="payhere">PayHere Online</option>
                      </select>
                    </div>

                    <div className="w-36">
                      <label className="block text-[11px] text-stone-500 mb-1">Tendered (LKR)</label>
                      <input
                        type="number"
                        value={tender.amountLkr}
                        onChange={(e) =>
                          handleTenderChange(idx, "amountLkr", parseInt(e.target.value) || 0)
                        }
                        className="w-full bg-stone-900 border border-stone-800 rounded px-2.5 py-1.5 text-xs text-stone-200 font-mono font-semibold focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div className="flex-1 min-w-[140px]">
                      <label className="block text-[11px] text-stone-500 mb-1">
                        Reference / Terminal Auth Code
                      </label>
                      <input
                        type="text"
                        placeholder="Auth code / slip reference"
                        value={tender.referenceNote}
                        onChange={(e) => handleTenderChange(idx, "referenceNote", e.target.value)}
                        className="w-full bg-stone-900 border border-stone-800 rounded px-2.5 py-1.5 text-xs text-stone-200 focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    {tenders.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeTenderSplit(idx)}
                        className="text-stone-500 hover:text-red-400 p-1.5 mt-4"
                        title="Remove Split"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {/* Quick Cash Buttons */}
              {tenders.length === 1 && tenders[0]?.method === "cash" && (
                <div className="pt-2">
                  <span className="text-xs text-stone-500 block mb-2">Quick Cash Tender:</span>
                  <div className="flex flex-wrap gap-2">
                    {[amountDue, 1000, 2000, 5000, 10000].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => handleQuickCash(amt)}
                        className="px-3 py-1.5 bg-stone-800 hover:bg-stone-700 text-stone-300 rounded text-xs font-mono font-medium transition-colors"
                      >
                        {formatLKR(amt)}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Cashier Attribution & Notes */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-stone-800">
                <div>
                  <label className="block text-xs text-stone-400 mb-1">Cashier Staff Name</label>
                  <input
                    type="text"
                    value={staffCashier}
                    onChange={(e) => setStaffCashier(e.target.value)}
                    className="w-full bg-stone-950 border border-stone-800 rounded-lg px-3 py-2 text-sm text-stone-200 focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-stone-400 mb-1">Notes / Special Instructions</label>
                  <input
                    type="text"
                    placeholder="e.g. VIP guest, preferred barber"
                    value={cashierNotes}
                    onChange={(e) => setCashierNotes(e.target.value)}
                    className="w-full bg-stone-950 border border-stone-800 rounded-lg px-3 py-2 text-sm text-stone-200 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Checkout Summary & Complete Action */}
          <div className="space-y-6">
            <div className="bg-stone-900 border border-stone-800 rounded-xl p-6 space-y-5 sticky top-6">
              <h3 className="text-lg font-bold text-stone-100 font-serif">Order Summary</h3>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-stone-400">
                  <span>Total Amount Due:</span>
                  <span className="font-bold text-stone-100 font-mono">{formatLKR(amountDue)}</span>
                </div>

                <div className="flex justify-between text-stone-400">
                  <span>Total Tendered:</span>
                  <span className="font-semibold text-stone-200 font-mono">
                    {formatLKR(totalTendered)}
                  </span>
                </div>

                {changeToReturn > 0 ? (
                  <div className="flex justify-between text-emerald-400 font-bold bg-emerald-950/40 border border-emerald-600/30 p-2.5 rounded-lg font-mono">
                    <span>Change to Return:</span>
                    <span>{formatLKR(changeToReturn)}</span>
                  </div>
                ) : totalTendered < amountDue ? (
                  <div className="flex justify-between text-amber-400 font-semibold bg-amber-950/40 border border-amber-600/30 p-2.5 rounded-lg text-xs">
                    <span>Deposit / Partial Payment:</span>
                    <span>{formatLKR(amountDue - totalTendered)} remaining</span>
                  </div>
                ) : null}
              </div>

              <button
                type="button"
                onClick={handleProcessCheckout}
                disabled={isSubmitting || totalTendered <= 0}
                className="w-full py-3 px-4 bg-amber-600 hover:bg-amber-500 disabled:bg-stone-800 disabled:text-stone-600 text-stone-950 font-bold rounded-lg transition-colors flex items-center justify-center gap-2 shadow-lg shadow-amber-950/50"
              >
                {isSubmitting ? (
                  "Processing Payment..."
                ) : (
                  <>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    Confirm & Issue Receipt
                  </>
                )}
              </button>

              <div className="text-[11px] text-stone-500 space-y-1">
                <p>• Settlement recorded in Asia/Colombo time.</p>
                <p>• Issues authoritative printable receipt with official QR reference.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: DAILY CASH DRAWER & RECONCILIATION */}
      {activeTab === "drawer" && (
        <div className="space-y-6">
          {/* Date Picker Header */}
          <div className="bg-stone-900 border border-stone-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="text-sm font-semibold text-stone-300">Reconciliation Date:</span>
              <input
                type="date"
                value={reportDate}
                onChange={(e) => {
                  setReportDate(e.target.value);
                  handleFetchReport(e.target.value);
                }}
                className="bg-stone-950 border border-stone-800 rounded px-3 py-1.5 text-sm text-stone-200 focus:outline-none focus:border-amber-500"
              />
              <button
                onClick={() => handleFetchReport(reportDate)}
                disabled={isLoadingReport}
                className="text-xs py-1.5 px-3 bg-stone-800 hover:bg-stone-700 text-stone-300 rounded font-medium transition-colors"
              >
                {isLoadingReport ? "Refreshing..." : "Refresh"}
              </button>
            </div>
            <div className="text-xs text-stone-500 font-mono">Timezone: Asia/Colombo</div>
          </div>

          {dailyReport && (
            <>
              {/* Financial Metric Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                <div className="bg-stone-900 border border-stone-800 p-4 rounded-xl">
                  <span className="text-xs text-stone-400 block mb-1">Total Gross Settled</span>
                  <span className="text-xl font-bold font-mono text-stone-100">
                    {formatLKR(dailyReport.totalGrossLkr)}
                  </span>
                </div>

                <div className="bg-stone-900 border border-emerald-800/40 p-4 rounded-xl">
                  <span className="text-xs text-emerald-400 block mb-1">Cash Drawer Expected</span>
                  <span className="text-xl font-bold font-mono text-emerald-300">
                    {formatLKR(dailyReport.cashDrawerExpectedLkr)}
                  </span>
                </div>

                <div className="bg-stone-900 border border-stone-800 p-4 rounded-xl">
                  <span className="text-xs text-stone-400 block mb-1">Card POS Terminals</span>
                  <span className="text-xl font-bold font-mono text-stone-200">
                    {formatLKR(dailyReport.breakdownByMethod.card_pos)}
                  </span>
                </div>

                <div className="bg-stone-900 border border-stone-800 p-4 rounded-xl">
                  <span className="text-xs text-stone-400 block mb-1">LANKAQR Mobile</span>
                  <span className="text-xl font-bold font-mono text-stone-200">
                    {formatLKR(dailyReport.breakdownByMethod.lanka_qr)}
                  </span>
                </div>

                <div className="bg-stone-900 border border-stone-800 p-4 rounded-xl">
                  <span className="text-xs text-stone-400 block mb-1">Bank Transfers</span>
                  <span className="text-xl font-bold font-mono text-stone-200">
                    {formatLKR(dailyReport.breakdownByMethod.bank_transfer)}
                  </span>
                </div>

                <div className="bg-stone-900 border border-red-800/40 p-4 rounded-xl">
                  <span className="text-xs text-red-400 block mb-1">Processed Refunds</span>
                  <span className="text-xl font-bold font-mono text-red-300">
                    {formatLKR(dailyReport.totalRefundsLkr)}
                  </span>
                </div>
              </div>

              {/* Transactions Table */}
              <div className="bg-stone-900 border border-stone-800 rounded-xl overflow-hidden">
                <div className="p-4 border-b border-stone-800 flex justify-between items-center">
                  <h4 className="font-semibold text-stone-200 text-sm">
                    Settled Transactions ({dailyReport.totalTransactionsCount})
                  </h4>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-stone-950/80 text-stone-400 uppercase text-[10px] tracking-wider border-b border-stone-800">
                      <tr>
                        <th className="py-3 px-4">Receipt No</th>
                        <th className="py-3 px-4">Time (Colombo)</th>
                        <th className="py-3 px-4">Cashier</th>
                        <th className="py-3 px-4">Methods</th>
                        <th className="py-3 px-4">Tendered</th>
                        <th className="py-3 px-4">Change</th>
                        <th className="py-3 px-4 text-right">Net Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-800/60 font-mono">
                      {dailyReport.receipts.length > 0 ? (
                        dailyReport.receipts.map((r) => (
                          <tr key={r.id} className="hover:bg-stone-800/40">
                            <td className="py-3 px-4 font-bold text-amber-400">{r.receiptNumber}</td>
                            <td className="py-3 px-4 text-stone-400">
                              {new Date(r.createdAt).toLocaleTimeString("en-GB", {
                                timeZone: "Asia/Colombo",
                              })}
                            </td>
                            <td className="py-3 px-4 text-stone-300 font-sans">{r.staffName}</td>
                            <td className="py-3 px-4 text-stone-300 capitalize font-sans">
                              {r.methods.map((m) => m.replace("_", " ")).join(", ")}
                            </td>
                            <td className="py-3 px-4 text-stone-300">
                              {formatLKR(r.totalTenderedLkr)}
                            </td>
                            <td className="py-3 px-4 text-stone-400">
                              {r.changeReturnedLkr > 0 ? formatLKR(r.changeReturnedLkr) : "—"}
                            </td>
                            <td className="py-3 px-4 text-right font-bold text-stone-100">
                              {formatLKR(r.netAmountLkr)}
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={7} className="py-8 text-center text-stone-500 font-sans">
                            No POS transactions recorded for {dailyReport.date}.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* TAB 3: REFUNDS & ADJUSTMENTS */}
      {activeTab === "refunds" && (
        <div className="bg-stone-900 border border-stone-800 rounded-xl p-6 max-w-xl mx-auto space-y-5">
          <h3 className="text-base font-bold text-amber-400">Record Offline Refund / Adjustment</h3>
          <p className="text-xs text-stone-400">
            Authoritative refund logging with mandatory explanatory reason and actor attribution. Gateway
            API refunds are strictly governed by policy; offline voids/returns are logged here.
          </p>

          <form onSubmit={handleProcessRefund} className="space-y-4">
            <div>
              <label className="block text-xs text-stone-400 mb-1">
                Receipt Number or ID (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. RK-REC-261130-1A2B3C"
                value={refundReceiptNo}
                onChange={(e) => setRefundReceiptNo(e.target.value)}
                className="w-full bg-stone-950 border border-stone-800 rounded-lg px-3 py-2 text-sm text-stone-200 font-mono focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-stone-400 mb-1">Refund Amount (LKR) *</label>
                <input
                  type="number"
                  required
                  min={1}
                  value={refundAmount || ""}
                  onChange={(e) => setRefundAmount(parseInt(e.target.value) || 0)}
                  className="w-full bg-stone-950 border border-stone-800 rounded-lg px-3 py-2 text-sm text-stone-200 font-mono font-bold focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs text-stone-400 mb-1">Refund Method *</label>
                <select
                  value={refundMethod}
                  onChange={(e) => setRefundMethod(e.target.value as RefundMethod)}
                  className="w-full bg-stone-950 border border-stone-800 rounded-lg px-3 py-2 text-sm text-stone-200 focus:outline-none focus:border-amber-500"
                >
                  <option value="cash">Cash Out of Drawer</option>
                  <option value="card_reversal">Card POS Reversal / Void</option>
                  <option value="bank_transfer">Direct Bank Transfer</option>
                  <option value="store_credit">Store Credit</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs text-stone-400 mb-1">
                Mandatory Reason Note (Required) *
              </label>
              <textarea
                required
                rows={3}
                placeholder="State reason (e.g. customer service adjustment, cancellation > 2h, service dissatisfaction waiver)..."
                value={refundReason}
                onChange={(e) => setRefundReason(e.target.value)}
                className="w-full bg-stone-950 border border-stone-800 rounded-lg px-3 py-2 text-sm text-stone-200 focus:outline-none focus:border-amber-500"
              />
            </div>

            <button
              type="submit"
              disabled={isRefunding || refundAmount <= 0 || !refundReason.trim()}
              className="w-full py-2.5 px-4 bg-red-600 hover:bg-red-500 disabled:bg-stone-800 disabled:text-stone-600 text-stone-100 font-bold rounded-lg transition-colors text-sm"
            >
              {isRefunding ? "Processing Refund..." : "Approve & Log Refund"}
            </button>
          </form>
        </div>
      )}

      {/* Receipt Modal */}
      {issuedReceipt && (
        <PosReceiptModal
          receipt={issuedReceipt.receipt}
          entries={issuedReceipt.entries}
          customerName={customerName}
          customerPhone={customerPhone}
          onClose={() => setIssuedReceipt(null)}
        />
      )}
    </div>
  );
}
