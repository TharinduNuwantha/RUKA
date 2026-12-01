"use client";

import * as React from "react";
import Link from "next/link";
import { Scissors, ShieldCheck, Sparkles } from "lucide-react";
import type { SupportedLocale } from "@/lib/constants";
import { RUKA_MOTION } from "@/lib/theme";
import {
  EditorialImage,
  GoldShineButton,
  OrnamentDivider,
  Reveal,
  SectionHeading,
  TiltCard,
} from "@/components/ui";

interface AboutExperienceProps {
  locale: SupportedLocale;
}

export function AboutExperience({ locale }: AboutExperienceProps) {
  const isSi = locale === "si";
  const [activePhotoIdx, setActivePhotoIdx] = React.useState(0);

  const craftImages = [
    { id: "about-hands-shears", alt: "RUKA BARBER Craftsmanship" },
    { id: "about-razor-detail", alt: "RUKA BARBER Brass Razor" },
    { id: "about-colombo-sanctuary", alt: "RUKA BARBER Colombo Lounge" },
  ];

  React.useEffect(() => {
    const p1 = document.getElementById("about-story-1");
    const p2 = document.getElementById("about-story-2");
    if (!p1 || !p2 || typeof IntersectionObserver === "undefined") return;

    const obs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            if (entry.target.id === "about-story-1") setActivePhotoIdx(0);
            if (entry.target.id === "about-story-2") setActivePhotoIdx(1);
          }
        }
      },
      { rootMargin: "-30% 0px -45% 0px", threshold: 0.1 }
    );

    obs.observe(p1);
    obs.observe(p2);
    return () => obs.disconnect();
  }, []);

  const pillars = [
    {
      icon: Scissors,
      title: isSi ? "නිරවද්‍යතාවය" : "Precision",
      subtitle: isSi ? "නූතන විලාසිතා සහ කතුරු කලාව" : "Scissor mastery & clean skin fades",
      body: isSi
        ? "සෑම කොණ්ඩ කැපීමක්ම ඔබගේ මුහුණේ හැඩයට ගැළපෙන පරිදි සිදු කෙරේ."
        : "Every cut is customized to your unique head structure and style preference.",
    },
    {
      icon: Sparkles,
      title: isSi ? "ආගන්තුක සත්කාරය" : "Authenticity",
      subtitle: isSi ? "උණුසුම් ශ්‍රී ලාංකේය පිළිගැනීම" : "Warm Sri Lankan atmosphere",
      body: isSi
        ? "සුවපහසු සහ නිදහස් වටපිටාවක උණුසුම් තුවා සත්කාර සමග සේවාව ලබා ගන්න."
        : "Enjoy complimentary Ceylon tea, hot towels, and genuine hospitality.",
    },
    {
      icon: ShieldCheck,
      title: isSi ? "විශ්වාසය" : "Reliability",
      subtitle: isSi ? "වේලාවට ගරු කිරීම" : "Transparent scheduling",
      body: isSi
        ? "අපගේ අන්තර්ජාල වෙන්කිරීම් පද්ධතිය මගින් පෝලිම් වල රැඳීසිටීම අවම කරයි."
        : "Guaranteed transactional bookings with minimal wait times.",
    },
  ];

  return (
    <div className="relative dumbara-pattern">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:py-16 sm:px-6">
        <Reveal>
          <SectionHeading
            locale={locale}
            eyebrow={isSi ? "අපේ කතාව" : "Our Heritage"}
            title={
              isSi
                ? "ශ්‍රී ලාංකේය බාබර් සම්ප්‍රදායේ නූතන කලාව"
                : "Crafted by Tradition, Refined by Precision"
            }
            withDivider
          />
        </Reveal>

        {/* Sticky Scroll Storytelling */}
        <div className="mt-14 grid gap-10 lg:grid-cols-12 items-start">
          <div className="lg:col-span-6 space-y-10">
            <Reveal>
              <div
                id="about-story-1"
                className="glass-luxe rounded-2xl p-6 sm:p-8 text-sm sm:text-base text-[var(--ivory)]/90 leading-relaxed"
              >
                {isSi
                  ? "රුකා බාබර් යනු හුදෙක් කොණ්ඩය කැපීමේ ස්ථානයකට එහා ගිය, සාම්ප්‍රදායික ශ්‍රී ලාංකේය ආගන්තුක සත්කාරය සහ නූතන පිරිමි මෝස්තර එකට එක්වන සුවිශේෂී පරිශ්‍රයකි."
                  : "RUKA BARBER was founded on the belief that men’s grooming in Sri Lanka deserves an elevated, authentic home. We unite the island's timeless barber craft — teak mirrors, warm hospitality, precision scissor work, and soothing herbal scalp oils — with modern operational speed and contemporary style."}
              </div>
            </Reveal>

            <Reveal delay={0.1}>
              <div
                id="about-story-2"
                className="glass-luxe rounded-2xl p-6 sm:p-8 text-sm sm:text-base text-[var(--sand)] leading-relaxed"
              >
                {isSi
                  ? "අපගේ සෑම බාබර්වරයෙක්ම වසර ගණනාවක පළපුරුද්දක් සහිත, පාරිභෝගිකයාගේ සුවපහසුව සහ නිරවද්‍ය කැපුම් කලාව පිළිබඳ මනා අවබෝධයක් ඇති වෘත්තිකයන්ය."
                  : "Every haircut is treated as an intentional craft. From classic taper fades and skin fades to sculpted beards and therapeutic head massages, our team respects your individual preference and time."}
              </div>
            </Reveal>
          </div>

          {/* Sticky Craft Imagery */}
          <div className="lg:col-span-6 lg:sticky lg:top-28">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[var(--border-strong)] shadow-[0_24px_56px_-18px_rgba(0,0,0,0.85)]">
              {craftImages.map((img, idx) => (
                <div
                  key={img.id}
                  className={`absolute inset-0 transition-opacity duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    activePhotoIdx === idx ? "opacity-100" : "opacity-0"
                  }`}
                >
                  <EditorialImage
                    manifestId={img.id}
                    alt={img.alt}
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                  />
                </div>
              ))}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0E0B09]/70 via-transparent to-transparent"
              />
            </div>

            <div className="mt-4 flex justify-center gap-2" aria-hidden="true">
              {craftImages.map((img, idx) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setActivePhotoIdx(idx)}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    activePhotoIdx === idx
                      ? "w-8 gold-gradient-bg"
                      : "w-3 bg-[var(--border-strong)]"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        <OrnamentDivider variant="moonstone" className="my-16" />

        {/* Three Pillars */}
        <div className="grid gap-6 sm:grid-cols-3">
          {pillars.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <Reveal key={pillar.title} delay={idx * RUKA_MOTION.staggerSec}>
                <TiltCard className="h-full p-6 sm:p-8 text-center space-y-4">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--ebony)] text-[var(--gold)]">
                    <Icon className="h-6 w-6 stroke-[1.6]" />
                  </div>
                  <div className="space-y-1">
                    <h2 className="font-heading text-xl sm:text-2xl font-semibold text-[var(--ivory)]">
                      {pillar.title}
                    </h2>
                    <p className="text-xs font-medium text-[var(--gold)]">{pillar.subtitle}</p>
                  </div>
                  <p className="text-xs sm:text-sm text-[var(--sand)] leading-relaxed">
                    {pillar.body}
                  </p>
                </TiltCard>
              </Reveal>
            );
          })}
        </div>

        {/* CTA */}
        <Reveal className="mt-16 text-center">
          <Link href={`/${locale}/book`}>
            <GoldShineButton size="lg">
              {isSi ? "දැන්ම වේලාවක් වෙන්කරගන්න" : "Experience RUKA BARBER"}
            </GoldShineButton>
          </Link>
        </Reveal>
      </div>
    </div>
  );
}
