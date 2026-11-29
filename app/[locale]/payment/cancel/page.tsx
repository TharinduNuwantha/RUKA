"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button, Card, Badge } from "@/components/ui";
import type { SupportedLocale } from "@/lib/constants";

function PaymentCancelContent({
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
        <div className="text-5xl">🛑</div>
        <Badge variant="warning" className="text-xs bg-[#B18A58]/20 text-[#B18A58]">
          {isSi ? "අවලංගු කරන ලදී" : "Payment Cancelled"}
        </Badge>
        <h2 className="text-2xl font-bold text-[#E7DFD0]">
          {isSi ? "ගෙවීම අවලංගු කෙරිණි" : "Payment Was Cancelled"}
        </h2>
        <p className="text-xs text-[#C7B89C]">
          {isSi
            ? "ඔබ PayHere දොරටුවේදී ගෙවීම අවලංගු කළ අතර ඔබගේ ගිණුමෙන් කිසිදු මුදලක් අය නොවුණි."
            : "You cancelled the transaction at the PayHere checkout window. No funds were debited."}
        </p>

        {orderId && (
          <div className="p-3 bg-black/40 border border-[#68442E]/30 rounded text-xs text-[#C7B89C]">
            {isSi ? "ඇණවුම් අංකය" : "Order Reference"}: <span className="font-mono text-[#E7DFD0]">{orderId}</span>
          </div>
        )}

        <div className="pt-4 flex flex-col gap-2">
          <Link href={`/${locale}/book`}>
            <Button className="w-full bg-[#B18A58] text-[#191714] text-xs font-semibold">
              {isSi ? "නැවත වෙන්කිරීමකට යන්න" : "Return to Booking Desk"}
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

export default function PaymentCancelPage(props: {
  params: Promise<{ locale: string }>;
}) {
  return (
    <React.Suspense fallback={<div className="p-8 text-center text-[#C7B89C]">Loading...</div>}>
      <PaymentCancelContent {...props} />
    </React.Suspense>
  );
}
