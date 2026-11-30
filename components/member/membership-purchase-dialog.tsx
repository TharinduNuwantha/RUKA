"use client";

import * as React from "react";
import { Dialog, Button, Input, PhoneInput } from "@/components/ui";
import { formatLKR } from "@/lib/formatters";
import type { SupportedLocale } from "@/lib/constants";
import type { MembershipPlan } from "@/types/database";

interface MembershipPurchaseDialogProps {
  plan: MembershipPlan | null;
  isOpen: boolean;
  onClose: () => void;
  locale: SupportedLocale;
}

export function MembershipPurchaseDialog({
  plan,
  isOpen,
  onClose,
  locale,
}: MembershipPurchaseDialogProps) {
  const isSi = locale === "si";
  const [customerName, setCustomerName] = React.useState("");
  const [customerPhone, setCustomerPhone] = React.useState("");
  const [customerEmail, setCustomerEmail] = React.useState("");
  const [paymentMethod, setPaymentMethod] = React.useState<"online" | "pay_at_salon">("online");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [instructions, setInstructions] = React.useState<string | null>(null);

  if (!plan) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setInstructions(null);

    try {
      const res = await fetch("/api/memberships/purchase", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          plan_id: plan.id,
          customer_name: customerName,
          customer_phone: customerPhone,
          customer_email: customerEmail || undefined,
          payment_method: paymentMethod,
        }),
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to process membership request.");

      if (paymentMethod === "online" && json.checkoutUrl && json.checkoutPayload) {
        // Construct and submit PayHere checkout form
        const form = document.createElement("form");
        form.method = "POST";
        form.action = json.checkoutUrl;

        Object.entries(json.checkoutPayload).forEach(([key, val]) => {
          const input = document.createElement("input");
          input.type = "hidden";
          input.name = key;
          input.value = String(val);
          form.appendChild(input);
        });

        document.body.appendChild(form);
        form.submit();
      } else {
        // Offline payment pending
        setInstructions(
          json.instructions ||
            (isSi
              ? "ඔබගේ සාමාජික ඉල්ලීම සාර්ථකව සටහන් විය. සාලෝනය වෙත පැමිණ ගෙවීම සම්පූර්ණ කරන්න."
              : "Your membership registration has been recorded. Please complete payment at the salon desk to activate benefits.")
        );
        setLoading(false);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Error processing purchase.");
      setLoading(false);
    }
  };

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title={isSi ? "සාමාජිකත්වය ලබාගැනීම" : "Purchase 30-Day Membership"}
    >
      <div className="space-y-4 text-xs text-[#E7DFD0]">
        <div className="p-3 bg-black/40 border border-[#68442E]/30 rounded-lg flex justify-between items-center">
          <div>
            <div className="font-semibold text-sm text-[#B18A58]">
              {isSi ? plan.name_si : plan.name_en}
            </div>
            <div className="text-[11px] text-[#C7B89C]">
              {isSi ? `දින ${plan.cycle_days}ක චක්‍රය` : `${plan.cycle_days} Days Cycle`}
            </div>
          </div>
          <div className="text-right">
            <div className="text-base font-bold text-[#E7DFD0]">{formatLKR(plan.price_lkr)}</div>
            <div className="text-[10px] text-[#C7B89C]">LKR Whole Rupees</div>
          </div>
        </div>

        {instructions ? (
          <div className="p-4 bg-emerald-950/40 border border-emerald-500/40 rounded-lg space-y-3 text-center">
            <div className="text-2xl text-emerald-400">✓</div>
            <div className="text-xs font-semibold text-[#E7DFD0]">{instructions}</div>
            <Button
              onClick={onClose}
              className="bg-[#B18A58] text-[#191714] font-semibold text-xs mt-2"
            >
              {isSi ? "හරි" : "Close"}
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="block text-[11px] font-semibold text-[#C7B89C] mb-1">
                {isSi ? "සම්පූර්ණ නම" : "Full Name"}
              </label>
              <Input
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Kamal Silva"
                required
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#C7B89C] mb-1">
                {isSi ? "ජංගම දුරකථන අංකය" : "Mobile Phone (Sri Lanka)"}
              </label>
              <PhoneInput
                value={customerPhone}
                onChange={setCustomerPhone}
                placeholder="077 123 4567"
                required
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#C7B89C] mb-1">
                {isSi ? "විද්‍යුත් තැපෑල (විකල්ප)" : "Email Address (Optional)"}
              </label>
              <Input
                type="email"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                placeholder="kamal@example.com"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#C7B89C] mb-1">
                {isSi ? "ගෙවීම් ක්‍රමය" : "Payment Method"}
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod("online")}
                  className={`p-2.5 rounded border text-left transition-all ${
                    paymentMethod === "online"
                      ? "border-[#B18A58] bg-[#B18A58]/20 text-[#E7DFD0]"
                      : "border-[#68442E]/40 bg-black/20 text-[#C7B89C]"
                  }`}
                >
                  <div className="font-semibold text-xs">{isSi ? "මාර්ගගත ගෙවීම" : "Pay Online"}</div>
                  <div className="text-[10px] text-[#C7B89C]">PayHere (VISA / MASTER)</div>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod("pay_at_salon")}
                  className={`p-2.5 rounded border text-left transition-all ${
                    paymentMethod === "pay_at_salon"
                      ? "border-[#B18A58] bg-[#B18A58]/20 text-[#E7DFD0]"
                      : "border-[#68442E]/40 bg-black/20 text-[#C7B89C]"
                  }`}
                >
                  <div className="font-semibold text-xs">{isSi ? "සැලෝන් එකේදී ගෙවීම" : "Pay at Salon"}</div>
                  <div className="text-[10px] text-[#C7B89C]">Cash / POS / QR</div>
                </button>
              </div>
            </div>

            {error && (
              <div className="p-2.5 bg-red-950/40 border border-red-500/40 rounded text-xs text-red-300">
                {error}
              </div>
            )}

            <div className="pt-2 flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={loading}
                className="border-[#68442E] text-[#C7B89C] text-xs"
              >
                {isSi ? "අවලංගු කරන්න" : "Cancel"}
              </Button>
              <Button
                type="submit"
                disabled={loading}
                className="bg-[#B18A58] text-[#191714] font-semibold text-xs"
              >
                {loading
                  ? isSi ? "සැකසෙමින් පවතී..." : "Processing..."
                  : paymentMethod === "online"
                  ? isSi ? "PayHere වෙත යන්න" : "Proceed to PayHere"
                  : isSi ? "ඉල්ලීම සටහන් කරන්න" : "Register Request"}
              </Button>
            </div>
          </form>
        )}
      </div>
    </Dialog>
  );
}
