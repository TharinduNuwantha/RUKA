"use client";

import React, { useState } from "react";
import { formatLKR } from "@/lib/formatters";
import type { OperationalReportResult } from "@/server/reports/service";

interface ReportsDashboardProps {
  initialReport: OperationalReportResult;
  staffList: Array<{ id: string; name: string }>;
}

export function ReportsDashboard({ initialReport, staffList }: ReportsDashboardProps) {
  const [report, setReport] = useState<OperationalReportResult>(initialReport);
  const [fromDate, setFromDate] = useState(initialReport.filters.fromDate);
  const [toDate, setToDate] = useState(initialReport.filters.toDate);
  const [staffId, setStaffId] = useState(initialReport.filters.staffId || "");
  const [isLoading, setIsLoading] = useState(false);

  const handleRefresh = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsLoading(true);
    try {
      const qs = new URLSearchParams({ from: fromDate, to: toDate });
      if (staffId) qs.set("staffId", staffId);
      const res = await fetch(`/api/admin/reports?${qs.toString()}`);
      const data = await res.json();
      if (data.success && data.report) {
        setReport(data.report);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Filter Bar */}
      <form
        onSubmit={handleRefresh}
        className="bg-stone-900 border border-stone-800 rounded-xl p-4 flex flex-wrap gap-4 items-end"
      >
        <div>
          <label className="block text-[11px] text-stone-400 mb-1">From (Asia/Colombo)</label>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="bg-stone-950 border border-stone-800 rounded-lg px-3 py-1.5 text-xs text-stone-200"
          />
        </div>
        <div>
          <label className="block text-[11px] text-stone-400 mb-1">To (Asia/Colombo)</label>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="bg-stone-950 border border-stone-800 rounded-lg px-3 py-1.5 text-xs text-stone-200"
          />
        </div>
        <div>
          <label className="block text-[11px] text-stone-400 mb-1">Barber Filter</label>
          <select
            value={staffId}
            onChange={(e) => setStaffId(e.target.value)}
            className="bg-stone-950 border border-stone-800 rounded-lg px-3 py-1.5 text-xs text-stone-200"
          >
            <option value="">All Active Barbers</option>
            {staffList.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          disabled={isLoading}
          className="px-4 py-1.5 bg-amber-600 hover:bg-amber-500 text-stone-950 font-semibold text-xs rounded-lg"
        >
          {isLoading ? "Calculating..." : "Apply Filters"}
        </button>
      </form>

      {/* Metric Definitions Banner */}
      <div className="bg-stone-900/70 border border-amber-500/20 rounded-xl p-4 text-xs text-stone-300 space-y-1">
        <p className="font-semibold text-amber-400">
          Accounting & Metric Definitions ({report.metricDefinitions.timezone})
        </p>
        <p>• {report.metricDefinitions.revenueBasis}</p>
        <p>• {report.metricDefinitions.bookingValueBasis}</p>
        <p>• {report.metricDefinitions.utilizationFormula}</p>
      </div>

      {/* Finance & Booking KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-stone-900 border border-emerald-700/40 rounded-xl p-5">
          <span className="text-xs text-emerald-400 block">Net Revenue Collected</span>
          <span className="text-2xl font-bold font-mono text-stone-100 mt-1 block">
            {formatLKR(report.finance.revenueCollectedNetLkr)}
          </span>
          <span className="text-[11px] text-stone-400">
            Gross {formatLKR(report.finance.revenueCollectedGrossLkr)} • Refunds{" "}
            {formatLKR(report.finance.refundsProcessedLkr)}
          </span>
        </div>

        <div className="bg-stone-900 border border-stone-800 rounded-xl p-5">
          <span className="text-xs text-stone-400 block">Scheduled Booking Value</span>
          <span className="text-2xl font-bold font-mono text-stone-100 mt-1 block">
            {formatLKR(report.bookings.scheduledBookingValueLkr)}
          </span>
          <span className="text-[11px] text-stone-500">
            {report.bookings.totalCount} total bookings (not cash collected)
          </span>
        </div>

        <div className="bg-stone-900 border border-stone-800 rounded-xl p-5">
          <span className="text-xs text-amber-400 block">Outstanding Booking Balance</span>
          <span className="text-2xl font-bold font-mono text-stone-100 mt-1 block">
            {formatLKR(report.finance.outstandingBookingBalanceLkr)}
          </span>
          <span className="text-[11px] text-stone-500">
            Pending Transfer Review: {formatLKR(report.finance.pendingVerificationLkr)}
          </span>
        </div>

        <div className="bg-stone-900 border border-stone-800 rounded-xl p-5">
          <span className="text-xs text-stone-400 block">Active Memberships</span>
          <span className="text-2xl font-bold font-mono text-stone-100 mt-1 block">
            {report.memberships.activeCount}
          </span>
          <span className="text-[11px] text-stone-500">
            Pending: {report.memberships.pendingPaymentCount} • Credits Redeemed:{" "}
            {report.memberships.creditsRedeemed}
          </span>
        </div>
      </div>

      {/* Staff Utilization Table */}
      <div className="bg-stone-900 border border-stone-800 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-stone-800">
          <h3 className="text-sm font-semibold text-stone-100">Staff Utilization</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-stone-950/80 text-stone-400 uppercase text-[10px]">
              <tr>
                <th className="py-3 px-4">Barber</th>
                <th className="py-3 px-4">Booked Minutes</th>
                <th className="py-3 px-4">Scheduled Minutes</th>
                <th className="py-3 px-4">Completed</th>
                <th className="py-3 px-4 text-right">Utilization</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-800/60 font-mono">
              {report.staffUtilization.map((st) => (
                <tr key={st.staffId}>
                  <td className="py-3 px-4 font-sans font-semibold text-stone-100">
                    {st.staffName}
                  </td>
                  <td className="py-3 px-4 text-stone-300">{st.bookedMinutes}m</td>
                  <td className="py-3 px-4 text-stone-400">{st.scheduledMinutes}m</td>
                  <td className="py-3 px-4 text-stone-300">{st.completedCount}</td>
                  <td className="py-3 px-4 text-right font-bold text-amber-400">
                    {st.utilizationPercent}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
