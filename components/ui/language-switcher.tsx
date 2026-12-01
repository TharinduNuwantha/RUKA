"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import type { SupportedLocale } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { RUKA_MOTION } from "@/lib/theme";

interface LanguageSwitcherProps {
  currentLocale: SupportedLocale;
  className?: string;
}

function persistLocaleCookie(newLocale: SupportedLocale) {
  if (typeof document !== "undefined") {
    document.cookie = `ruka_locale=${newLocale}; path=/; max-age=31536000; SameSite=Lax`;
  }
}

export function LanguageSwitcher({ currentLocale, className }: LanguageSwitcherProps) {
  const pathname = usePathname();
  const router = useRouter();
  const id = React.useId();

  const switchLanguage = (newLocale: SupportedLocale) => {
    if (newLocale === currentLocale) return;

    persistLocaleCookie(newLocale);

    let newPath = pathname;
    if (pathname.startsWith(`/${currentLocale}`)) {
      newPath = pathname.replace(`/${currentLocale}`, `/${newLocale}`);
    } else {
      newPath = `/${newLocale}${pathname === "/" ? "" : pathname}`;
    }

    router.push(newPath);
  };

  return (
    <div
      role="group"
      aria-label="Language Selector"
      className={cn(
        "relative inline-flex items-center rounded-full border border-[var(--border)] bg-[rgba(14,11,9,0.72)] p-1 text-xs font-medium backdrop-blur-md",
        className
      )}
    >
      {(["en", "si"] as const).map((loc) => {
        const isActive = currentLocale === loc;
        return (
          <button
            key={loc}
            type="button"
            onClick={() => switchLanguage(loc)}
            aria-pressed={isActive}
            className={cn(
              "relative z-10 rounded-full px-3 py-1.5 min-h-[32px] transition-colors cursor-pointer select-none",
              loc === "si" && "font-sinhala",
              isActive
                ? "text-[#120D09] font-semibold"
                : "text-[var(--sand)] hover:text-[var(--ivory)]"
            )}
          >
            {isActive && (
              <motion.span
                layoutId={`lang-pill-${id}`}
                transition={{ duration: 0.35, ease: RUKA_MOTION.ease }}
                className="absolute inset-0 -z-10 rounded-full gold-gradient-bg shadow-[0_2px_10px_rgba(212,162,76,0.35)]"
              />
            )}
            {loc === "en" ? "EN" : "සිං"}
          </button>
        );
      })}
    </div>
  );
}
