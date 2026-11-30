"use client";

import { useEffect, useState } from "react";
import type { SupportedLocale } from "@/lib/constants";
import { Button } from "@/components/ui";

interface CookieConsentProps {
  locale: SupportedLocale;
}

export function CookieConsent({ locale }: CookieConsentProps) {
  const [visible, setVisible] = useState(false);
  const isSi = locale === "si";

  useEffect(() => {
    // Check if user already made a consent choice
    const timer = setTimeout(() => {
      const saved = localStorage.getItem("ruka_analytics_consent");
      if (!saved) {
        setVisible(true);
      }
    }, 50);
    return () => clearTimeout(timer);
  }, []);

  const handleChoice = (accepted: boolean) => {
    localStorage.setItem("ruka_analytics_consent", accepted ? "granted" : "denied");
    setVisible(false);
    if (accepted) {
      // Trigger initial pageview
      window.dispatchEvent(new Event("ruka-consent-granted"));
    }
  };

  if (!visible) return null;

  return (
    <aside
      aria-label={isSi ? "පුද්ගලිකත්ව දැනුම්දීම" : "Privacy Notice"}
      className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-xl rounded-md border border-[var(--border)] bg-[#191714] p-4 text-xs text-[var(--text-muted)] shadow-2xl backdrop-blur-md sm:bottom-6 sm:right-6 sm:left-auto"
    >
      <div className="flex flex-col gap-3">
        <div>
          <span className="font-semibold text-[var(--text-primary)]">
            {isSi ? "පුද්ගලිකත්ව දැනුම්දීම (Privacy Notice)" : "Privacy & Anonymized Telemetry"}
          </span>
          <p className="mt-1 leading-relaxed">
            {isSi
              ? "අපගේ වෙබ් අඩවිය ඔබගේ කිසිදු පෞද්ගලික තොරතුරක් (PII) ලබා නොගන්නා අතර, සේවා තත්ත්වය වැඩිදියුණු කරගැනීමට නිර්නාමික දත්ත පමණක් භාවිත කරයි."
              : "We respect your digital privacy. RUKA BARBER collects only zero-PII anonymous pageview counts to improve site reliability. No tracking cookies or advertising pixels are used."}
          </p>
        </div>
        <div className="flex items-center justify-end gap-2 pt-1 border-t border-[var(--border)]">
          <Button
            size="sm"
            variant="outline"
            className="text-[11px] h-7 px-3"
            onClick={() => handleChoice(false)}
          >
            {isSi ? "ප්‍රතික්ෂේප කරන්න" : "Decline"}
          </Button>
          <Button
            size="sm"
            variant="primary"
            className="text-[11px] h-7 px-3"
            onClick={() => handleChoice(true)}
          >
            {isSi ? "එකඟයි" : "Accept Anonymized"}
          </Button>
        </div>
      </div>
    </aside>
  );
}
