"use client";

import * as React from "react";
import Link from "next/link";
import type { SupportedLocale } from "@/lib/constants";
import type { PublicBarber } from "@/server/staff/service";
import { RUKA_MOTION } from "@/lib/theme";
import {
  Badge,
  GoldShineButton,
  OrnamentDivider,
  Reveal,
  SectionHeading,
  TiltCard,
} from "@/components/ui";
import { BarberPortraitFrame } from "./barber-portrait-frame";

interface BarbersExperienceProps {
  locale: SupportedLocale;
  barbers: PublicBarber[];
  serviceNamesById: Record<string, string>;
}

export function BarbersExperience({
  locale,
  barbers,
  serviceNamesById,
}: BarbersExperienceProps) {
  const isSi = locale === "si";
  const [expandedMap, setExpandedMap] = React.useState<Record<string, boolean>>({});

  const toggleExpand = (barberId: string) => {
    setExpandedMap((prev) => ({ ...prev, [barberId]: !prev[barberId] }));
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:py-16 sm:px-6">
      <Reveal>
        <SectionHeading
          locale={locale}
          eyebrow={isSi ? "අපගේ කණ්ඩායම" : "Our Craftsmen"}
          title={isSi ? "ප්‍රවීණ ශ්‍රී ලාංකේය බාබර් ශිල්පීන්" : "Master Barbers of Colombo"}
          description={
            isSi
              ? "සාම්ප්‍රදායික ශ්‍රී ලාංකේය සත්කාරකත්වය සහ නවීන විලාසිතා තාක්ෂණය එකට මුසු කරමින් ඔබට විශිෂ්ට සේවාවක් සලසන අපගේ ප්‍රවීණ ශිල්පීන්."
              : "Rooted in authentic Sri Lankan hospitality, dedicated to meticulous scissor craftsmanship, skin fades, and rejuvenating Ceylon herbal scalp therapies."
          }
          withDivider
        />
      </Reveal>

      <div className="mt-12 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
        {barbers.map((barber, idx) => {
          const validSkills = barber.serviceIds.filter((sid) => Boolean(serviceNamesById[sid]));
          const isExpanded = Boolean(expandedMap[barber.id]);
          const visibleSkills = isExpanded ? validSkills : validSkills.slice(0, 4);
          const remainingCount = validSkills.length - 4;
          const bio = isSi ? barber.bioSi || barber.bioEn : barber.bioEn || barber.bioSi;

          return (
            <Reveal key={barber.id} delay={(idx % 3) * RUKA_MOTION.staggerSec}>
              <TiltCard className="group h-full flex flex-col justify-between overflow-hidden">
                <div className="min-w-0">
                  <div className="relative">
                    <BarberPortraitFrame
                      fullName={barber.fullName}
                      nickname={barber.nickname}
                      avatarUrl={barber.avatarUrl}
                    />
                    {/* Availability glow dot */}
                    <span
                      aria-hidden="true"
                      className="absolute top-5 right-5 z-20 h-3 w-3 rounded-full bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.8)] ring-4 ring-[#0E0B09]/70"
                    />
                  </div>

                  <div className="p-5 sm:p-6 space-y-3 min-w-0">
                    <div className="min-w-0">
                      <h2 className="font-heading text-xl sm:text-2xl font-semibold text-[var(--ivory)] break-words">
                        {barber.fullName}
                      </h2>
                      {barber.nickname && (
                        <p className="text-xs text-[var(--gold)] font-medium mt-0.5 break-words">
                          &ldquo;{barber.nickname}&rdquo;
                        </p>
                      )}
                    </div>

                    {bio && (
                      <p className="text-xs sm:text-[13px] leading-relaxed text-[var(--sand)] break-words">
                        {bio}
                      </p>
                    )}

                    {validSkills.length > 0 && (
                      <div className="pt-2 space-y-2">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--sand)]/80">
                          {isSi ? "විශේෂඥ සේවා" : "Specialist Skills"}
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {visibleSkills.map((sid) => (
                            <Badge
                              key={sid}
                              variant="outline"
                              className="text-[11px] max-w-full truncate"
                            >
                              {serviceNamesById[sid]}
                            </Badge>
                          ))}
                          {remainingCount > 0 && (
                            <button
                              type="button"
                              onClick={() => toggleExpand(barber.id)}
                              className="inline-flex items-center rounded-sm border border-[var(--border-strong)] bg-[rgba(212,162,76,0.1)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--gold-soft)] hover:border-[var(--gold)] cursor-pointer"
                            >
                              {isExpanded ? "−" : `+${remainingCount} more`}
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="p-5 sm:p-6 pt-0">
                  <Link href={`/${locale}/book?barber=${barber.id}`} className="block">
                    <GoldShineButton size="md" className="w-full text-xs">
                      {isSi ? "වේලාවක් වෙන්කරන්න" : `Book with ${barber.nickname || barber.fullName}`}
                    </GoldShineButton>
                  </Link>
                </div>
              </TiltCard>
            </Reveal>
          );
        })}
      </div>

      <OrnamentDivider variant="moonstone" className="my-14" />

      <Reveal>
        <div className="glass-luxe rounded-2xl p-8 sm:p-12 text-center space-y-4">
          <h3 className="font-heading text-2xl sm:text-3xl font-semibold text-[var(--ivory)]">
            {isSi ? "ඔබ කැමති ශිල්පියා තෝරා ගන්න" : "Choose Your Preferred Barber"}
          </h3>
          <p className="text-xs sm:text-sm text-[var(--sand)] max-w-md mx-auto leading-relaxed">
            {isSi
              ? "වෙන්කරවා ගැනීමේදී ඔබ කැමති ඕනෑම ශිල්පියෙකු හෝ පළමු ලබාගත හැකි ශිල්පියා තෝරාගත හැක."
              : "Select your regular craftsman or choose 'Any Available Barber' for faster booking."}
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
