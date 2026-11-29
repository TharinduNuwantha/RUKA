"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button, Card, Badge } from "@/components/ui";
import type { SupportedLocale } from "@/lib/constants";

function PaymentPendingContent({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const [locale, setLocale] = React.useState<SupportedLocale>("en");
  const isSi = locale === "si";

  React.useEffect(() => {
    params.then((p) => setLocale(p.locale as SupportedLocale));
  }, [params]);

  const searchParams = useSearchParams();
  const orderId = searchParams.get("order_id");

  return (
    <div className="mx-auto max-w-lg px-4 py-16 text-center">
      <Card className="p-8 bg-[#191714] border-[#68442E]/40 rounded-xl space-y-6 shadow-2xl">
        <div className="text-5xl animate-pulse">⏳</div>
        <Badge variant="warning" className="text-xs bg-[#B18A58]/20 text-[#B18A58]">
          {isSi ? "සැකසෙමින් පවතී" : "Settlement Pending"}
        </Badge>
        <h2 className="text-2xl font-bold text-[#E7DFD0]">
          {isSi ? "ගෙවීම තහවුරු වෙමින් පවතී" : "Awaiting Bank Settlement"}
        </h2>
        <p className="text-xs text-[#C7B89C]">
          {isSi
            ? "ඔබගේ ගෙවීම් දොරටුවේ තහවුරු කිරීම අපගේ පද්ධතිය වෙත ලැබෙන තෙක් රැඳී සිටින්න. තහවුරු වූ පසු ඔබේ සේවාව ස්වයංක්‍රීයව ක්‍රියාත්මක වේ."
            : "Your transaction was initiated and is awaiting final settlement confirmation from the bank. Your order will be confirmed once authoritative webhook confirmation is processed."}
        </p>

        {orderId && (
          <div className="p-3 bg-black/40 border border-[#68442E]/30 rounded text-xs text-[#C7B89C]">
            {isSi ? "ඇණවුම් අංකය" : "Order Reference"}: <span className="font-mono text-[#E7DFD0]">{orderId}</span>
          </div>
        )}

        <div className="pt-4 flex flex-col gap-2">
          <Link href={`/${locale}/payment/return?order_id=${encodeURIComponent(orderId || "")}`}>
            <Button className="w-full bg-[#B18A58] text-[#191714] text-xs font-semibold">
              {isSi ? "තත්ත්වය පරීක්ෂා කරන්න" : "Check Status"}
            </Button>
          </Link>
          <Link href={`/${locale}`}>
            <Button variant="outline" className="w-full border-[#68442E] text-[#E7DFD0] text-xs">
              {isSi ? "මුල් පිටුවට" : "Return to Home"}
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}

export default function PaymentPendingPage(props: {
  params: Promise<{ locale: string }>;
}) {
  return (
    <React.Suspense fallback={<div className="p-8 text-center text-[#C7B89C]">Loading...</div>}>
      <PaymentPendingContent {...props} />
    </React.Suspense>
  );
}
