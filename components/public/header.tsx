"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { type SupportedLocale } from "@/lib/constants";
import { getDictionary } from "@/lib/i18n/dictionary";
import { LanguageSwitcher } from "@/components/ui/language-switcher";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface PublicHeaderProps {
  locale: SupportedLocale;
}

export function PublicHeader({ locale }: PublicHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const pathname = usePathname();
  const { t } = getDictionary(locale);

  const navItems = [
    { href: `/${locale}`, label: t("nav", "home") },
    { href: `/${locale}/services`, label: t("nav", "services") },
    { href: `/${locale}/barbers`, label: t("nav", "barbers") },
    { href: `/${locale}/memberships`, label: t("nav", "memberships") },
    { href: `/${locale}/about`, label: t("nav", "about") },
    { href: `/${locale}/contact`, label: t("nav", "contact") },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[var(--border)] bg-[#191714]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        {/* Brand Logo / Monogram */}
        <Link href={`/${locale}`} className="flex items-center gap-2 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-xs bg-[var(--surface-raised)] border border-[var(--border)] group-hover:border-[var(--accent)] transition-colors">
            <span className="font-heading text-lg font-bold text-[var(--accent)]">R</span>
          </div>
          <div className="flex flex-col">
            <span className="font-heading text-sm font-semibold tracking-wider text-[var(--text-primary)]">
              {t("common", "brandName")}
            </span>
            <span className="text-[9px] uppercase tracking-[0.2em] text-[var(--accent)]">
              Colombo
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-6" aria-label="Main Navigation">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "text-xs tracking-wider uppercase transition-colors hover:text-[var(--accent)]",
                  isActive ? "text-[var(--accent)] font-semibold" : "text-[var(--text-muted)]"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Action Controls & Mobile Toggle */}
        <div className="flex items-center gap-3">
          <LanguageSwitcher currentLocale={locale} className="hidden sm:inline-flex" />

          <Link href={`/${locale}/book`}>
            <Button size="sm" variant="primary" className="text-xs">
              {t("common", "bookNow")}
            </Button>
          </Link>

          {/* Mobile hamburger button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="inline-flex md:hidden items-center justify-center rounded-xs p-2 text-[var(--text-muted)] hover:text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)]"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? (
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            ) : (
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu Panel */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-[var(--border)] bg-[var(--surface)] px-4 py-4 space-y-3">
          <nav className="flex flex-col space-y-2">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="block py-1.5 text-sm uppercase tracking-wider text-[var(--text-muted)] hover:text-[var(--accent)]"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="pt-2 border-t border-[var(--border)] flex justify-between items-center">
            <span className="text-xs text-[var(--text-muted)]">{t("common", "language")}:</span>
            <LanguageSwitcher currentLocale={locale} />
          </div>
        </div>
      )}
    </header>
  );
}
