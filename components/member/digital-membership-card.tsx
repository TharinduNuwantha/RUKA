import * as React from "react";
import { Card, Badge } from "@/components/ui";
import { formatDate } from "@/lib/formatters";
import type { SupportedLocale } from "@/lib/constants";
import type { CustomerMembership, MembershipCycle, Customer } from "@/types/database";

interface DigitalMembershipCardProps {
  customer: Customer;
  membership: CustomerMembership;
  cycle: MembershipCycle | null;
  locale: SupportedLocale;
}

export function DigitalMembershipCard({
  customer,
  membership,
  cycle,
  locale,
}: DigitalMembershipCardProps) {
  const isSi = locale === "si";
  const snapshot = membership.plan_snapshot as {
    name_en?: string;
    name_si?: string;
    code?: string;
    price_lkr?: number;
  };

  const planName = isSi ? snapshot?.name_si || snapshot?.name_en : snapshot?.name_en;
  const isActive = membership.status === "active" && cycle?.status === "active";
  const isPending = membership.status === "pending";

  return (
    <div className="relative mx-auto w-full max-w-md overflow-hidden rounded-2xl p-[2px] bg-gradient-to-br from-[#B18A58] via-[#68442E] to-[#191714] shadow-2xl">
      <Card className="relative h-56 w-full rounded-[14px] bg-gradient-to-br from-[#241F1A] via-[#1C1814] to-[#12100E] p-6 text-[#E7DFD0] border-none flex flex-col justify-between">
        {/* Card Header */}
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-heading text-lg font-bold tracking-wider text-[#B18A58]">
                RUKA
              </span>
              <span className="text-[10px] tracking-widest uppercase text-[#C7B89C]/80">
                Gentlemen&apos;s Club
              </span>
            </div>
            <div className="text-xs font-semibold text-[#E7DFD0] mt-0.5">
              {planName || "30-Day Grooming Pass"}
            </div>
          </div>

          <Badge
            variant={isActive ? "success" : isPending ? "warning" : "danger"}
            className="text-[10px] font-mono tracking-wider uppercase px-2 py-0.5"
          >
            {isActive
              ? isSi ? "සක්‍රියයි" : "ACTIVE"
              : isPending
              ? isSi ? "පොරොත්තුවේ" : "PENDING SETTLEMENT"
              : isSi ? "කල් ඉකුත් වී ඇත" : "EXPIRED"}
          </Badge>
        </div>

        {/* Card Chip & Seal Accent */}
        <div className="flex items-center justify-between">
          {/* Stylized metallic smart chip */}
          <div className="h-8 w-11 rounded bg-gradient-to-r from-[#D4AF37] via-[#AA771C] to-[#85581A] p-[2px] opacity-90 shadow">
            <div className="h-full w-full rounded-sm border border-black/30 flex items-center justify-center">
              <div className="h-3 w-4 border border-black/20 rounded-xs" />
            </div>
          </div>

          {/* Authentic RUKA seal stamp */}
          <div className="text-right">
            <div className="text-[9px] uppercase tracking-wider text-[#C7B89C]/60">
              {isSi ? "සාමාජික අංකය" : "Member No."}
            </div>
            <div className="font-mono text-xs font-bold tracking-widest text-[#E7DFD0]">
              {membership.membership_number}
            </div>
          </div>
        </div>

        {/* Card Footer: Member Name & Expiry */}
        <div className="flex items-end justify-between border-t border-[#68442E]/30 pt-3">
          <div>
            <div className="text-[9px] uppercase tracking-wider text-[#C7B89C]/60">
              {isSi ? "සාමාජිකයා" : "Member"}
            </div>
            <div className="text-sm font-semibold tracking-wide text-[#E7DFD0] capitalize truncate max-w-[200px]">
              {customer.full_name}
            </div>
          </div>

          <div className="text-right">
            <div className="text-[9px] uppercase tracking-wider text-[#C7B89C]/60">
              {isSi ? "වලංගු කාලය" : "Valid Until"}
            </div>
            <div className="font-mono text-xs font-bold text-[#B18A58]">
              {cycle?.end_at ? formatDate(cycle.end_at, locale) : isPending ? "Pending" : "Expired"}
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
