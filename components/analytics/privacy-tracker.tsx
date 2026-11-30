"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import type { SupportedLocale } from "@/lib/constants";

interface PrivacyTrackerProps {
  locale: SupportedLocale;
}

export function PrivacyTracker({ locale }: PrivacyTrackerProps) {
  const pathname = usePathname();

  useEffect(() => {
    // Respect browser DNT / Global Privacy Control
    if (typeof navigator !== "undefined") {
      const dnt = navigator.doNotTrack || (window as unknown as { doNotTrack?: string }).doNotTrack;
      if (dnt === "1" || dnt === "yes") {
        return;
      }
    }

    // Check user consent in localStorage
    const consent = localStorage.getItem("ruka_analytics_consent");
    if (consent === "denied") {
      return;
    }

    const sendPageView = () => {
      fetch("/api/analytics/event", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          eventName: "page_view",
          path: pathname,
          locale,
        }),
      }).catch(() => {
        // Silently ignore telemetry failure in offline / restricted modes
      });
    };

    sendPageView();

    const handleConsentGranted = () => {
      sendPageView();
    };

    window.addEventListener("ruka-consent-granted", handleConsentGranted);
    return () => {
      window.removeEventListener("ruka-consent-granted", handleConsentGranted);
    };
  }, [pathname, locale]);

  return null;
}
