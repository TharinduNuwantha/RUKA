"use client";

import * as React from "react";
import Link from "next/link";
import { Card, Button, Input, PhoneInput, Badge } from "@/components/ui";
import { DigitalMembershipCard } from "./digital-membership-card";
import { formatDate } from "@/lib/formatters";
import type { SupportedLocale } from "@/lib/constants";
import type { MemberPortalData } from "@/server/membership/purchase";

interface MemberPortalViewProps {
  locale: SupportedLocale;
  initialData?: MemberPortalData | null;
}

export function MemberPortalView({ locale, initialData }: MemberPortalViewProps) {
  const isSi = locale === "si";
  const [data, setData] = React.useState<MemberPortalData | null>(initialData || null);
  const [phone, setPhone] = React.useState("");
  const [membershipNo, setMembershipNo] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [isRenewing, setIsRenewing] = React.useState(false);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone && !membershipNo) {
      setError(
        isSi
          ? "කරුණාකර ඔබගේ දුරකථන අංකය හෝ සාමාජික අංකය ඇතුළත් කරන්න."
          : "Please enter your mobile phone number or membership number."
      );
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams();
      if (phone) params.set("phone", phone);
      if (membershipNo) params.set("membership_number", membershipNo);

      const res = await fetch(`/api/memberships/portal?${params.toString()}`);
      const json = await res.json();

      if (!res.ok) {
        throw new Error(json.error || "No membership record found.");
      }

      setData(json.data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Lookup failed.");
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  const handleRenew = async () => {
    if (!data?.membership) return;
    setIsRenewing(true);
    setError(null);

    try {
      const res = await fetch("/api/memberships/purchase", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          plan_id: data.membership.plan_id,
          customer_name: data.customer.full_name,
          customer_phone: data.customer.phone,
          customer_email: data.customer.email || undefined,
          payment_method: "online",
        }),
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to initiate renewal.");

      if (json.checkoutUrl && json.checkoutPayload) {
        // Construct and submit PayHere form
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
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Renewal failed");
      setIsRenewing(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Search / Lookup Form */}
      {!data && (
        <Card className="mx-auto max-w-lg p-6 sm:p-8 bg-[#191714] border-[#68442E]/40 rounded-xl space-y-6 shadow-2xl">
          <div className="text-center space-y-2">
            <h2 className="text-2xl font-bold text-[#E7DFD0]">
              {isSi ? "සාමාජික ද්වාරය වෙත පිවිසෙන්න" : "RUKA Member Portal"}
            </h2>
            <p className="text-xs text-[#C7B89C]">
              {isSi
                ? "ඔබගේ ඩිජිටල් සාමාජික කාඩ්පත, ඉතිරි සේවා වාර සහ වරප්‍රසාද පරීක්ෂා කිරීමට ඔබගේ දුරකථන අංකය ඇතුළත් කරන්න."
                : "Access your digital membership card, remaining service quotas, and booking privileges."}
            </p>
          </div>

          <form onSubmit={handleLookup} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#E7DFD0] mb-1">
                {isSi ? "ජංගම දුරකථන අංකය" : "Mobile Phone Number"}
              </label>
              <PhoneInput
                value={phone}
                onChange={setPhone}
                placeholder="077 123 4567"
                required={!membershipNo}
              />
            </div>

            <div className="relative flex py-1 items-center">
              <div className="flex-grow border-t border-[#68442E]/30" />
              <span className="flex-shrink mx-3 text-[10px] text-[#C7B89C] uppercase tracking-wider">
                {isSi ? "හෝ" : "or"}
              </span>
              <div className="flex-grow border-t border-[#68442E]/30" />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#E7DFD0] mb-1">
                {isSi ? "සාමාජික අංකය" : "Membership Number"}
              </label>
              <Input
                value={membershipNo}
                onChange={(e) => setMembershipNo(e.target.value)}
                placeholder="RK-MEM-..."
                className="font-mono text-xs uppercase"
              />
            </div>

            {error && (
              <div className="p-3 bg-red-950/40 border border-red-500/40 rounded text-xs text-red-300">
                {error}
              </div>
            )}

            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-[#B18A58] text-[#191714] font-semibold text-xs"
            >
              {loading ? (isSi ? "තහවුරු කරමින්..." : "Verifying...") : isSi ? "පිවිසෙන්න" : "Verify & Access Card"}
            </Button>
          </form>
        </Card>
      )}

      {/* Authenticated Member View */}
      {data && (
        <div className="space-y-8">
          {/* Action Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-[#68442E]/30 pb-4">
            <div>
              <h2 className="text-xl font-bold text-[#E7DFD0]">
                {isSi ? "සාදරයෙන් පිළිගනිමු," : "Welcome back,"} {data.customer.full_name}
              </h2>
              <p className="text-xs text-[#C7B89C]">
                {isSi ? "ඔබගේ 30 දින සාමාජිකත්ව වරප්‍රසාද" : "Your 30-Day Grooming Pass Privileges"}
              </p>
            </div>
            <Button
              variant="outline"
              onClick={() => setData(null)}
              className="text-xs border-[#68442E] text-[#C7B89C] hover:text-[#E7DFD0]"
            >
              {isSi ? "වෙනත් ගිණුමකට මාරුවන්න" : "Switch Account"}
            </Button>
          </div>

          {/* Digital Card Showcase */}
          {data.membership ? (
            <DigitalMembershipCard
              customer={data.customer}
              membership={data.membership}
              cycle={data.currentCycle}
              locale={locale}
            />
          ) : (
            <Card className="p-8 text-center bg-[#191714] border-[#68442E]/30 rounded-xl space-y-3">
              <div className="text-3xl text-[#B18A58]">💳</div>
              <div className="text-sm font-semibold text-[#E7DFD0]">
                {isSi ? "සක්‍රිය සාමාජිකත්වයක් නොමැත" : "No Active Membership Found"}
              </div>
              <p className="text-xs text-[#C7B89C] max-w-md mx-auto">
                {isSi
                  ? "අපගේ දින 30ක විශේෂ කොණ්ඩ මෝස්තර සාමාජිකත්ව පැකේජයක් තෝරාගෙන මුදල් ඉතිරි කරගන්න."
                  : "Enjoy unlimited privileges and whole-rupee savings by joining our 30-day membership club."}
              </p>
              <Link href={`/${locale}/memberships`}>
                <Button className="bg-[#B18A58] text-[#191714] font-semibold text-xs">
                  {isSi ? "සාමාජික පැකේජ බලන්න" : "Explore Membership Plans"}
                </Button>
              </Link>
            </Card>
          )}

          {/* Entitlement Quotas & Benefits */}
          {data.membership && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Entitlement Balances */}
              <Card className="p-6 bg-[#191714] border-[#68442E]/30 rounded-xl space-y-4">
                <h3 className="text-sm font-bold tracking-wider uppercase text-[#B18A58]">
                  {isSi ? "ඇතුළත් සේවා වාර ශේෂය" : "Included Service Quotas"}
                </h3>

                {data.entitlements.length === 0 ? (
                  <p className="text-xs text-[#C7B89C]">
                    {isSi ? "සේවා වාර තොරතුරු නොමැත." : "No specific service quotas allocated."}
                  </p>
                ) : (
                  <div className="space-y-4">
                    {data.entitlements.map((ent, idx) => (
                      <div key={idx} className="space-y-1.5 border-b border-[#68442E]/20 pb-3 last:border-none">
                        <div className="flex justify-between text-xs">
                          <span className="font-semibold text-[#E7DFD0]">{ent.serviceName}</span>
                          <span className="font-mono text-[#B18A58] font-bold">
                            {ent.remaining} / {ent.totalGranted} {isSi ? "ඉතිරියි" : "remaining"}
                          </span>
                        </div>
                        {/* Progress Bar */}
                        <div className="h-2 w-full rounded-full bg-black/40 overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-[#B18A58] to-[#D4AF37] transition-all"
                            style={{
                              width: `${ent.totalGranted > 0 ? (ent.remaining / ent.totalGranted) * 100 : 0}%`,
                            }}
                          />
                        </div>
                        {ent.reserved > 0 && (
                          <div className="text-[10px] text-[#A7885A]">
                            ⏳ {ent.reserved} {isSi ? "වරක් ඉදිරි හමුවීමක් සඳහා වෙන්කර ඇත" : "held in upcoming reservation"}
                          </div>
                        )}
                        {ent.discountPercent > 0 && (
                          <div className="text-[10px] text-emerald-400">
                            🏷️ {ent.discountPercent}% {isSi ? "වට්ටමක් අමතර සේවා සඳහා" : "discount on additional add-ons"}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </Card>

              {/* Privileges & Actions */}
              <Card className="p-6 bg-[#191714] border-[#68442E]/30 rounded-xl space-y-6 flex flex-col justify-between">
                <div className="space-y-3">
                  <h3 className="text-sm font-bold tracking-wider uppercase text-[#B18A58]">
                    {isSi ? "සාමාජික වරප්‍රසාද සහ ප්‍රතිලාභ" : "Member Privileges"}
                  </h3>

                  <ul className="space-y-2 text-xs text-[#C7B89C]">
                    <li className="flex items-center gap-2">
                      <span className="text-emerald-400">✓</span>
                      <span>{isSi ? "ප්‍රමුඛතා හමුවීම් වෙන්කිරීම" : "Priority scheduling access"}</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="text-emerald-400">✓</span>
                      <span>{isSi ? "ප්‍රියතම ප්‍රවීණ බාබර් ශිල්පියා තෝරාගැනීම" : "Preferred master barber selection"}</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="text-emerald-400">✓</span>
                      <span>{isSi ? "නොමිලේ පානීය සංග්‍රහ" : "Complimentary Ceylon tea/espresso service"}</span>
                    </li>
                  </ul>
                </div>

                {/* CTAs */}
                <div className="space-y-2 pt-4 border-t border-[#68442E]/30">
                  <Link href={`/${locale}/book?member=${data.membership.membership_number}`}>
                    <Button className="w-full bg-[#B18A58] text-[#191714] font-semibold text-xs py-2.5">
                      {isSi ? "සාමාජික වරප්‍රසාද සහිතව වේලාවක් වෙන්කරන්න" : "Book with Member Privileges"}
                    </Button>
                  </Link>

                  {/* Manual Renewal (No silent auto-billing) */}
                  <Button
                    variant="outline"
                    onClick={handleRenew}
                    disabled={isRenewing}
                    className="w-full border-[#68442E] text-[#E7DFD0] hover:bg-[#68442E]/20 text-xs"
                  >
                    {isRenewing
                      ? isSi ? "සැකසෙමින් පවතී..." : "Initiating Renewal..."
                      : isSi ? "🔄 සාමාජිකත්වය අලුත් කරන්න (Manual Renewal)" : "🔄 Renew 30-Day Cycle"}
                  </Button>
                  <p className="text-[10px] text-center text-[#C7B89C]">
                    {isSi
                      ? "ස්වයංක්‍රීයව කාඩ්පතෙන් මුදල් අය නොකෙරේ. ඔබ විසින් තහවුරු කළ විට පමණක් නව දින 30ක වටයක් ආරම්භ වේ."
                      : "Zero auto-renewal. Card details are never stored. Renewal initiates a new 30-day cycle upon your authorization."}
                  </p>
                </div>
              </Card>
            </div>
          )}

          {/* Past Cycles History */}
          {data.cycleHistory.length > 0 && (
            <Card className="p-6 bg-[#191714] border-[#68442E]/30 rounded-xl space-y-3">
              <h3 className="text-xs font-bold tracking-wider uppercase text-[#B18A58]">
                {isSi ? "පසුගිය සාමාජික වටයන්" : "Cycle History"}
              </h3>
              <div className="divide-y divide-[#68442E]/20 text-xs text-[#C7B89C]">
                {data.cycleHistory.map((c) => (
                  <div key={c.id} className="py-2 flex justify-between items-center">
                    <div>
                      <span className="font-semibold text-[#E7DFD0]">Cycle #{c.cycle_number}</span>
                      <span className="text-[10px] ml-2 text-[#C7B89C]">
                        {formatDate(c.start_at, locale)} – {formatDate(c.end_at, locale)}
                      </span>
                    </div>
                    <Badge variant={c.status === "active" ? "success" : "default"} className="text-[10px]">
                      {c.status}
                    </Badge>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
