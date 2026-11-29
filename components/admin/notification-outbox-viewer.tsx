"use client";

import * as React from "react";
import type { SupportedLocale } from "@/lib/constants";
import type {
  NotificationOutbox,
  NotificationStatus,
  NotificationChannel,
} from "@/types/database";
import { formatTime, formatDate } from "@/lib/formatters";
import { Button, Badge, Dialog } from "@/components/ui";

interface Props {
  initialItems: NotificationOutbox[];
  locale: SupportedLocale;
}

export function NotificationOutboxViewer({ initialItems, locale }: Props) {
  const isSi = locale === "si";

  const [items, setItems] = React.useState<NotificationOutbox[]>(initialItems);
  const [statusFilter, setStatusFilter] = React.useState<NotificationStatus | "all">("all");
  const [channelFilter, setChannelFilter] = React.useState<NotificationChannel | "all">("all");
  const [isLoading, setIsLoading] = React.useState(false);
  const [selectedItem, setSelectedItem] = React.useState<NotificationOutbox | null>(null);
  const [actionError, setActionError] = React.useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = React.useState<string | null>(null);

  const refreshOutbox = React.useCallback(async () => {
    setIsLoading(true);
    setActionError(null);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (channelFilter !== "all") params.set("channel", channelFilter);

      const res = await fetch(`/api/admin/notifications?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load notification outbox");
      setItems(data.items || []);
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : "Error refreshing outbox");
    } finally {
      setIsLoading(false);
    }
  }, [statusFilter, channelFilter]);

  const handleRetry = async (outboxId: string) => {
    setActionError(null);
    setActionSuccess(null);
    try {
      const res = await fetch("/api/admin/notifications/retry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ outboxId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Retry failed");

      setActionSuccess(
        isSi
          ? `නැවත උත්සාහය සාර්ථකයි (තත්ත්වය: ${data.status})`
          : `Retry attempted (Status: ${data.status})`
      );
      refreshOutbox();
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : "Retry failed");
    }
  };

  const renderStatusBadge = (status: NotificationStatus) => {
    switch (status) {
      case "sent":
        return <Badge variant="success">{isSi ? "යවන ලදී" : "Sent"}</Badge>;
      case "failed":
        return <Badge variant="danger">{isSi ? "අසාර්ථකයි" : "Failed"}</Badge>;
      case "not_configured":
        return (
          <Badge variant="warning" className="text-[10px]">
            {isSi ? "සැකසුම් නැත" : "Not Configured"}
          </Badge>
        );
      case "opted_out":
        return (
          <Badge variant="outline" className="text-[10px] text-[var(--text-muted)]">
            {isSi ? "කැමැත්ත නැත (Opt-Out)" : "Opted Out"}
          </Badge>
        );
      case "processing":
        return <Badge variant="default">{isSi ? "සකසමින්" : "Processing"}</Badge>;
      case "pending":
      default:
        return <Badge variant="outline">{isSi ? "පොරොත්තු" : "Pending"}</Badge>;
    }
  };

  const renderChannelBadge = (channel: NotificationChannel) => {
    switch (channel) {
      case "email":
        return <span className="text-[10px] bg-blue-950/40 text-blue-300 border border-blue-800/40 px-1.5 py-0.5 rounded">Email</span>;
      case "sms":
        return <span className="text-[10px] bg-emerald-950/40 text-emerald-300 border border-emerald-800/40 px-1.5 py-0.5 rounded">SMS</span>;
      case "whatsapp_link":
        return <span className="text-[10px] bg-green-950/40 text-green-300 border border-green-800/40 px-1.5 py-0.5 rounded">WhatsApp</span>;
      default:
        return <span className="text-[10px] text-[var(--text-muted)]">{channel}</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Notifications / Alerts */}
      {actionSuccess && (
        <div className="p-3 rounded border border-green-800/50 bg-green-950/40 text-green-300 text-xs flex items-center justify-between">
          <span>✓ {actionSuccess}</span>
          <button onClick={() => setActionSuccess(null)} className="text-green-400 hover:underline">
            ✕
          </button>
        </div>
      )}
      {actionError && (
        <div className="p-3 rounded border border-red-800/50 bg-red-950/40 text-red-300 text-xs flex items-center justify-between">
          <span>⚠️ {actionError}</span>
          <button onClick={() => setActionError(null)} className="text-red-400 hover:underline">
            ✕
          </button>
        </div>
      )}

      {/* Toolbar & Filters */}
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <label className="block text-[11px] font-medium text-[var(--text-muted)] mb-1">
              {isSi ? "තත්ත්වය:" : "Status Filter:"}
            </label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as NotificationStatus | "all")}
              className="bg-[var(--surface-raised)] text-[var(--text-primary)] border border-[var(--border)] rounded px-2.5 py-1 text-xs focus:outline-none focus:border-[var(--accent)]"
            >
              <option value="all">{isSi ? "සියල්ල" : "All Statuses"}</option>
              <option value="pending">Pending</option>
              <option value="sent">Sent</option>
              <option value="failed">Failed</option>
              <option value="not_configured">Not Configured</option>
              <option value="opted_out">Opted Out</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-[var(--text-muted)] mb-1">
              {isSi ? "මාධ්‍යය:" : "Channel Filter:"}
            </label>
            <select
              value={channelFilter}
              onChange={(e) => setChannelFilter(e.target.value as NotificationChannel | "all")}
              className="bg-[var(--surface-raised)] text-[var(--text-primary)] border border-[var(--border)] rounded px-2.5 py-1 text-xs focus:outline-none focus:border-[var(--accent)]"
            >
              <option value="all">{isSi ? "සියල්ල" : "All Channels"}</option>
              <option value="email">Email</option>
              <option value="sms">SMS</option>
              <option value="whatsapp_link">WhatsApp</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => refreshOutbox()} disabled={isLoading}>
            {isLoading ? "..." : isSi ? "නැවුම් කරන්න" : "Refresh"}
          </Button>
        </div>
      </div>

      {/* Outbox Table */}
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-[var(--text-secondary)]">
            <thead className="bg-[var(--surface-raised)] text-[var(--text-muted)] uppercase text-[10px] tracking-wider border-b border-[var(--border)]">
              <tr>
                <th className="py-3 px-4">{isSi ? "දිනය / වේලාව" : "Timestamp"}</th>
                <th className="py-3 px-4">{isSi ? "පාරිභෝගිකයා" : "Recipient"}</th>
                <th className="py-3 px-4">{isSi ? "මාධ්‍යය" : "Channel"}</th>
                <th className="py-3 px-4">{isSi ? "වර්ගය" : "Event Type"}</th>
                <th className="py-3 px-4">{isSi ? "තත්ත්වය" : "Status"}</th>
                <th className="py-3 px-4">{isSi ? "උත්සාහ" : "Retries"}</th>
                <th className="py-3 px-4 text-right">{isSi ? "ක්‍රියා" : "Actions"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {items.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-[var(--text-muted)]">
                    {isSi ? "දැනුම්දීම් වාර්තා කිසිවක් හමු නොවීය." : "No outbox records found."}
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.id} className="hover:bg-[var(--surface-raised)]/40 transition-colors">
                    <td className="py-3 px-4 font-mono text-[var(--text-muted)] whitespace-nowrap">
                      {formatDate(item.created_at, locale)} {formatTime(item.created_at, locale)}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-[var(--text-primary)]">
                        {item.recipient_name}
                      </div>
                      <div className="text-[10px] text-[var(--text-muted)] font-mono">
                        {item.recipient_phone || item.recipient_email || "No contact"}
                      </div>
                    </td>
                    <td className="py-3 px-4">{renderChannelBadge(item.channel)}</td>
                    <td className="py-3 px-4">
                      <span className="font-mono text-[11px] text-[var(--accent)]">
                        {item.notification_type}
                      </span>
                      {item.is_marketing && (
                        <span className="ml-1 text-[9px] bg-amber-950/40 text-amber-300 border border-amber-800/40 px-1 py-0.2 rounded">
                          Marketing
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      {renderStatusBadge(item.status)}
                      {item.last_error && (
                        <div className="text-[10px] text-red-400 truncate max-w-[180px] mt-0.5">
                          {item.last_error}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 font-mono text-[var(--text-muted)]">
                      {item.retry_count}/{item.max_retries}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-[10px] py-0.5 px-2 h-auto text-[var(--accent)]"
                          onClick={() => setSelectedItem(item)}
                        >
                          {isSi ? "විස්තර" : "Inspect"}
                        </Button>
                        {(item.status === "failed" || item.status === "not_configured") &&
                          item.retry_count < item.max_retries && (
                            <Button
                              variant="outline"
                              size="sm"
                              className="text-[10px] py-0.5 px-2 h-auto"
                              onClick={() => handleRetry(item.id)}
                            >
                              🔄 {isSi ? "යවන්න" : "Retry"}
                            </Button>
                          )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Item Inspect Modal */}
      <Dialog
        isOpen={Boolean(selectedItem)}
        onClose={() => setSelectedItem(null)}
        title={isSi ? "දැනුම්දීම් විස්තරය සහ අන්තර්ගතය" : "Notification Outbox Details"}
        description={selectedItem?.idempotency_key || ""}
      >
        {selectedItem && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3 p-3 bg-[var(--surface-raised)] rounded border border-[var(--border)]">
              <div>
                <span className="text-[var(--text-muted)]">{isSi ? "ලබන්නා:" : "Recipient:"}</span>
                <p className="font-semibold text-[var(--text-primary)]">
                  {selectedItem.recipient_name}
                </p>
                <p className="text-[11px] text-[var(--text-secondary)] font-mono">
                  {selectedItem.recipient_phone || selectedItem.recipient_email}
                </p>
              </div>
              <div>
                <span className="text-[var(--text-muted)]">{isSi ? "තත්ත්වය:" : "Delivery Status:"}</span>
                <div className="mt-0.5">{renderStatusBadge(selectedItem.status)}</div>
                <p className="text-[10px] text-[var(--text-muted)] mt-1 font-mono">
                  Locale: {selectedItem.locale.toUpperCase()} | Retries: {selectedItem.retry_count}/{selectedItem.max_retries}
                </p>
              </div>
            </div>

            {selectedItem.rendered_subject && (
              <div>
                <span className="text-[var(--text-muted)] block mb-1">
                  {isSi ? "විෂය (Subject):" : "Subject:"}
                </span>
                <p className="font-medium text-[var(--text-primary)] bg-[var(--surface-raised)] p-2 rounded border border-[var(--border)]">
                  {selectedItem.rendered_subject}
                </p>
              </div>
            )}

            <div>
              <span className="text-[var(--text-muted)] block mb-1">
                {isSi ? "සම්පූර්ණ පණිවිඩය (Content):" : "Rendered Body Content:"}
              </span>
              <pre className="whitespace-pre-wrap font-sans text-xs bg-[var(--surface-raised)] p-3 rounded border border-[var(--border)] text-[var(--text-primary)] leading-relaxed max-h-56 overflow-y-auto">
                {selectedItem.rendered_content}
              </pre>
            </div>

            {selectedItem.last_error && (
              <div className="p-2.5 rounded bg-red-950/30 border border-red-800/40 text-red-300">
                <span className="font-semibold">{isSi ? "අවසාන දෝෂය:" : "Last Delivery Error:"}</span>
                <p className="text-[11px] mt-0.5">{selectedItem.last_error}</p>
              </div>
            )}

            <div className="flex justify-end pt-2 border-t border-[var(--border)]">
              <Button variant="ghost" size="sm" onClick={() => setSelectedItem(null)}>
                {isSi ? "වසන්න" : "Close"}
              </Button>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}
