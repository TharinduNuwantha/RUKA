"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Scissors, Users, Calendar, Phone } from "lucide-react";
import type { SupportedLocale } from "@/lib/constants";
import { getDictionary } from "@/lib/i18n/dictionary";
import { cn } from "@/lib/utils";

interface MobileBookBarProps {
  locale: SupportedLocale;
}

/**
 * Persistent mobile bottom dock (Home, Services, Barbers, Book [raised gold center], Contact).
 * Hidden inside /book flow to avoid overlap.
 */
export function MobileBookBar({ locale }: MobileBookBarProps) {
  const pathname = usePathname();
  const { t } = getDictionary(locale);

  if (pathname.includes("/book")) {
    return null;
  }

  const items = [
    { href: `/${locale}`, label: t("nav", "home"), icon: Home, exact: true },
    { href: `/${locale}/services`, label: t("nav", "services"), icon: Scissors, exact: false },
    { href: `/${locale}/book`, label: t("common", "bookNow"), icon: Calendar, isCenter: true },
    { href: `/${locale}/barbers`, label: t("nav", "barbers"), icon: Users, exact: false },
    { href: `/${locale}/contact`, label: t("nav", "contact"), icon: Phone, exact: false },
  ];

  return (
    <nav
      aria-label="Mobile Bottom Dock"
      className="fixed bottom-0 left-0 right-0 z-30 md:hidden border-t border-[var(--border-strong)] bg-[rgba(14,11,9,0.94)] backdrop-blur-xl px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
    >
      <div className="grid grid-cols-5 items-end gap-1">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = item.exact
            ? pathname === item.href
            : pathname.startsWith(item.href);

          if (item.isCenter) {
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-label={item.label}
                className="flex flex-col items-center justify-center -mt-5"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-full gold-gradient-bg text-[#120D09] shadow-[0_8px_22px_rgba(212,162,76,0.55)] border-2 border-[#0E0B09]">
                  <Icon className="h-5 w-5 stroke-[2.2]" />
                </span>
                <span className="mt-1 text-[10px] font-semibold text-[var(--gold-soft)] truncate max-w-full px-1">
                  {locale === "si" ? "වෙන්කරන්න" : "Book"}
                </span>
              </Link>
            );
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-lg px-1 py-1 transition-colors",
                isActive ? "text-[var(--gold-soft)]" : "text-[var(--sand)] hover:text-[var(--ivory)]"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="text-[10px] font-medium truncate max-w-full">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
