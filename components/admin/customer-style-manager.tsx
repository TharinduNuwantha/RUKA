"use client";

import React, { useState } from "react";
import type { Customer, CustomerStyleProfile } from "@/types/database";

interface CustomerStyleManagerProps {
  customers: Customer[];
  initialProfiles: Record<string, CustomerStyleProfile | null>;
}

export function CustomerStyleManager({
  customers,
  initialProfiles,
}: CustomerStyleManagerProps) {
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>(customers[0]?.id || "");
  const [profile, setProfile] = useState<CustomerStyleProfile | null>(
    customers[0] ? initialProfiles[customers[0].id] || null : null
  );
  const [haircutName, setHaircutName] = useState(profile?.haircut_name || "");
  const [fadeType, setFadeType] = useState(profile?.fade_type || "");
  const [guardNumber, setGuardNumber] = useState(profile?.guard_number || "");
  const [topLength, setTopLength] = useState(profile?.top_length || "");
  const [beardStyle, setBeardStyle] = useState(profile?.beard_style || "");
  const [productsUsed, setProductsUsed] = useState(profile?.products_used || "");
  const [quietAppointment, setQuietAppointment] = useState(profile?.quiet_appointment || false);
  const [customerNotes, setCustomerNotes] = useState(profile?.customer_notes || "");
  const [internalStaffNotes, setInternalStaffNotes] = useState(profile?.internal_staff_notes || "");
  const [consentGranted, setConsentGranted] = useState(profile?.photo_consent_granted || false);
  const [statusMsg, setStatusMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const loadCustomerProfile = async (cid: string) => {
    setSelectedCustomerId(cid);
    setStatusMsg(null);
    try {
      const res = await fetch(`/api/admin/customers/${cid}/style-profile`);
      const data = await res.json();
      if (data.success) {
        const p: CustomerStyleProfile | null = data.profile;
        setProfile(p);
        setHaircutName(p?.haircut_name || "");
        setFadeType(p?.fade_type || "");
        setGuardNumber(p?.guard_number || "");
        setTopLength(p?.top_length || "");
        setBeardStyle(p?.beard_style || "");
        setProductsUsed(p?.products_used || "");
        setQuietAppointment(p?.quiet_appointment || false);
        setCustomerNotes(p?.customer_notes || "");
        setInternalStaffNotes(p?.internal_staff_notes || "");
        setConsentGranted(p?.photo_consent_granted || false);
      }
    } catch {
      setStatusMsg({ type: "error", text: "Failed to fetch customer style profile." });
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomerId) return;
    setIsSaving(true);
    setStatusMsg(null);

    try {
      const res = await fetch(`/api/admin/customers/${selectedCustomerId}/style-profile`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          haircut_name: haircutName || null,
          fade_type: fadeType || null,
          guard_number: guardNumber || null,
          top_length: topLength || null,
          beard_style: beardStyle || null,
          products_used: productsUsed || null,
          quiet_appointment: quietAppointment,
          customer_notes: customerNotes || null,
          internal_staff_notes: internalStaffNotes || null,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error);
      setProfile(data.profile);
      setStatusMsg({ type: "success", text: "Style profile saved." });
    } catch (err: unknown) {
      setStatusMsg({ type: "error", text: err instanceof Error ? err.message : "Save failed." });
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleConsent = async (granted: boolean) => {
    if (!selectedCustomerId) return;
    try {
      const res = await fetch(`/api/admin/customers/${selectedCustomerId}/photos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "consent", granted }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error);
      setConsentGranted(data.profile.photo_consent_granted);
      setStatusMsg({
        type: "success",
        text: granted
          ? "Explicit photo consent recorded."
          : "Photo consent revoked — all active private reference photos disabled.",
      });
    } catch (err: unknown) {
      setStatusMsg({ type: "error", text: err instanceof Error ? err.message : "Consent update failed." });
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Customer Directory */}
      <div className="bg-stone-900 border border-stone-800 rounded-xl p-5 space-y-3">
        <h3 className="text-sm font-semibold text-amber-400">Customers</h3>
        <div className="divide-y divide-stone-800">
          {customers.map((c) => (
            <button
              key={c.id}
              onClick={() => loadCustomerProfile(c.id)}
              className={`w-full text-left py-3 px-3 rounded-lg transition-colors ${
                selectedCustomerId === c.id
                  ? "bg-amber-500/15 border border-amber-500/30"
                  : "hover:bg-stone-800/50"
              }`}
            >
              <p className="text-sm font-semibold text-stone-100">{c.full_name}</p>
              <p className="text-xs text-stone-400 font-mono">{c.phone}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Style Profile Form & Private Photo Consent */}
      <div className="lg:col-span-2 space-y-6">
        {statusMsg && (
          <div
            className={`p-3 rounded-lg text-xs ${
              statusMsg.type === "success"
                ? "bg-emerald-950/60 border border-emerald-600/40 text-emerald-300"
                : "bg-red-950/60 border border-red-600/40 text-red-300"
            }`}
          >
            {statusMsg.text}
          </div>
        )}

        <form
          onSubmit={handleSave}
          className="bg-stone-900 border border-stone-800 rounded-xl p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-stone-100">Grooming & Style Preferences</h3>
            <label className="flex items-center gap-2 text-xs text-stone-300 cursor-pointer">
              <input
                type="checkbox"
                checked={quietAppointment}
                onChange={(e) => setQuietAppointment(e.target.checked)}
                className="rounded border-stone-700 bg-stone-950 text-amber-500"
              />
              Quiet Appointment Preferred
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs text-stone-400 mb-1">Haircut Name</label>
              <input
                type="text"
                placeholder="e.g. Executive Taper"
                value={haircutName}
                onChange={(e) => setHaircutName(e.target.value)}
                className="w-full bg-stone-950 border border-stone-800 rounded-lg px-3 py-2 text-xs text-stone-200"
              />
            </div>
            <div>
              <label className="block text-xs text-stone-400 mb-1">Fade Type / Height</label>
              <input
                type="text"
                placeholder="e.g. Mid Drop Fade"
                value={fadeType}
                onChange={(e) => setFadeType(e.target.value)}
                className="w-full bg-stone-950 border border-stone-800 rounded-lg px-3 py-2 text-xs text-stone-200"
              />
            </div>
            <div>
              <label className="block text-xs text-stone-400 mb-1">Guard Number</label>
              <input
                type="text"
                placeholder="e.g. #1.5 blending to #2"
                value={guardNumber}
                onChange={(e) => setGuardNumber(e.target.value)}
                className="w-full bg-stone-950 border border-stone-800 rounded-lg px-3 py-2 text-xs text-stone-200"
              />
            </div>
            <div>
              <label className="block text-xs text-stone-400 mb-1">Top Length</label>
              <input
                type="text"
                placeholder="e.g. Scissor trim, 2 inches"
                value={topLength}
                onChange={(e) => setTopLength(e.target.value)}
                className="w-full bg-stone-950 border border-stone-800 rounded-lg px-3 py-2 text-xs text-stone-200"
              />
            </div>
            <div>
              <label className="block text-xs text-stone-400 mb-1">Beard Style</label>
              <input
                type="text"
                placeholder="e.g. Boxed with razor cheek line"
                value={beardStyle}
                onChange={(e) => setBeardStyle(e.target.value)}
                className="w-full bg-stone-950 border border-stone-800 rounded-lg px-3 py-2 text-xs text-stone-200"
              />
            </div>
            <div>
              <label className="block text-xs text-stone-400 mb-1">Products Used</label>
              <input
                type="text"
                placeholder="e.g. Matte Clay"
                value={productsUsed}
                onChange={(e) => setProductsUsed(e.target.value)}
                className="w-full bg-stone-950 border border-stone-800 rounded-lg px-3 py-2 text-xs text-stone-200"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-stone-400 mb-1">
                Customer-Visible Preferences
              </label>
              <textarea
                rows={3}
                value={customerNotes}
                onChange={(e) => setCustomerNotes(e.target.value)}
                className="w-full bg-stone-950 border border-stone-800 rounded-lg px-3 py-2 text-xs text-stone-200"
              />
            </div>
            <div>
              <label className="block text-xs text-amber-400 mb-1">
                Internal Staff Operational Notes (Private)
              </label>
              <textarea
                rows={3}
                value={internalStaffNotes}
                onChange={(e) => setInternalStaffNotes(e.target.value)}
                className="w-full bg-stone-950 border border-amber-500/30 rounded-lg px-3 py-2 text-xs text-stone-200"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSaving}
            className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-stone-950 font-semibold text-xs rounded-lg transition-colors"
          >
            {isSaving ? "Saving..." : "Save Style Profile"}
          </button>
        </form>

        {/* Private Reference Photo Consent Panel */}
        <div className="bg-stone-900 border border-stone-800 rounded-xl p-6 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-stone-100">
                Private Reference Photos & Consent
              </h3>
              <p className="text-xs text-stone-400">
                Stored in private bucket with short-lived signed URLs. Never published to the salon gallery.
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleToggleConsent(!consentGranted)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                consentGranted
                  ? "bg-red-600/20 text-red-300 border border-red-500/30 hover:bg-red-600/30"
                  : "bg-emerald-600/20 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-600/30"
              }`}
            >
              {consentGranted ? "Revoke Photo Consent" : "Record Explicit Consent"}
            </button>
          </div>
          <p className="text-xs text-stone-300">
            Consent Status:{" "}
            <span className={consentGranted ? "text-emerald-400 font-semibold" : "text-amber-400 font-semibold"}>
              {consentGranted ? "Granted (Active)" : "Not Granted / Revoked"}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
