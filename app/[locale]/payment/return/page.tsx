"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button, Card, Badge } from "@/components/ui";
import { formatLKR } from "@/lib/formatters";
import type { SupportedLocale } from "@/lib/constants";

interface IntentStatus {
  order_id: string;
  purpose: string;
  expected_amount_lkr: number;
  currency: string;
  status: "pending" | "processing" | "successful" | "failed" | "cancelled" | "expired";
  expires_at: string;
}

function PaymentReturnContent({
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

  const [intent, setIntent] = React.useState<IntentStatus | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!orderId) {
      setError("No order reference provided in return URL.");
      setLoading(false);
      return;
    }

    let intervalId: NodeJS.Timeout;

    const checkStatus = async () => {
      try {
        const res = await fetch(`/api/payments/intent-status?order_id=${encodeURIComponent(orderId)}`);
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || "Failed to retrieve payment state from server.");
        }

        setIntent(data.intent);

        // If status resolved to successful, failed, or cancelled, stop polling
        if (data.intent.status !== "pending" && data.intent.status !== "processing") {
          clearInterval(intervalId);
        }
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "Error checking payment status.");
      } finally {
        setLoading(false);
      }
    };

    // Immediate check
    checkStatus();

    // Poll every 3 seconds for webhook settlement
    intervalId = setInterval(checkStatus, 3000);

    return () => clearInterval(intervalId);
  }, [orderId]);

  return (
    <div className="mx-auto max-w-lg px-4 py-16 text-center">
      <Card className="p-8 bg-[#191714] border-[#68442E]/40 rounded-xl space-y-6 shadow-2xl">
        {loading ? (
          <div className="space-y-4">
            <div className="text-4xl animate-bounce">⏳</div>
            <h2 className="text-xl font-bold text-[#E7DFD0]">
              {isSi ? "ගෙවීම් තත්ත්වය තහවුරු කරමින්..." : "Verifying Payment with Gateway..."}
            </h2>
            <p className="text-xs text-[#C7B89C]">
              {isSi
                ? "කරුණාකර රැඳී සිටින්න. බැංකු දොරටුවේ තහවුරු කිරීම අපගේ සේවාදායකය විසින් පරීක්ෂා කෙරේ."
                : "Authoritative gateway confirmation is being checked directly from our server. Please do not refresh."}
            </p>
          </div>
        ) : error ? (
          <div className="space-y-4">
            <div className="text-4xl">⚠️</div>
            <h2 className="text-xl font-bold text-red-400">
              {isSi ? "ගෙවීම් තොරතුරු සොයාගත නොහැකි විය" : "Payment Verification Error"}
            </h2>
            <p className="text-xs text-[#C7B89C]">{error}</p>
            <Link href={`/${locale}`}>
              <Button className="bg-[#B18A58] text-[#191714] text-xs font-semibold">
                {isSi ? "මුල් පිටුවට" : "Return to Home"}
              </Button>
            </Link>
          </div>
        ) : intent?.status === "successful" ? (
          <div className="space-y-4">
            <div className="text-5xl text-emerald-400">✓</div>
            <Badge variant="success" className="text-xs">
              {isSi ? "ගෙවීම සාර්ථකයි" : "Payment Confirmed"}
            </Badge>
            <h2 className="text-2xl font-bold text-[#E7DFD0]">
              {isSi ? "ඔබගේ ගෙවීම සාර්ථකව ලැබුණි!" : "Payment Successfully Settled!"}
            </h2>
            <p className="text-xs text-[#C7B89C]">
              {isSi
                ? "ඔබගේ ගනුදෙනුව සහතික කර ඇත. සේවාදායකයේ තහවුරු කිරීම නිම කරන ලදී."
                : "Your transaction has been verified authoritative by the server."}
            </p>

            <div className="p-4 bg-black/40 border border-[#68442E]/30 rounded-lg text-left text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-[#C7B89C]">{isSi ? "ඇණවුම් අංකය" : "Order Reference"}:</span>
                <span className="font-mono font-bold text-[#E7DFD0]">{intent.order_id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#C7B89C]">{isSi ? "ගෙවූ මුදල" : "Settled Amount"}:</span>
                <span className="font-bold text-[#B18A58]">{formatLKR(intent.expected_amount_lkr)}</span>
              </div>
            </div>

            <div className="pt-4 flex flex-col gap-2">
              <Link href={`/${locale}/book`}>
                <Button className="w-full bg-[#B18A58] text-[#191714] text-xs font-semibold">
                  {isSi ? "වෙන්කිරීම් කළමනාකරණය" : "View Bookings"}
                </Button>
              </Link>
              <Link href={`/${locale}`}>
                <Button variant="outline" className="w-full border-[#68442E] text-[#E7DFD0] text-xs">
                  {isSi ? "මුල් පිටුවට" : "Back to Home"}
                </Button>
              </Link>
            </div>
          </div>
        ) : intent?.status === "failed" ? (
          <div className="space-y-4">
            <div className="text-5xl text-red-400">✕</div>
            <Badge variant="danger" className="text-xs">
              {isSi ? "ගෙවීම අසාර්ථකයි" : "Payment Failed"}
            </Badge>
            <h2 className="text-xl font-bold text-[#E7DFD0]">
              {isSi ? "ගෙවීම සිදු කිරීමට නොහැකි විය" : "Payment Was Not Completed"}
            </h2>
            <p className="text-xs text-[#C7B89C]">
              {isSi
                ? "ඔබගේ කාඩ්පතෙන් මුදල් අය නොවීය. කරුණාකර නැවත උත්සාහ කරන්න හෝ රූපලාවණ්‍යාගාරයේදී මුදල් ගෙවන්න."
                : "The bank declined or interrupted the transaction. You can retry or pay in person at the salon."}
            </p>
            <Link href={`/${locale}/book`}>
              <Button className="w-full bg-[#B18A58] text-[#191714] text-xs font-semibold">
                {isSi ? "නැවත උත්සාහ කරන්න" : "Try Again"}
              </Button>
            </Link>
          </div>
        ) : (
          /* Pending / Processing */
          <div className="space-y-4">
            <div className="text-4xl animate-pulse">💳</div>
            <Badge variant="warning" className="text-xs bg-[#B18A58]/20 text-[#B18A58]">
              {isSi ? "පොරොත්තුවේ පවතී" : "Settlement Pending"}
            </Badge>
            <h2 className="text-xl font-bold text-[#E7DFD0]">
              {isSi ? "ගෙවීම තහවුරු වීමට නියමිතයි" : "Awaiting Bank Confirmation"}
            </h2>
            <p className="text-xs text-[#C7B89C]">
              {isSi
                ? "අපගේ පද්ධතිය PayHere සේවාදායකයෙන් අවසාන දැනුම්දීම (Webhook) බලාපොරොත්තුවෙන් සිටී."
                : "Our system is awaiting authoritative settlement callback from PayHere. Your order will activate automatically."}
            </p>
            <div className="p-3 bg-black/40 border border-[#68442E]/30 rounded text-left text-xs text-[#C7B89C]">
              <div>{isSi ? "ඇණවුම් අංකය" : "Order ID"}: <span className="font-mono text-[#E7DFD0]">{intent?.order_id}</span></div>
              <div>{isSi ? "මුදල" : "Amount"}: <span className="font-bold text-[#B18A58]">{formatLKR(intent?.expected_amount_lkr || 0)}</span></div>
            </div>
            <Link href={`/${locale}`}>
              <Button variant="outline" className="w-full border-[#68442E] text-[#E7DFD0] text-xs">
                {isSi ? "පසුගිය පිටුවට" : "Back to Home"}
              </Button>
            </Link>
          </div>
        )}
      </Card>
    </div>
  );
}

export default function PaymentReturnPage(props: {
  params: Promise<{ locale: string }>;
}) {
  return (
    <React.Suspense fallback={<div className="p-8 text-center text-[#C7B89C]">Loading transaction details...</div>}>
      <PaymentReturnContent {...props} />
    </React.Suspense>
  );
}
