"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import type { SupportedLocale } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface LanguageSwitcherProps {
  currentLocale: SupportedLocale;
  className?: string;
}

export function LanguageSwitcher({ currentLocale, className }: LanguageSwitcherProps) {
  const pathname = usePathname();
  const router = useRouter();

  const switchLanguage = (newLocale: SupportedLocale) => {
    if (newLocale === currentLocale) return;

    // Set cookie for persistence (1 year)
    document.cookie = `ruka_locale=${newLocale}; path=/; max-age=31536000; SameSite=Lax`;

    // Replace current locale segment in URL or prefix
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
        "inline-flex items-center rounded-sm border border-[var(--border)] bg-[var(--surface)] p-0.5 text-xs font-medium",
        className
      )}
    >
      <button
        type="button"
        onClick={() => switchLanguage("en")}
        aria-pressed={currentLocale === "en"}
        className={cn(
          "rounded-xs px-2.5 py-1 transition-colors cursor-pointer",
          currentLocale === "en"
            ? "bg-[var(--accent)] font-semibold text-[var(--color-ruka-obsidian)] shadow-xs"
            : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
        )}
      >
        English
      </button>
      <button
        type="button"
        onClick={() => switchLanguage("si")}
        aria-pressed={currentLocale === "si"}
        className={cn(
          "font-sinhala rounded-xs px-2.5 py-1 transition-colors cursor-pointer",
          currentLocale === "si"
            ? "bg-[var(--accent)] font-semibold text-[var(--color-ruka-obsidian)] shadow-xs"
            : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
        )}
      >
        සිංහල
      </button>
    </div>
  );
}
