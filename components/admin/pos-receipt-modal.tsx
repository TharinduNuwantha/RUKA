"use client";

import React, { useRef } from "react";
import { formatLKR } from "@/lib/formatters";
import type { PosReceipt, PosPaymentEntry } from "@/types/database";

interface PosReceiptModalProps {
  receipt: PosReceipt;
  entries?: PosPaymentEntry[];
  customerName?: string;
  customerPhone?: string;
  onClose: () => void;
}

export function PosReceiptModal({
  receipt,
  entries = [],
  customerName,
  customerPhone,
  onClose,
}: PosReceiptModalProps) {
  const receiptRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    window.print();
  };

  const items = Array.isArray(receipt.items_breakdown)
    ? (receipt.items_breakdown as Array<{ name: string; priceLkr: number; quantity?: number }>)
    : [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-stone-900 border border-amber-600/30 rounded-xl max-w-md w-full shadow-2xl p-6 text-stone-200">
        {/* Printable Area */}
        <div
          ref={receiptRef}
          className="print-container bg-white text-stone-900 p-6 rounded-lg font-mono text-sm shadow-inner"
        >
          {/* Receipt Header */}
          <div className="text-center border-b border-dashed border-stone-300 pb-4 mb-4">
            <h2 className="text-xl font-bold tracking-widest uppercase text-stone-950 font-serif">
              RUKA BARBER
            </h2>
            <p className="text-xs text-stone-600 mt-1">Authentic Grooming & Men&apos;s Salon</p>
            <p className="text-xs text-stone-500">45 Galle Road, Colombo 03, Sri Lanka</p>
            <p className="text-xs text-stone-500">Tel: +94 11 234 5678</p>
          </div>

          {/* Receipt Meta */}
          <div className="text-xs space-y-1 mb-4 border-b border-dashed border-stone-300 pb-3">
            <div className="flex justify-between">
              <span className="text-stone-500">Receipt No:</span>
              <span className="font-bold text-stone-900">{receipt.receipt_number}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-500">Date/Time:</span>
              <span>{new Date(receipt.created_at).toLocaleString("en-GB", { timeZone: "Asia/Colombo" })}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-500">Cashier:</span>
              <span>{receipt.staff_name}</span>
            </div>
            {(customerName || customerPhone) && (
              <div className="flex justify-between">
                <span className="text-stone-500">Customer:</span>
                <span>
                  {customerName || "Walk-In"} {customerPhone ? `(${customerPhone})` : ""}
                </span>
              </div>
            )}
            {receipt.booking_id && (
              <div className="flex justify-between">
                <span className="text-stone-500">Booking Ref:</span>
                <span className="text-stone-700">{receipt.booking_id.slice(0, 13)}</span>
              </div>
            )}
          </div>

          {/* Line Items */}
          <div className="mb-4">
            <div className="flex justify-between font-bold text-xs border-b border-stone-200 pb-1 mb-2">
              <span>Item / Service</span>
              <span>Amount</span>
            </div>
            <div className="space-y-1.5 text-xs">
              {items.length > 0 ? (
                items.map((it, idx) => (
                  <div key={idx} className="flex justify-between">
                    <span>
                      {it.name} {it.quantity && it.quantity > 1 ? `x${it.quantity}` : ""}
                    </span>
                    <span className="font-medium">
                      {formatLKR(it.priceLkr * (it.quantity || 1))}
                    </span>
                  </div>
                ))
              ) : (
                <div className="flex justify-between">
                  <span>Salon Service / Checkout</span>
                  <span className="font-medium">{formatLKR(receipt.total_due_lkr)}</span>
                </div>
              )}
            </div>
          </div>

          {/* Totals & Tenders */}
          <div className="border-t border-dashed border-stone-300 pt-3 space-y-1.5 text-xs mb-4">
            <div className="flex justify-between font-bold text-sm text-stone-950">
              <span>Total Due:</span>
              <span>{formatLKR(receipt.total_due_lkr)}</span>
            </div>
            <div className="flex justify-between text-stone-600">
              <span>Total Tendered:</span>
              <span>{formatLKR(receipt.total_tendered_lkr)}</span>
            </div>
            {receipt.change_returned_lkr > 0 && (
              <div className="flex justify-between font-bold text-stone-800 bg-amber-50 px-1 py-0.5 rounded">
                <span>Change Returned:</span>
                <span>{formatLKR(receipt.change_returned_lkr)}</span>
              </div>
            )}
          </div>

          {/* Payment Method Breakdown */}
          {entries.length > 0 && (
            <div className="border-t border-stone-200 pt-2 mb-4 text-xs space-y-1">
              <span className="text-stone-500 font-semibold block">Tender Breakdown:</span>
              {entries.map((e, idx) => (
                <div key={idx} className="flex justify-between text-stone-700">
                  <span className="capitalize">
                    {e.payment_method.replace("_", " ")}
                    {e.reference_note ? ` (${e.reference_note})` : ""}
                  </span>
                  <span>{formatLKR(e.amount_lkr)}</span>
                </div>
              ))}
            </div>
          )}

          {/* Footer */}
          <div className="text-center border-t border-dashed border-stone-300 pt-4 text-xs text-stone-500 space-y-1">
            <p className="font-medium text-stone-700">Thank you for visiting RUKA BARBER!</p>
            <p>Please retain this receipt for warranty or inquiry.</p>
            <p className="text-[10px] text-stone-400">Colombo, Sri Lanka • Asia/Colombo</p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex gap-3">
          <button
            onClick={handlePrint}
            className="flex-1 py-2.5 px-4 rounded-lg bg-amber-600 hover:bg-amber-500 text-stone-950 font-semibold text-sm transition-colors flex items-center justify-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"
              />
            </svg>
            Print Receipt
          </button>
          <button
            onClick={onClose}
            className="py-2.5 px-4 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300 font-medium text-sm transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
