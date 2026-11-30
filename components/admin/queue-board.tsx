"use client";

import React, { useState } from "react";
import type { QueueConfig, QueueEntryStatus } from "@/types/database";
import type { AdminQueueEntryWithEvents } from "@/server/queue/service";

interface QueueBoardProps {
  initialConfig: QueueConfig;
  initialEntries: AdminQueueEntryWithEvents[];
  services: Array<{ id: string; name_en: string; duration_minutes: number }>;
  staffList: Array<{ id: string; display_name: string }>;
}

export function AdminQueueBoard({
  initialConfig,
  initialEntries,
  services,
  staffList,
}: QueueBoardProps) {
  const [config, setConfig] = useState<QueueConfig>(initialConfig);
  const [entries, setEntries] = useState<AdminQueueEntryWithEvents[]>(initialEntries);
  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [selectedBarberForCall, setSelectedBarberForCall] = useState<string>(staffList[0]?.id || "");

  // Walk-in Reception Form
  const [walkinName, setWalkinName] = useState("");
  const [walkinPhone, setWalkinPhone] = useState("");
  const [walkinServiceId, setWalkinServiceId] = useState(services[0]?.id || "");
  const [walkinBarberId, setWalkinBarberId] = useState("");
  const [isAdding, setIsAdding] = useState(false);

  const reloadAdminQueue = async () => {
    const res = await fetch("/api/admin/queue");
    const data = await res.json();
    if (data.success) {
      setConfig(data.config);
      setEntries(data.entries);
    }
  };

  const handleConfigToggle = async (updates: Partial<{ is_enabled: boolean; is_paused: boolean }>) => {
    try {
      const res = await fetch("/api/admin/queue", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "update_config", ...updates }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error);
      setConfig(data.config);
      setStatusMessage({ type: "success", text: "Queue settings updated." });
    } catch (err: unknown) {
      setStatusMessage({ type: "error", text: err instanceof Error ? err.message : "Update failed." });
    }
  };

  const handleRotateQr = async () => {
    try {
      const res = await fetch("/api/admin/queue", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "rotate_qr" }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error);
      setConfig(data.config);
      setStatusMessage({ type: "success", text: `QR token rotated to ${data.config.qr_token}.` });
    } catch (err: unknown) {
      setStatusMessage({ type: "error", text: err instanceof Error ? err.message : "Rotation failed." });
    }
  };

  const handleTransition = async (
    entryId: string,
    toStatus: QueueEntryStatus,
    assignedStaffId?: string
  ) => {
    try {
      const res = await fetch("/api/admin/queue/transition", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "transition", entryId, toStatus, assignedStaffId }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error);
      await reloadAdminQueue();
      setStatusMessage({ type: "success", text: `Ticket ${data.entry.token_number} -> ${toStatus}.` });
    } catch (err: unknown) {
      setStatusMessage({ type: "error", text: err instanceof Error ? err.message : "Action failed." });
    }
  };

  const handleCallNext = async () => {
    if (!selectedBarberForCall) return;
    try {
      const res = await fetch("/api/admin/queue/transition", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "call_next", staffId: selectedBarberForCall }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error);
      await reloadAdminQueue();
      setStatusMessage({ type: "success", text: `Called ${data.entry.token_number}.` });
    } catch (err: unknown) {
      setStatusMessage({ type: "error", text: err instanceof Error ? err.message : "Call next failed." });
    }
  };

  const handleAddWalkin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsAdding(true);
    try {
      const res = await fetch("/api/admin/queue/transition", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "add_walkin",
          customerName: walkinName,
          customerPhone: walkinPhone,
          serviceId: walkinServiceId,
          preferredStaffId: walkinBarberId || null,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error);
      setWalkinName("");
      setWalkinPhone("");
      await reloadAdminQueue();
      setStatusMessage({ type: "success", text: `Added walk-in ticket ${data.entry.token_number}.` });
    } catch (err: unknown) {
      setStatusMessage({ type: "error", text: err instanceof Error ? err.message : "Failed to add walk-in." });
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <div className="space-y-6">
      {statusMessage && (
        <div
          className={`p-3 rounded-lg text-xs flex justify-between items-center ${
            statusMessage.type === "success"
              ? "bg-emerald-950/60 border border-emerald-600/40 text-emerald-300"
              : "bg-red-950/60 border border-red-600/40 text-red-300"
          }`}
        >
          <span>{statusMessage.text}</span>
          <button onClick={() => setStatusMessage(null)} className="underline font-semibold">
            Dismiss
          </button>
        </div>
      )}

      {/* Controls & QR Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="bg-stone-900 border border-stone-800 rounded-xl p-5 space-y-3">
          <h3 className="text-sm font-semibold text-amber-400">Queue Controls</h3>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => handleConfigToggle({ is_enabled: !config.is_enabled })}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                config.is_enabled
                  ? "bg-emerald-600/20 text-emerald-300 border border-emerald-500/30"
                  : "bg-red-600/20 text-red-300 border border-red-500/30"
              }`}
            >
              {config.is_enabled ? "Queue Enabled" : "Queue Disabled"}
            </button>
            <button
              onClick={() => handleConfigToggle({ is_paused: !config.is_paused })}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                config.is_paused
                  ? "bg-amber-600 text-stone-950"
                  : "bg-stone-800 text-stone-300 hover:bg-stone-700"
              }`}
            >
              {config.is_paused ? "Resume Queue" : "Pause Queue"}
            </button>
          </div>
          <p className="text-xs text-stone-400">
            Max Capacity: <span className="font-mono text-stone-200">{config.max_queue_size}</span> | Hours:{" "}
            <span className="font-mono text-stone-200">
              {config.open_time}–{config.close_time}
            </span>
          </p>
        </div>

        <div className="bg-stone-900 border border-stone-800 rounded-xl p-5 space-y-3">
          <h3 className="text-sm font-semibold text-amber-400">Active QR Entry Token</h3>
          <div className="flex items-center justify-between bg-stone-950 border border-stone-800 rounded-lg px-3 py-2">
            <span className="font-mono text-sm font-bold text-stone-100">{config.qr_token}</span>
            <button
              onClick={handleRotateQr}
              className="text-xs text-amber-400 hover:text-amber-300 font-medium"
            >
              Rotate Token
            </button>
          </div>
          <p className="text-[11px] text-stone-500">
            QR URL path: <code className="text-stone-300">/en/queue?t={config.qr_token}</code>
          </p>
        </div>

        <div className="bg-stone-900 border border-stone-800 rounded-xl p-5 space-y-3">
          <h3 className="text-sm font-semibold text-amber-400">Call Next Customer</h3>
          <div className="flex gap-2">
            <select
              value={selectedBarberForCall}
              onChange={(e) => setSelectedBarberForCall(e.target.value)}
              className="flex-1 bg-stone-950 border border-stone-800 rounded-lg px-3 py-1.5 text-xs text-stone-200"
            >
              {staffList.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.display_name}
                </option>
              ))}
            </select>
            <button
              onClick={handleCallNext}
              className="px-4 py-1.5 bg-amber-600 hover:bg-amber-500 text-stone-950 font-semibold text-xs rounded-lg transition-colors"
            >
              Call Next
            </button>
          </div>
        </div>
      </div>

      {/* Add Walk-in Form */}
      <form
        onSubmit={handleAddWalkin}
        className="bg-stone-900 border border-stone-800 rounded-xl p-5 grid grid-cols-1 md:grid-cols-5 gap-3 items-end"
      >
        <div>
          <label className="block text-[11px] text-stone-400 mb-1">Guest Name *</label>
          <input
            type="text"
            required
            value={walkinName}
            onChange={(e) => setWalkinName(e.target.value)}
            className="w-full bg-stone-950 border border-stone-800 rounded-lg px-3 py-1.5 text-xs text-stone-200"
          />
        </div>
        <div>
          <label className="block text-[11px] text-stone-400 mb-1">Mobile *</label>
          <input
            type="tel"
            required
            placeholder="077 123 4567"
            value={walkinPhone}
            onChange={(e) => setWalkinPhone(e.target.value)}
            className="w-full bg-stone-950 border border-stone-800 rounded-lg px-3 py-1.5 text-xs text-stone-200"
          />
        </div>
        <div>
          <label className="block text-[11px] text-stone-400 mb-1">Service *</label>
          <select
            value={walkinServiceId}
            onChange={(e) => setWalkinServiceId(e.target.value)}
            className="w-full bg-stone-950 border border-stone-800 rounded-lg px-3 py-1.5 text-xs text-stone-200"
          >
            {services.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name_en}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-[11px] text-stone-400 mb-1">Barber</label>
          <select
            value={walkinBarberId}
            onChange={(e) => setWalkinBarberId(e.target.value)}
            className="w-full bg-stone-950 border border-stone-800 rounded-lg px-3 py-1.5 text-xs text-stone-200"
          >
            <option value="">Any Available</option>
            {staffList.map((s) => (
              <option key={s.id} value={s.id}>
                {s.display_name}
              </option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          disabled={isAdding}
          className="py-1.5 px-4 bg-stone-100 hover:bg-white text-stone-950 font-semibold text-xs rounded-lg transition-colors"
        >
          {isAdding ? "Adding..." : "+ Reception Walk-In"}
        </button>
      </form>

      {/* Live Queue Table */}
      <div className="bg-stone-900 border border-stone-800 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-stone-950/80 text-stone-400 uppercase text-[10px] tracking-wider border-b border-stone-800">
              <tr>
                <th className="py-3 px-4">Token</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Service</th>
                <th className="py-3 px-4">Barber</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Audit & Priority</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-800/60">
              {entries.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-stone-500">
                    No walk-in queue tickets recorded today.
                  </td>
                </tr>
              ) : (
                entries.map((entry) => (
                  <tr key={entry.id} className="hover:bg-stone-800/40">
                    <td className="py-3 px-4 font-mono font-bold text-amber-400">
                      {entry.token_number}
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-stone-100">{entry.customer_name}</p>
                      <p className="text-[11px] text-stone-400 font-mono">{entry.customer_phone}</p>
                    </td>
                    <td className="py-3 px-4 text-stone-300">{entry.service_name_en}</td>
                    <td className="py-3 px-4 text-stone-300">
                      {entry.assignedBarberName || entry.preferredBarberName || "Any"}
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded bg-stone-800 text-stone-200 uppercase text-[10px] font-semibold">
                        {entry.status}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      {entry.appointmentConflictWarning && (
                        <p className="text-[11px] text-amber-400 font-medium">
                          ⚠ {entry.appointmentConflictWarning}
                        </p>
                      )}
                      <p className="text-[10px] text-stone-500">
                        {entry.events.length} audit event(s)
                      </p>
                    </td>
                    <td className="py-3 px-4 text-right space-x-1.5">
                      {entry.status === "waiting" && (
                        <>
                          <button
                            onClick={() =>
                              handleTransition(
                                entry.id,
                                "called",
                                entry.preferred_staff_id || selectedBarberForCall
                              )
                            }
                            className="px-2 py-1 bg-amber-600/20 text-amber-300 rounded hover:bg-amber-600/30"
                          >
                            Call
                          </button>
                          <button
                            onClick={() => handleTransition(entry.id, "cancelled")}
                            className="px-2 py-1 bg-red-600/20 text-red-300 rounded hover:bg-red-600/30"
                          >
                            Cancel
                          </button>
                        </>
                      )}
                      {entry.status === "called" && (
                        <>
                          <button
                            onClick={() =>
                              handleTransition(
                                entry.id,
                                "serving",
                                entry.assigned_staff_id || selectedBarberForCall
                              )
                            }
                            className="px-2 py-1 bg-emerald-600/20 text-emerald-300 rounded hover:bg-emerald-600/30"
                          >
                            Serve
                          </button>
                          <button
                            onClick={() => handleTransition(entry.id, "no_show")}
                            className="px-2 py-1 bg-stone-700 text-stone-300 rounded hover:bg-stone-600"
                          >
                            No-Show
                          </button>
                        </>
                      )}
                      {entry.status === "serving" && (
                        <button
                          onClick={() => handleTransition(entry.id, "completed")}
                          className="px-2 py-1 bg-emerald-600 text-stone-950 font-semibold rounded hover:bg-emerald-500"
                        >
                          Complete
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
