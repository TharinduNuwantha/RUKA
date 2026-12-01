"use client";

import * as React from "react";
import Link from "next/link";
import { Clock } from "lucide-react";
import type { SupportedLocale } from "@/lib/constants";
import type { Service, ServiceCategory } from "@/types/database";
import { formatLKR, formatDuration } from "@/lib/formatters";
import { getCategoryImage } from "@/lib/cloudinary";
import { RUKA_MOTION } from "@/lib/theme";
import {
  Badge,
  EditorialImage,
  GoldShineButton,
  OrnamentDivider,
  Reveal,
  SectionHeading,
  TiltCard,
} from "@/components/ui";
import { cn } from "@/lib/utils";

interface CategoryWithItems extends ServiceCategory {
  items: Service[];
}

interface ServicesExperienceProps {
  locale: SupportedLocale;
  categoriesWithServices: CategoryWithItems[];
}

export function ServicesExperience({
  locale,
  categoriesWithServices,
}: ServicesExperienceProps) {
  const isSi = locale === "si";
  const [activeCatId, setActiveCatId] = React.useState<string>(
    categoriesWithServices[0]?.id ?? ""
  );

  React.useEffect(() => {
    if (categoriesWithServices.length === 0 || typeof IntersectionObserver === "undefined") {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveCatId(entry.target.id.replace("cat-", ""));
          }
        }
      },
      { rootMargin: "-25% 0px -60% 0px", threshold: 0.05 }
    );

    for (const cat of categoriesWithServices) {
      const el = document.getElementById(`cat-${cat.id}`);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, [categoriesWithServices]);

  const scrollToCategory = (catId: string) => {
    setActiveCatId(catId);
    const el = document.getElementById(`cat-${catId}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:py-16 sm:px-6">
      <Reveal>
        <SectionHeading
          locale={locale}
          eyebrow={isSi ? "සේවා මෙනුව" : "Service Menu"}
          title={isSi ? "අපගේ සේවාවන් සහ පැකේජ" : "Distinctive Services & Transparent Pricing"}
          description={
            isSi
              ? "සෑම සේවාවක්ම පළපුරුදු ශ්‍රී ලාංකේය බාබර් ශිල්පීන් විසින් ඉහළම ගුණාත්මකභාවයෙන් යුතුව සිදු කෙරේ."
              : "Every session includes detailed consultation, tailored hair and beard grooming, and hot towel finish."
          }
          withDivider
        />
      </Reveal>

      {/* Sticky Category Rail (Scroll-Spy) */}
      <div className="sticky top-[72px] z-30 mt-10 -mx-4 px-4 sm:mx-0 sm:px-0 py-3 bg-[rgba(14,11,9,0.88)] backdrop-blur-lg border-y border-[var(--border)]">
        <div
          className="flex items-center gap-2 overflow-x-auto scrollbar-none"
          role="navigation"
          aria-label={isSi ? "සේවා මෙනුව" : "Service Menu"}
        >
          {categoriesWithServices.map((cat) => {
            const isActive = activeCatId === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => scrollToCategory(cat.id)}
                className={cn(
                  "min-h-[40px] shrink-0 rounded-full px-4 py-1.5 text-xs font-medium transition-all cursor-pointer whitespace-nowrap border",
                  isActive
                    ? "gold-gradient-bg border-[var(--gold-soft)] text-[#120D09] font-semibold shadow-[0_4px_14px_rgba(212,162,76,0.35)]"
                    : "border-[var(--border)] bg-[var(--teak)]/80 text-[var(--sand)] hover:border-[var(--gold)] hover:text-[var(--ivory)]"
                )}
              >
                {isSi ? cat.name_si : cat.name_en}
              </button>
            );
          })}
        </div>
      </div>

      {/* Category Sections */}
      <div className="mt-12 space-y-16">
        {categoriesWithServices.map((cat) => {
          const catImg = getCategoryImage(cat.code);

          return (
            <section
              key={cat.id}
              id={`cat-${cat.id}`}
              className="scroll-mt-36 space-y-6"
            >
              {/* Full-Bleed Category Image Header */}
              <Reveal>
                <div className="relative overflow-hidden rounded-2xl border border-[var(--border)] min-h-[190px] sm:min-h-[220px] flex items-end">
                  <EditorialImage
                    manifestId={catImg?.id ?? "service-haircuts"}
                    alt={isSi ? cat.name_si : cat.name_en}
                    fill
                    sizes="(max-width: 1280px) 100vw, 1280px"
                    className="opacity-55"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#0E0B09] via-[#0E0B09]/65 to-transparent"
                  />
                  <div className="relative z-10 p-6 sm:p-8 max-w-2xl">
                    <h2 className="font-heading text-2xl sm:text-3xl font-semibold text-[var(--ivory)]">
                      {isSi ? cat.name_si : cat.name_en}
                    </h2>
                    {(isSi ? cat.description_si : cat.description_en) && (
                      <p className="mt-1.5 text-xs sm:text-sm text-[var(--sand)]">
                        {isSi ? cat.description_si : cat.description_en}
                      </p>
                    )}
                  </div>
                </div>
                <OrnamentDivider variant="liyawel" className="mt-4" />
              </Reveal>

              {/* Service Cards Grid */}
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {cat.items.map((service, idx) => (
                  <Reveal key={service.id} delay={(idx % 3) * RUKA_MOTION.staggerSec}>
                    <TiltCard className="h-full flex flex-col justify-between p-5 sm:p-6">
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <h3 className="font-heading text-lg font-semibold text-[var(--ivory)] leading-snug">
                            {isSi ? service.name_si : service.name_en}
                          </h3>
                          {service.is_quote_required && (
                            <Badge
                              variant="outline"
                              className="shrink-0 border-[var(--gold)] text-[var(--gold-soft)] text-[10px]"
                            >
                              {isSi ? "විමසීම මත" : "Quote Required"}
                            </Badge>
                          )}
                        </div>

                        {(isSi ? service.description_si : service.description_en) && (
                          <p className="mt-2 text-xs text-[var(--sand)] leading-relaxed">
                            {isSi ? service.description_si : service.description_en}
                          </p>
                        )}

                        <p className="mt-3 text-[11px] font-mono text-[var(--sand)] flex items-center gap-1.5">
                          <Clock className="h-3.5 w-3.5 text-[var(--gold)] shrink-0" />
                          <span>
                            {formatDuration(service.duration_minutes, locale)}
                            {service.buffer_minutes > 0 && ` (+${service.buffer_minutes}m buffer)`}
                          </span>
                        </p>
                      </div>

                      <div className="mt-5 flex items-center justify-between border-t border-[var(--border)] pt-4">
                        <span className="font-semibold text-base text-[var(--gold-soft)]">
                          {service.is_quote_required
                            ? isSi
                              ? `සිට ${formatLKR(service.price_lkr, locale)}`
                              : `From ${formatLKR(service.price_lkr, locale)}`
                            : formatLKR(service.price_lkr, locale)}
                        </span>

                        <Link href={`/${locale}/book?service=${service.id}`}>
                          <GoldShineButton size="sm" variant="outline" className="min-h-[40px]">
                            {isSi ? "වෙන්කරන්න" : "Book"}
                          </GoldShineButton>
                        </Link>
                      </div>
                    </TiltCard>
                  </Reveal>
                ))}
              </div>
            </section>
          );
        })}
      </div>

      {/* Pricing Policy Notice */}
      <div className="mt-14 rounded-xl border border-[var(--border)] bg-[var(--teak)]/75 p-5 text-center text-xs text-[var(--sand)]">
        {isSi
          ? "සටහන: දක්වා ඇති සියලුම මිල ගණන් සැලෝන් මාර්ගෝපදේශ මිල වේ. සේවාව ආරම්භ කිරීමට පෙර උපදෙස් ලබා දෙනු ලැබේ."
          : "Notice: Prices shown reflect current salon guidance. Personalized consultation is conducted prior to every session."}
      </div>

      {/* Booking CTA Footer */}
      <Reveal className="mt-12">
        <div className="glass-luxe rounded-2xl p-8 sm:p-12 text-center space-y-4">
          <h3 className="font-heading text-2xl sm:text-3xl font-semibold text-[var(--ivory)]">
            {isSi ? "අදම ඔබගේ වේලාව වෙන්කරවා ගන්න" : "Ready for your next cut?"}
          </h3>
          <p className="text-xs sm:text-sm text-[var(--sand)] max-w-md mx-auto leading-relaxed">
            {isSi
              ? "පහසුවෙන්ම අන්තර්ජාලය ඔස්සේ ඔබ කැමති බාබර්වරයා සහ දිනය/වේලාව තෝරා ගන්න."
              : "Reserve your preferred barber and slot in under 2 minutes. No mandatory app download required."}
          </p>
          <div className="pt-2">
            <Link href={`/${locale}/book`}>
              <GoldShineButton size="lg">
                {isSi ? "වෙන්කරවා ගැනීම අරඹන්න" : "Book an Appointment Now"}
              </GoldShineButton>
            </Link>
          </div>
        </div>
      </Reveal>
    </div>
  );
}
