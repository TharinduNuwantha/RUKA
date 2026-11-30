"use client";

import * as React from "react";
import Link from "next/link";
import { Button, Card, Badge } from "@/components/ui";
import { formatLKR } from "@/lib/formatters";
import { MembershipPurchaseDialog } from "./membership-purchase-dialog";
import type { SupportedLocale } from "@/lib/constants";
import type { MembershipPlanWithEntitlements } from "@/server/membership/plans";

interface MembershipPlansListProps {
  plans: MembershipPlanWithEntitlements[];
  locale: SupportedLocale;
}

export function MembershipPlansList({ plans, locale }: MembershipPlansListProps) {
  const isSi = locale === "si";
  const [selectedPlan, setSelectedPlan] = React.useState<MembershipPlanWithEntitlements | null>(null);
  const [isDialogOpen, setIsDialogOpen] = React.useState(false);

  const handleSelectPlan = (plan: MembershipPlanWithEntitlements) => {
    setSelectedPlan(plan);
    setIsDialogOpen(true);
  };

  return (
    <>
      {/* Member Portal Banner */}
      <div className="mb-8 p-4 bg-[#68442E]/10 border border-[#68442E]/30 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
        <div>
          <div className="text-xs font-semibold text-[#E7DFD0]">
            {isSi ? "දැනටමත් සාමාජිකයෙක්ද?" : "Already a RUKA Club Member?"}
          </div>
          <div className="text-[11px] text-[#C7B89C]">
            {isSi
              ? "ඔබගේ ඩිජිටල් සාමාජික කාඩ්පත සහ ඉතිරි සේවා වාර පරීක්ෂා කිරීමට සාමාජික ද්වාරය වෙත පිවිසෙන්න."
              : "Access your digital membership card, remaining credit balances, and exclusive benefits."}
          </div>
        </div>
        <Link href={`/${locale}/members`}>
          <Button
            variant="outline"
            className="border-[#B18A58] text-[#B18A58] hover:bg-[#B18A58]/10 text-xs shrink-0"
          >
            {isSi ? "සාමාජික ද්වාරය (Digital Card)" : "Access Digital Card"}
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((plan) => (
          <Card
            key={plan.id}
            className="flex flex-col justify-between border-[#68442E]/40 bg-[#191714] p-6 rounded-xl hover:border-[#B18A58]/60 transition-all shadow-xl"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono uppercase tracking-widest text-[#B18A58]">
                  {plan.code}
                </span>
                <Badge variant="outline" className="text-[10px] border-[#68442E] text-[#C7B89C]">
                  {isSi ? `දින ${plan.cycle_days}` : `${plan.cycle_days} Days`}
                </Badge>
              </div>

              <h3 className="mt-3 font-heading text-xl font-bold text-[#E7DFD0]">
                {isSi ? plan.name_si : plan.name_en}
              </h3>
              <p className="mt-1 text-xs text-[#C7B89C]/80 min-h-[32px]">
                {isSi ? plan.description_si : plan.description_en}
              </p>

              <div className="my-5 p-4 rounded-lg bg-[#68442E]/10 border border-[#68442E]/20 text-center">
                <span className="text-3xl font-extrabold text-[#B18A58]">
                  {formatLKR(plan.price_lkr)}
                </span>
                <span className="block text-[10px] text-[#C7B89C] mt-0.5">
                  {isSi ? `දින ${plan.cycle_days}ක චක්‍රයක් සඳහා` : `per ${plan.cycle_days} days`}
                </span>
              </div>

              {/* Benefits */}
              <div className="space-y-2 pt-2 border-t border-[#68442E]/20">
                <div className="text-[10px] uppercase tracking-wider font-semibold text-[#C7B89C]">
                  {isSi ? "ඇතුළත් වරප්‍රසාද" : "Included Benefits"}
                </div>
                <ul className="space-y-2 text-xs text-[#E7DFD0]">
                  {plan.entitlements.map((e, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-[#B18A58] font-bold">✓</span>
                      <span>{isSi ? e.title_si : e.title_en}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-[#68442E]/30 space-y-3">
              {plan.terms_en && (
                <p className="text-[10px] text-[#C7B89C]/60 italic">
                  {isSi ? plan.terms_si : plan.terms_en}
                </p>
              )}
              <Button
                onClick={() => handleSelectPlan(plan)}
                className="w-full bg-[#B18A58] hover:bg-[#B18A58]/90 text-[#191714] font-semibold text-xs"
              >
                {isSi ? "සාමාජිකත්වය ලබාගන්න" : "Purchase Membership"}
              </Button>
            </div>
          </Card>
        ))}
      </div>

      <MembershipPurchaseDialog
        plan={selectedPlan}
        isOpen={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        locale={locale}
      />
    </>
  );
}
