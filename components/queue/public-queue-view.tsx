"use client";

import React, { useState } from "react";
import type { PublicQueueBoardItem } from "@/server/queue/service";

interface PublicQueueViewProps {
  locale: "en" | "si";
  qrTokenFromUrl?: string;
  initialBoard: {
    config: {
      isEnabled: boolean;
      isPaused: boolean;
      maxQueueSize: number;
      currentWaitingCount: number;
      isFull: boolean;
    };
    items: PublicQueueBoardItem[];
  };
  services: Array<{ id: string; name_en: string; name_si: string; duration_minutes: number }>;
  staffList: Array<{ id: string; display_name: string }>;
}

export function PublicQueueView({
  locale,
  qrTokenFromUrl,
  initialBoard,
  services,
  staffList,
}: PublicQueueViewProps) {
  const isSi = locale === "si";
  const [board, setBoard] = useState(initialBoard);
  const [qrToken, setQrToken] = useState(qrTokenFromUrl || "");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [serviceId, setServiceId] = useState(services[0]?.id || "");
  const [preferredStaffId, setPreferredStaffId] = useState("");
  const [isJoining, setIsJoining] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [myTicket, setMyTicket] = useState<{
    tokenNumber: string;
    position: number;
    estimatedWaitMinutes: number | null;
    checkInToken: string;
    status: string;
  } | null>(null);

  const refreshBoard = async () => {
    try {
      const res = await fetch("/api/queue/status");
      const data = await res.json();
      if (data.success) {
        setBoard({ config: data.config, items: data.items });
      }
    } catch {
      // silent refresh fallback
    }
  };

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsJoining(true);
    setError(null);

    try {
      const res = await fetch("/api/queue/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          qrToken,
          customerName,
          customerPhone,
          serviceId,
          preferredStaffId: preferredStaffId || null,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Unable to join queue.");
      }
      setMyTicket(data.ticket);
      await refreshBoard();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to join walk-in queue.");
    } finally {
      setIsJoining(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 space-y-8">
      {/* Header */}
      <div className="text-center space-y-2">
        <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-widest bg-amber-500/10 text-amber-400 border border-amber-500/30">
          {isSi ? "RUKA BARBER පෝලිම් පුවරුව" : "RUKA BARBER LIVE WALK-IN QUEUE"}
        </span>
        <h1 className="text-3xl font-bold font-serif text-stone-100">
          {isSi ? "සජීවී පෝලිම් තත්ත්වය" : "Live Walk-In Queue"}
        </h1>
        <p className="text-sm text-stone-400 max-w-xl mx-auto">
          {isSi
            ? "වෙන්කරවා ගත් වේලාවන්ට ප්‍රමුඛතාවය හිමිවේ. ඇස්තමේන්තුගත කාලයන් දළ වශයෙන් පමණි."
            : "Booked appointments retain priority. All wait times shown below are estimates and not guarantees."}
        </p>
      </div>

      {/* Queue Status Banner */}
      <div className="bg-stone-900 border border-stone-800 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span
            className={`w-3 h-3 rounded-full ${
              !board.config.isEnabled || board.config.isPaused
                ? "bg-red-500"
                : board.config.isFull
                  ? "bg-amber-500"
                  : "bg-emerald-500 animate-pulse"
            }`}
          />
          <div>
            <p className="text-sm font-semibold text-stone-100">
              {!board.config.isEnabled
                ? isSi ? "පෝලිම දැනට වසා ඇත" : "Walk-In Queue Closed"
                : board.config.isPaused
                  ? isSi ? "පෝලිම තාවකාලිකව නතර කර ඇත" : "Queue Temporarily Paused"
                  : board.config.isFull
                    ? isSi ? "පෝලිම සම්පූර්ණයෙන් පිරී ඇත" : "Queue Full"
                    : isSi ? "පෝලිම විවෘතයි" : "Walk-In Queue Open"}
            </p>
            <p className="text-xs text-stone-400">
              {board.config.currentWaitingCount} / {board.config.maxQueueSize}{" "}
              {isSi ? "දෙනෙක් රැඳී සිටී" : "active spots filled"}
            </p>
          </div>
        </div>
        <button
          onClick={refreshBoard}
          className="px-3 py-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-xs font-medium text-stone-200 transition-colors"
        >
          {isSi ? "යාවත්කාලීන කරන්න" : "Refresh Board"}
        </button>
      </div>

      {/* Personal Ticket Card */}
      {myTicket && (
        <div className="bg-emerald-950/40 border border-emerald-500/40 rounded-xl p-6 text-center space-y-2">
          <p className="text-xs uppercase tracking-wider text-emerald-400 font-semibold">
            {isSi ? "ඔබගේ පෝලිම් ටිකට්පත" : "Your Walk-In Ticket"}
          </p>
          <p className="text-4xl font-bold font-mono text-stone-100">{myTicket.tokenNumber}</p>
          <p className="text-sm text-stone-300">
            {isSi ? `පෝලිම් ස්ථානය: #${myTicket.position}` : `Current Position: #${myTicket.position}`}
          </p>
          <p className="text-xs text-amber-300">
            {myTicket.estimatedWaitMinutes !== null
              ? isSi
                ? `ඇස්තමේන්තුගත රැඳී සිටීම: ~මිනිත්තු ${myTicket.estimatedWaitMinutes} (තහවුරු කිරීමක් නොවේ)`
                : `Estimated wait (not a guarantee): ~${myTicket.estimatedWaitMinutes} mins`
              : isSi
                ? "ඇස්තමේන්තුගත කාලය ලබා ගත නොහැක"
                : "Estimate unavailable"}
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Live Public Board (Anonymized) */}
        <div className="lg:col-span-3 bg-stone-900 border border-stone-800 rounded-xl p-5 space-y-4">
          <h2 className="text-base font-semibold text-amber-400">
            {isSi ? "දැනට පෝලිමේ සිටින අය" : "Current Queue Board"}
          </h2>
          {board.items.length === 0 ? (
            <p className="text-sm text-stone-500 py-6 text-center">
              {isSi ? "දැනට පෝලිමේ කිසිවෙකු නොමැත." : "No walk-in guests currently in the queue."}
            </p>
          ) : (
            <div className="divide-y divide-stone-800">
              {board.items.map((item) => (
                <div key={item.id} className="py-3 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-bold text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded text-sm">
                      {item.tokenNumber}
                    </span>
                    <div>
                      <p className="text-sm font-medium text-stone-100">{item.displayLabel}</p>
                      <p className="text-xs text-stone-400">
                        {item.serviceName}
                        {item.assignedBarberName ? ` • ${item.assignedBarberName}` : ""}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span
                      className={`inline-block px-2 py-0.5 rounded text-[11px] font-semibold uppercase ${
                        item.status === "serving"
                          ? "bg-emerald-500/20 text-emerald-300"
                          : item.status === "called"
                            ? "bg-amber-500/20 text-amber-300"
                            : "bg-stone-800 text-stone-300"
                      }`}
                    >
                      {item.status}
                    </span>
                    <p className="text-[11px] text-stone-500 mt-1">
                      {item.status === "serving"
                        ? isSi ? "සේවාව සපයමින්" : "In Chair"
                        : item.estimatedWaitMinutes !== null
                          ? `~${item.estimatedWaitMinutes}m est.`
                          : isSi ? "ඇස්තමේන්තුව නොමැත" : "Estimate unavailable"}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Join via QR Form */}
        <div className="lg:col-span-2 bg-stone-900 border border-stone-800 rounded-xl p-5 space-y-4">
          <h2 className="text-base font-semibold text-stone-100">
            {isSi ? "QR මගින් පෝලිමට එක්වන්න" : "Join Walk-In Queue"}
          </h2>
          {error && (
            <div className="p-3 rounded-lg bg-red-950/60 border border-red-600/40 text-xs text-red-300">
              {error}
            </div>
          )}
          <form onSubmit={handleJoin} className="space-y-3">
            <div>
              <label className="block text-xs text-stone-400 mb-1">
                {isSi ? "QR කේතය" : "Salon QR Token"}
              </label>
              <input
                type="text"
                required
                placeholder="RKQ-..."
                value={qrToken}
                onChange={(e) => setQrToken(e.target.value)}
                className="w-full bg-stone-950 border border-stone-800 rounded-lg px-3 py-2 text-sm text-stone-200 font-mono"
              />
            </div>
            <div>
              <label className="block text-xs text-stone-400 mb-1">
                {isSi ? "ඔබගේ නම" : "Your Name"}
              </label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full bg-stone-950 border border-stone-800 rounded-lg px-3 py-2 text-sm text-stone-200"
              />
            </div>
            <div>
              <label className="block text-xs text-stone-400 mb-1">
                {isSi ? "දුරකථන අංකය" : "Mobile Number"}
              </label>
              <input
                type="tel"
                required
                placeholder="077 123 4567"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                className="w-full bg-stone-950 border border-stone-800 rounded-lg px-3 py-2 text-sm text-stone-200"
              />
            </div>
            <div>
              <label className="block text-xs text-stone-400 mb-1">
                {isSi ? "සේවාව තෝරන්න" : "Service"}
              </label>
              <select
                value={serviceId}
                onChange={(e) => setServiceId(e.target.value)}
                className="w-full bg-stone-950 border border-stone-800 rounded-lg px-3 py-2 text-sm text-stone-200"
              >
                {services.map((s) => (
                  <option key={s.id} value={s.id}>
                    {isSi ? s.name_si : s.name_en} ({s.duration_minutes}m)
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-stone-400 mb-1">
                {isSi ? "කැමති බාබර් (විකල්ප)" : "Preferred Barber (Optional)"}
              </label>
              <select
                value={preferredStaffId}
                onChange={(e) => setPreferredStaffId(e.target.value)}
                className="w-full bg-stone-950 border border-stone-800 rounded-lg px-3 py-2 text-sm text-stone-200"
              >
                <option value="">{isSi ? "ඕනෑම බාබර් කෙනෙක්" : "Any Available Barber"}</option>
                {staffList.map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.display_name}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              disabled={isJoining || !board.config.isEnabled || board.config.isPaused || board.config.isFull}
              className="w-full py-2.5 px-4 rounded-lg bg-amber-600 hover:bg-amber-500 disabled:bg-stone-800 disabled:text-stone-600 text-stone-950 font-semibold text-sm transition-colors"
            >
              {isJoining
                ? isSi ? "එක්වෙමින්..." : "Joining..."
                : isSi ? "පෝලිමට එක්වන්න" : "Join Walk-In Queue"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
