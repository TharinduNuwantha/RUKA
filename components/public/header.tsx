"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { Menu, X } from "lucide-react";
import { type SupportedLocale } from "@/lib/constants";
import { getDictionary } from "@/lib/i18n/dictionary";
import { LanguageSwitcher } from "@/components/ui/language-switcher";
import { GoldShineButton } from "@/components/ui/gold-shine-button";
import { RukaLogo } from "@/components/ui/ruka-logo";
import { RUKA_MOTION } from "@/lib/theme";
import { useReducedMotion } from "@/lib/motion/preferences";
import { cn } from "@/lib/utils";

interface PublicHeaderProps {
  locale: SupportedLocale;
}

export function PublicHeader({ locale }: PublicHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);
  const [hiddenOnScrollDown, setHiddenOnScrollDown] = React.useState(false);
  const [hoveredHref, setHoveredHref] = React.useState<string | null>(null);
  const lastScrollY = React.useRef(0);
  const sheetRef = React.useRef<HTMLDivElement>(null);

  const pathname = usePathname();
  const isSi = locale === "si";
  const reduced = useReducedMotion();
  const { t } = getDictionary(locale);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  React.useEffect(() => {
    const onScroll = () => {
      const currentY = window.scrollY;
      setScrolled(currentY > 24);
      if (currentY > 120 && currentY > lastScrollY.current + 6) {
        setHiddenOnScrollDown(true);
      } else if (currentY < lastScrollY.current - 6 || currentY <= 80) {
        setHiddenOnScrollDown(false);
      }
      lastScrollY.current = currentY;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Esc closes mobile sheet + basic focus trap
  React.useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileMenuOpen(false);
        return;
      }
      if (e.key === "Tab" && sheetRef.current) {
        const focusables = sheetRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0]!;
        const last = focusables[focusables.length - 1]!;
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

  const navItems = [
    { href: `/${locale}`, label: t("nav", "home") },
    { href: `/${locale}/services`, label: t("nav", "services") },
    { href: `/${locale}/barbers`, label: t("nav", "barbers") },
    { href: `/${locale}/memberships`, label: t("nav", "memberships") },
    { href: `/${locale}/gallery`, label: t("nav", "gallery") },
    { href: `/${locale}/about`, label: t("nav", "about") },
    { href: `/${locale}/contact`, label: t("nav", "contact") },
  ];

  return (
    <>
      <header
        className={cn(
          "fixed top-0 inset-x-0 z-40 px-3 sm:px-6 pt-3 sm:pt-4 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] pointer-events-none",
          hiddenOnScrollDown && !mobileMenuOpen ? "-translate-y-full" : "translate-y-0"
        )}
      >
        <div
          className={cn(
            "pointer-events-auto relative mx-auto flex max-w-[1200px] items-center justify-between rounded-full transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] overflow-hidden",
            scrolled
              ? "h-[58px] px-4 sm:px-6 bg-[rgba(14,11,9,0.78)] backdrop-blur-[18px] border border-[rgba(212,162,76,0.28)] shadow-[inset_0_1px_0_rgba(233,199,123,0.16),0_16px_40px_-14px_rgba(0,0,0,0.8)]"
              : "h-[68px] px-4 sm:px-6 bg-[rgba(14,11,9,0.35)] backdrop-blur-md border border-[rgba(212,162,76,0.14)]"
          )}
        >
          {/* Left: Logo (Compact on mobile, Full on desktop) */}
          <Link href={`/${locale}`} className="flex items-center shrink-0">
            <span className="sm:hidden">
              <RukaLogo
                variant="compact"
                size={34}
                brandName={t("common", "brandName")}
                locationLabel={t("common", "location")}
                isSinhala={isSi}
              />
            </span>
            <span className="hidden sm:inline-flex">
              <RukaLogo
                variant="full"
                size={36}
                brandName={t("common", "brandName")}
                locationLabel={t("common", "location")}
                isSinhala={isSi}
              />
            </span>
          </Link>

          {/* Center: Desktop Navigation with Gliding Gold Spotlight */}
          <nav
            className="hidden lg:flex items-center gap-1"
            aria-label="Main Navigation"
            onMouseLeave={() => setHoveredHref(null)}
          >
            {navItems.map((item) => {
              const isActive =
                item.href === `/${locale}`
                  ? pathname === `/${locale}`
                  : pathname.startsWith(item.href);
              const isHighlighted = hoveredHref ? hoveredHref === item.href : isActive;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  onMouseEnter={() => setHoveredHref(item.href)}
                  className={cn(
                    "relative px-3.5 py-2 text-xs rounded-full transition-colors whitespace-nowrap flex items-center",
                    !isSi && "uppercase tracking-[0.14em]",
                    isSi && "leading-[1.75]",
                    isActive
                      ? "text-[var(--gold-soft)] font-semibold"
                      : "text-[var(--sand)] hover:text-[var(--ivory)]"
                  )}
                >
                  {isHighlighted && (
                    <motion.span
                      layoutId="ruka-nav-spotlight"
                      transition={{ duration: 0.3, ease: RUKA_MOTION.ease }}
                      className="absolute inset-0 -z-10 rounded-full bg-[rgba(212,162,76,0.12)] border border-[rgba(212,162,76,0.28)]"
                    />
                  )}
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right: Language Switch + Book CTA + Mobile Toggle */}
          <div className="flex items-center gap-2.5 shrink-0">
            <LanguageSwitcher currentLocale={locale} />

            <Link href={`/${locale}/book`} className="hidden md:inline-flex">
              <GoldShineButton size="sm" className="text-xs px-4">
                {t("common", "bookNow")}
              </GoldShineButton>
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="inline-flex lg:hidden h-12 w-12 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--teak)]/80 text-[var(--ivory)] hover:border-[var(--gold)] transition-colors cursor-pointer"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>

          {/* Thin Gold Scroll-Progress Line along Bottom Edge */}
          {!reduced && (
            <motion.div
              aria-hidden="true"
              style={{ scaleX }}
              className="absolute bottom-0 left-4 right-4 h-[2px] origin-left gold-gradient-bg pointer-events-none"
            />
          )}
        </div>
      </header>

      {/* Spacer for fixed floating navbar */}
      <div aria-hidden="true" className="h-[84px] sm:h-[92px]" />

      {/* Full-Screen Mobile Sheet */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            ref={sheetRef}
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28, ease: RUKA_MOTION.ease }}
            className="fixed inset-0 z-50 lg:hidden bg-[rgba(14,11,9,0.98)] backdrop-blur-2xl flex flex-col justify-between p-6 overflow-y-auto"
          >
            {/* Kandyan Pattern Background at 4% opacity */}
            <div aria-hidden="true" className="pointer-events-none fixed inset-0 dumbara-pattern opacity-60" />

            <div className="relative z-10 flex items-center justify-between">
              <RukaLogo
                variant="full"
                size={36}
                brandName={t("common", "brandName")}
                locationLabel={t("common", "location")}
                isSinhala={isSi}
                animateDraw={false}
              />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--teak)] text-[var(--ivory)]"
                aria-label="Close navigation menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="relative z-10 my-8 flex flex-col gap-1.5" aria-label="Mobile Navigation Links">
              {navItems.map((item, idx) => {
                const isActive =
                  item.href === `/${locale}`
                    ? pathname === `/${locale}`
                    : pathname.startsWith(item.href);

                return (
                  <motion.div
                    key={item.href}
                    initial={reduced ? false : { opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      duration: 0.35,
                      delay: idx * 0.045,
                      ease: RUKA_MOTION.ease,
                    }}
                  >
                    <Link
                      href={item.href}
                      aria-current={isActive ? "page" : undefined}
                      onClick={() => setMobileMenuOpen(false)}
                      className={cn(
                        "flex items-center justify-between min-h-[48px] px-4 py-2.5 rounded-xl font-heading text-2xl transition-colors",
                        isActive
                          ? "text-[var(--gold-soft)] bg-[rgba(212,162,76,0.1)] border border-[rgba(212,162,76,0.28)]"
                          : "text-[var(--ivory)] hover:text-[var(--gold)]"
                      )}
                    >
                      <span>{item.label}</span>
                      {isActive && (
                        <span className="h-2 w-2 rounded-full gold-gradient-bg" aria-hidden="true" />
                      )}
                    </Link>
                  </motion.div>
                );
              })}

              <Link
                href={`/${locale}/members`}
                onClick={() => setMobileMenuOpen(false)}
                className="mt-3 min-h-[48px] flex items-center px-4 text-sm text-[var(--sand)] hover:text-[var(--ivory)]"
              >
                {t("common", "myAccount")}
              </Link>
            </nav>

            <div className="relative z-10 space-y-4 border-t border-[var(--border)] pt-5 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
              <Link
                href={`/${locale}/book`}
                onClick={() => setMobileMenuOpen(false)}
                className="block"
              >
                <GoldShineButton size="lg" className="w-full min-h-[48px]">
                  {t("common", "bookNow")}
                </GoldShineButton>
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
