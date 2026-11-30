"use client";

import * as React from "react";
import { Card, Button, Badge } from "@/components/ui";
import { formatLKR, formatDateTime } from "@/lib/formatters";
import type { SupportedLocale } from "@/lib/constants";
import type { Payment, PaymentEvent, PaymentIntent } from "@/types/database";

export interface ReconciliationData {
  intents: PaymentIntent[];
  payments: Payment[];
  events: PaymentEvent[];
  discrepancies: {
    expiredPending: PaymentIntent[];
    invalidSignatures: PaymentEvent[];
    amountMismatches: PaymentEvent[];
  };
}

interface PaymentReconciliationViewerProps {
  locale: SupportedLocale;
  initialData: ReconciliationData;
}

export function PaymentReconciliationViewer({
  locale,
  initialData,
}: PaymentReconciliationViewerProps) {
  const isSi = locale === "si";
  const [data, setData] = React.useState<ReconciliationData>(initialData);
  const [loading, setLoading] = React.useState(false);
  const [activeTab, setActiveTab] = React.useState<"payments" | "intents" | "events" | "discrepancies">("payments");

  const handleRefresh = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/payments/reconciliation");
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } catch (err) {
      console.error("Failed to load payment reconciliation data:", err);
    } finally {
      setLoading(false);
    }
  };

  const totalCapturedLkr = (data?.payments || [])
    .filter((p) => p.status === "successful")
    .reduce((sum, p) => sum + p.amount_lkr, 0);

  const pendingCount = (data?.intents || []).filter((i) => i.status === "pending").length;
  const alertCount =
    (data?.discrepancies.amountMismatches.length || 0) +
    (data?.discrepancies.invalidSignatures.length || 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-[#68442E]/30 pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#E7DFD0]">
            {isSi ? "ගෙවීම් සහ ගනුදෙනු පාලනය (PayHere & POS)" : "Payments & Settlement Reconciliation"}
          </h1>
          <p className="text-xs text-[#C7B89C]">
            {isSi
              ? "තහවුරු කරන ලද මාර්ගගත ගෙවීම්, වෙබ්හුක් විගණන වාර්තා සහ නොගැලපීම් නිරීක්ෂණය කරන්න"
              : "Authoritative PayHere settlements, webhook audit logs, and fraud prevention"}
          </p>
        </div>
        <Button
          variant="outline"
          onClick={handleRefresh}
          disabled={loading}
          className="border-[#68442E] text-[#E7DFD0] hover:bg-[#68442E]/20 text-xs"
        >
          {loading ? (isSi ? "නැවුම් කරමින්..." : "Refreshing...") : isSi ? "🔄 නැවුම් කරන්න" : "🔄 Refresh"}
        </Button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4 bg-[#191714] border-[#68442E]/30 rounded-xl space-y-1">
          <div className="text-xs text-[#C7B89C]">{isSi ? "මුළු එකතුව (LKR)" : "Total Settled Volume"}</div>
          <div className="text-2xl font-bold text-[#B18A58]">{formatLKR(totalCapturedLkr)}</div>
          <div className="text-[10px] text-[#A7885A]">
            {data?.payments.length || 0} {isSi ? "සාර්ථක ගෙවීම්" : "captured transactions"}
          </div>
        </Card>

        <Card className="p-4 bg-[#191714] border-[#68442E]/30 rounded-xl space-y-1">
          <div className="text-xs text-[#C7B89C]">{isSi ? "සැකසෙමින් පවතින ඉල්ලීම්" : "Pending Payment Intents"}</div>
          <div className="text-2xl font-bold text-[#E7DFD0]">{pendingCount}</div>
          <div className="text-[10px] text-[#C7B89C]">
            {isSi ? "අවසාන තහවුරු කිරීම බලාපොරොත්තුවෙන්" : "Awaiting webhook settlement"}
          </div>
        </Card>

        <Card className="p-4 bg-[#191714] border-[#68442E]/30 rounded-xl space-y-1">
          <div className="text-xs text-[#C7B89C]">{isSi ? "වංචා/නොගැලපීම් අනතුරු ඇඟවීම්" : "Tamper & Fraud Alerts"}</div>
          <div className={`text-2xl font-bold ${alertCount > 0 ? "text-red-400" : "text-emerald-400"}`}>
            {alertCount}
          </div>
          <div className="text-[10px] text-[#C7B89C]">
            {alertCount === 0
              ? isSi ? "කිසිදු ගැටලුවක් නැත" : "All signatures & amounts verified"
              : isSi ? "නොගැලපීම් හමුවිය (පරීක්ෂා කරන්න)" : "Mismatched signatures/amounts"}
          </div>
        </Card>
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-[#68442E]/30 gap-2">
        <button
          onClick={() => setActiveTab("payments")}
          className={`pb-2 px-3 text-xs font-medium border-b-2 transition-colors ${
            activeTab === "payments"
              ? "border-[#B18A58] text-[#E7DFD0]"
              : "border-transparent text-[#C7B89C] hover:text-[#E7DFD0]"
          }`}
        >
          {isSi ? "තහවුරු වූ ගෙවීම්" : "Settled Payments"} ({data?.payments.length || 0})
        </button>
        <button
          onClick={() => setActiveTab("intents")}
          className={`pb-2 px-3 text-xs font-medium border-b-2 transition-colors ${
            activeTab === "intents"
              ? "border-[#B18A58] text-[#E7DFD0]"
              : "border-transparent text-[#C7B89C] hover:text-[#E7DFD0]"
          }`}
        >
          {isSi ? "ගෙවීම් ඉල්ලීම් (Intents)" : "Payment Intents"} ({data?.intents.length || 0})
        </button>
        <button
          onClick={() => setActiveTab("events")}
          className={`pb-2 px-3 text-xs font-medium border-b-2 transition-colors ${
            activeTab === "events"
              ? "border-[#B18A58] text-[#E7DFD0]"
              : "border-transparent text-[#C7B89C] hover:text-[#E7DFD0]"
          }`}
        >
          {isSi ? "වෙබ්හුක් විගණන සටහන්" : "Webhook Audit Logs"} ({data?.events.length || 0})
        </button>
        <button
          onClick={() => setActiveTab("discrepancies")}
          className={`pb-2 px-3 text-xs font-medium border-b-2 transition-colors ${
            activeTab === "discrepancies"
              ? "border-red-500 text-red-400"
              : "border-transparent text-[#C7B89C] hover:text-[#E7DFD0]"
          }`}
        >
          {isSi ? "අනතුරු ඇඟවීම්" : "Alerts"} ({alertCount})
        </button>
      </div>

      {/* Tab 1: Settled Payments */}
      {activeTab === "payments" && (
        <Card className="p-4 bg-[#191714] border-[#68442E]/30 rounded-xl overflow-x-auto">
          <table className="w-full text-left text-xs text-[#C7B89C]">
            <thead className="border-b border-[#68442E]/30 text-[#E7DFD0]">
              <tr>
                <th className="p-2">Order ID</th>
                <th className="p-2">Provider ID</th>
                <th className="p-2">Amount</th>
                <th className="p-2">Method</th>
                <th className="p-2">Status</th>
                <th className="p-2">Settled At</th>
              </tr>
            </thead>
            <tbody>
              {(!data?.payments || data.payments.length === 0) ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-[#C7B89C]">
                    {isSi ? "තහවුරු වූ ගෙවීම් වාර්තා නොමැත." : "No settled payments recorded yet."}
                  </td>
                </tr>
              ) : (
                data.payments.map((p) => (
                  <tr key={p.id} className="border-b border-[#68442E]/10 hover:bg-[#68442E]/10">
                    <td className="p-2 font-mono text-[#E7DFD0]">{p.order_id}</td>
                    <td className="p-2 font-mono text-xs">{p.provider_payment_id || "N/A"}</td>
                    <td className="p-2 font-bold text-[#B18A58]">{formatLKR(p.amount_lkr)}</td>
                    <td className="p-2 uppercase">{p.payment_method || "CARD"}</td>
                    <td className="p-2">
                      <Badge variant="success" className="text-[10px]">
                        {p.status}
                      </Badge>
                    </td>
                    <td className="p-2 text-[11px]">
                      {p.settled_at ? formatDateTime(p.settled_at) : "N/A"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </Card>
      )}

      {/* Tab 2: Payment Intents */}
      {activeTab === "intents" && (
        <Card className="p-4 bg-[#191714] border-[#68442E]/30 rounded-xl overflow-x-auto">
          <table className="w-full text-left text-xs text-[#C7B89C]">
            <thead className="border-b border-[#68442E]/30 text-[#E7DFD0]">
              <tr>
                <th className="p-2">Order ID</th>
                <th className="p-2">Purpose</th>
                <th className="p-2">Amount</th>
                <th className="p-2">Status</th>
                <th className="p-2">Expires</th>
                <th className="p-2">Created</th>
              </tr>
            </thead>
            <tbody>
              {(!data?.intents || data.intents.length === 0) ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-[#C7B89C]">
                    {isSi ? "ගෙවීම් ඉල්ලීම් නොමැත." : "No payment intents found."}
                  </td>
                </tr>
              ) : (
                data.intents.map((intent) => (
                  <tr key={intent.id} className="border-b border-[#68442E]/10 hover:bg-[#68442E]/10">
                    <td className="p-2 font-mono text-[#E7DFD0]">{intent.order_id}</td>
                    <td className="p-2 capitalize">{intent.purpose.replace(/_/g, " ")}</td>
                    <td className="p-2 font-bold text-[#B18A58]">{formatLKR(intent.expected_amount_lkr)}</td>
                    <td className="p-2">
                      <Badge
                        variant={
                          intent.status === "successful"
                            ? "success"
                            : intent.status === "pending"
                            ? "warning"
                            : "danger"
                        }
                        className="text-[10px]"
                      >
                        {intent.status}
                      </Badge>
                    </td>
                    <td className="p-2 text-[11px]">{formatDateTime(intent.expires_at)}</td>
                    <td className="p-2 text-[11px]">{formatDateTime(intent.created_at)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </Card>
      )}

      {/* Tab 3: Webhook Audit Logs */}
      {activeTab === "events" && (
        <Card className="p-4 bg-[#191714] border-[#68442E]/30 rounded-xl overflow-x-auto">
          <table className="w-full text-left text-xs text-[#C7B89C]">
            <thead className="border-b border-[#68442E]/30 text-[#E7DFD0]">
              <tr>
                <th className="p-2">Time</th>
                <th className="p-2">Order ID</th>
                <th className="p-2">PayHere ID</th>
                <th className="p-2">Signature</th>
                <th className="p-2">Status Code</th>
                <th className="p-2">IP</th>
              </tr>
            </thead>
            <tbody>
              {(!data?.events || data.events.length === 0) ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-[#C7B89C]">
                    {isSi ? "විගණන සටහන් නොමැත." : "No webhook audit events logged yet."}
                  </td>
                </tr>
              ) : (
                data.events.map((e) => (
                  <tr key={e.id} className="border-b border-[#68442E]/10 hover:bg-[#68442E]/10">
                    <td className="p-2 text-[11px]">{formatDateTime(e.created_at)}</td>
                    <td className="p-2 font-mono text-[#E7DFD0]">{e.order_id}</td>
                    <td className="p-2 font-mono text-xs">{e.provider_event_id || "N/A"}</td>
                    <td className="p-2">
                      <Badge
                        variant={e.signature_valid ? "success" : "danger"}
                        className="text-[10px]"
                      >
                        {e.signature_valid ? "VALID" : "INVALID"}
                      </Badge>
                    </td>
                    <td className="p-2 font-mono">{e.status_code ?? "N/A"}</td>
                    <td className="p-2 font-mono text-[11px]">{e.ip_address || "N/A"}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </Card>
      )}

      {/* Tab 4: Discrepancies & Fraud Alerts */}
      {activeTab === "discrepancies" && (
        <div className="space-y-4">
          {alertCount === 0 ? (
            <Card className="p-8 bg-[#191714] border-[#68442E]/30 rounded-xl text-center space-y-2">
              <div className="text-3xl text-emerald-400">✓</div>
              <div className="text-sm font-semibold text-[#E7DFD0]">
                {isSi ? "සියලුම ගනුදෙනු නිවැරදිව තහවුරු වී ඇත" : "All transactions verified and clean"}
              </div>
              <div className="text-xs text-[#C7B89C]">
                {isSi
                  ? "කිසිදු ව්‍යාජ අත්සනක් හෝ මුදල් වෙනස් කිරීමක් වාර්තා වී නොමැත."
                  : "No signature tampering or amount mismatch attempts detected."}
              </div>
            </Card>
          ) : (
            <div className="space-y-3">
              {data?.discrepancies.invalidSignatures.map((e) => (
                <Card
                  key={e.id}
                  className="p-4 bg-red-950/20 border-red-500/40 rounded-xl flex items-center justify-between"
                >
                  <div>
                    <Badge variant="danger" className="text-[10px] mb-1">
                      INVALID SIGNATURE
                    </Badge>
                    <div className="text-xs text-[#E7DFD0]">
                      Order: <span className="font-mono">{e.order_id}</span> | IP: {e.ip_address || "N/A"}
                    </div>
                    <div className="text-[11px] text-red-300">
                      Signature verification failed. Potential forged webhook notification blocked.
                    </div>
                  </div>
                  <div className="text-[10px] text-[#C7B89C]">{formatDateTime(e.created_at)}</div>
                </Card>
              ))}

              {data?.discrepancies.amountMismatches.map((e) => {
                const payload = e.sanitized_payload as Record<string, unknown>;
                return (
                  <Card
                    key={e.id}
                    className="p-4 bg-amber-950/20 border-amber-500/40 rounded-xl flex items-center justify-between"
                  >
                    <div>
                      <Badge variant="warning" className="text-[10px] mb-1">
                        AMOUNT / CURRENCY TAMPERING
                      </Badge>
                      <div className="text-xs text-[#E7DFD0]">
                        Order: <span className="font-mono">{e.order_id}</span>
                      </div>
                      <div className="text-[11px] text-amber-300">
                        {String(payload?.tamper_reason || "Amount or currency discrepancy detected.")}
                      </div>
                    </div>
                    <div className="text-[10px] text-[#C7B89C]">{formatDateTime(e.created_at)}</div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
