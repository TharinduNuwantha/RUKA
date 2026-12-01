"use client";

import * as React from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  ChevronDown,
  Clock,
  MapPin,
  Sparkles,
  X,
  ZoomIn,
} from "lucide-react";
import type { SupportedLocale } from "@/lib/constants";
import type { Service, ServiceCategory, GalleryItem } from "@/types/database";
import type { PublicBarber } from "@/server/staff/service";
import type { BusinessHourLike, FormattedHoursGroup } from "@/lib/business-hours";
import { formatLKR, formatDuration } from "@/lib/formatters";
import { getCategoryImage, getManifestSectionImages } from "@/lib/cloudinary";
import { RUKA_MOTION } from "@/lib/theme";
import { useIsClient, useReducedMotion } from "@/lib/motion/preferences";
import {
  GoldShineButton,
  OrnamentDivider,
  Reveal,
  SectionHeading,
  TiltCard,
  EditorialImage,
  Badge,
} from "@/components/ui";
import { HeroVisualSlot } from "@/components/visuals/hero-visual-slot";
import { FloatingBarberPropsSlot } from "@/components/visuals/floating-barber-props-3d";
import { MembershipCard3D } from "@/components/visuals/membership-card-3d";
import { BarberPortraitFrame } from "./barber-portrait-frame";
import { cn } from "@/lib/utils";

interface HomeExperienceProps {
  locale: SupportedLocale;
  brandName: string;
  tagline: string;
  bookNowLabel: string;
  viewServicesLabel: string;
  heroTitle: string;
  heroSubtitle: string;
  featuredServices: Service[];
  categories: ServiceCategory[];
  barbers: PublicBarber[];
  gallery: GalleryItem[];
  businessHours: BusinessHourLike[];
  formattedHours: FormattedHoursGroup[];
  salonName: string;
  streetAddress: string;
  addressLocality: string;
}

function computeColomboOpenState(businessHours: BusinessHourLike[]): boolean | null {
  if (!businessHours || businessHours.length === 0) return null;
  try {
    const now = new Date();
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Colombo",
      weekday: "short",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).formatToParts(now);

    const weekdayStr = parts.find((p) => p.type === "weekday")?.value;
    const hour = Number(parts.find((p) => p.type === "hour")?.value ?? 0);
    const minute = Number(parts.find((p) => p.type === "minute")?.value ?? 0);

    const dayMap: Record<string, number> = {
      Sun: 0,
      Mon: 1,
      Tue: 2,
      Wed: 3,
      Thu: 4,
      Fri: 5,
      Sat: 6,
    };
    const dow = weekdayStr ? dayMap[weekdayStr] : undefined;
    if (dow === undefined) return null;

    const todayRow = businessHours.find((h) => h.day_of_week === dow);
    if (!todayRow || todayRow.is_closed) return false;

    const [openH, openM] = todayRow.open_time.split(":").map(Number);
    const [closeH, closeM] = todayRow.close_time.split(":").map(Number);
    const nowMins = hour * 60 + minute;
    const openMins = (openH ?? 0) * 60 + (openM ?? 0);
    const closeMins = (closeH ?? 20) * 60 + (closeM ?? 0);

    return nowMins >= openMins && nowMins < closeMins;
  } catch {
    return null;
  }
}

export function HomeExperience({
  locale,
  brandName,
  tagline,
  bookNowLabel,
  viewServicesLabel,
  heroTitle,
  heroSubtitle,
  featuredServices,
  categories,
  barbers,
  gallery,
  businessHours,
  formattedHours,
  salonName,
  streetAddress,
  addressLocality,
}: HomeExperienceProps) {
  const isSi = locale === "si";
  const reduced = useReducedMotion();
  const isClient = useIsClient();
  const [lightboxItem, setLightboxItem] = React.useState<{
    src: string;
    alt: string;
  } | null>(null);
  const isOpenNow = isClient ? computeColomboOpenState(businessHours) : null;

  const categoryById = React.useMemo(
    () => new Map(categories.map((c) => [c.id, c])),
    [categories]
  );

  // Use DB gallery items if present; otherwise manifest gallery images
  const manifestGallery = React.useMemo(() => getManifestSectionImages("gallery"), []);
  const galleryCards = React.useMemo(() => {
    if (gallery.length > 0) {
      return gallery.slice(0, 8).map((g) => ({
        id: g.id,
        src: g.image_url,
        alt: isSi ? g.alt_text_si : g.alt_text_en,
        caption: isSi ? g.caption_si : g.caption_en,
      }));
    }
    return manifestGallery.slice(0, 8).map((m) => ({
      id: m.id,
      src: m.secureUrl,
      alt: brandName,
      caption: null,
    }));
  }, [gallery, manifestGallery, isSi, brandName]);

  const heroWords = React.useMemo(() => heroTitle.split(" "), [heroTitle]);

  return (
    <div className="relative overflow-x-clip">
      {/* =================================================================== */}
      {/* 1. FULL-VIEWPORT CINEMATIC 3D HERO                                  */}
      {/* =================================================================== */}
      <section className="relative min-h-[calc(100vh-76px)] flex items-center py-12 sm:py-16 overflow-hidden">
        {/* Background Atmospheric Layer */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          <EditorialImage
            manifestId="hero-interior-main"
            alt=""
            fill
            priority
            sizes="100vw"
            className="opacity-25 scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0E0B09]/85 via-[#0E0B09]/70 to-[#0E0B09]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(212,162,76,0.16),transparent_60%)]" />
          <div className="absolute inset-0 dumbara-pattern opacity-60" />
        </div>

        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            {/* Hero Copy & CTAs */}
            <div className="lg:col-span-7 text-center lg:text-left space-y-6">
              <motion.p
                initial={reduced ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1, ease: RUKA_MOTION.ease }}
                className={cn(
                  "text-xs font-semibold text-[var(--gold)]",
                  !isSi && "uppercase tracking-[0.28em]"
                )}
              >
                {tagline}
              </motion.p>

              {/* Split-Text Reveal Headline */}
              <h1 className="font-heading text-[clamp(2.25rem,5.4vw,4.35rem)] font-semibold leading-[1.08] text-[var(--ivory)]">
                {reduced ? (
                  heroTitle
                ) : (
                  heroWords.map((word, idx) => (
                    <motion.span
                      key={`${word}-${idx}`}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.65,
                        delay: 0.18 + idx * 0.06,
                        ease: RUKA_MOTION.ease,
                      }}
                      className="inline-block mr-[0.26em]"
                    >
                      {word}
                    </motion.span>
                  ))
                )}
              </h1>

              <motion.p
                initial={reduced ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.45, ease: RUKA_MOTION.ease }}
                className="max-w-xl mx-auto lg:mx-0 text-sm sm:text-base text-[var(--sand)] leading-relaxed"
              >
                {heroSubtitle}
              </motion.p>

              <motion.div
                initial={reduced ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.6, ease: RUKA_MOTION.ease }}
                className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-2"
              >
                <Link href={`/${locale}/book`}>
                  <GoldShineButton size="lg">{bookNowLabel}</GoldShineButton>
                </Link>
                <Link href={`/${locale}/services`}>
                  <GoldShineButton size="lg" variant="outline">
                    {viewServicesLabel}
                  </GoldShineButton>
                </Link>
              </motion.div>
            </div>

            {/* 3D Moonstone Hero Medallion */}
            <motion.div
              initial={reduced ? false : { opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.9, delay: 0.15, ease: RUKA_MOTION.ease }}
              className="lg:col-span-5 flex justify-center"
            >
              <HeroVisualSlot />
            </motion.div>
          </div>

          {/* Wordless Scroll Cue */}
          <motion.div
            aria-hidden="true"
            initial={reduced ? false : { opacity: 0 }}
            animate={{ opacity: 0.75 }}
            transition={{ duration: 0.8, delay: 0.85 }}
            className="mt-10 hidden sm:flex justify-center"
          >
            <div className="flex flex-col items-center gap-2 text-[var(--gold)]">
              <div className="h-8 w-[1px] bg-gradient-to-b from-transparent to-[var(--gold)]" />
              <ChevronDown className="h-4 w-4 animate-bounce" />
            </div>
          </motion.div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 2. SIGNATURE SERVICES (3D-TILT CARDS + FLOATING 3D PROPS)           */}
      {/* =================================================================== */}
      <section className="relative py-16 sm:py-24 border-t border-[var(--border)]">
        <FloatingBarberPropsSlot />

        <div className="mx-auto max-w-7xl px-4 sm:px-6 relative z-10">
          <Reveal>
            <SectionHeading
              locale={locale}
              eyebrow={tagline}
              title={isSi ? "ප්‍රධාන සේවා මෙනුව" : "Signature Services"}
              description={
                isSi
                  ? "පළපුරුදු ශිල්පීන් වෙතින් නිවැරදි මිල ගණන් යටතේ"
                  : "Transparent LKR pricing with personalized consultation"
              }
              withDivider
            />
          </Reveal>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuredServices.map((svc, idx) => {
              const cat = categoryById.get(svc.category_id);
              const catImg = getCategoryImage(cat?.code);

              return (
                <Reveal key={svc.id} delay={idx * RUKA_MOTION.staggerSec}>
                  <TiltCard className="h-full flex flex-col justify-between group">
                    <div>
                      <div className="relative h-44 w-full overflow-hidden border-b border-[var(--border)]">
                        <EditorialImage
                          manifestId={catImg?.id ?? "service-haircuts"}
                          alt={isSi ? svc.name_si : svc.name_en}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                          className="transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-t from-[#1A130E] via-transparent to-transparent"
                        />
                        {svc.is_quote_required && (
                          <div className="absolute top-3 right-3">
                            <Badge variant="default" className="backdrop-blur-md">
                              {isSi ? "විමසීම මත" : "Quote Required"}
                            </Badge>
                          </div>
                        )}
                      </div>

                      <div className="p-5 space-y-2.5">
                        <h3 className="font-heading text-lg font-semibold text-[var(--ivory)] leading-snug">
                          {isSi ? svc.name_si : svc.name_en}
                        </h3>
                        {(isSi ? svc.description_si : svc.description_en) && (
                          <p className="text-xs text-[var(--sand)] line-clamp-2 leading-relaxed">
                            {isSi ? svc.description_si : svc.description_en}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="px-5 pb-5 pt-3 border-t border-[var(--border)]/70 flex items-center justify-between gap-2">
                      <div>
                        <span className="text-xs text-[var(--sand)] flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 text-[var(--gold)]" />
                          {formatDuration(svc.duration_minutes, locale)}
                        </span>
                        <span className="mt-0.5 block font-semibold text-sm text-[var(--gold-soft)]">
                          {svc.is_quote_required
                            ? isSi
                              ? `සිට ${formatLKR(svc.price_lkr, locale)}`
                              : `From ${formatLKR(svc.price_lkr, locale)}`
                            : formatLKR(svc.price_lkr, locale)}
                        </span>
                      </div>

                      <Link
                        href={`/${locale}/book?service=${svc.id}`}
                        className="inline-flex min-h-[40px] items-center justify-center rounded-sm border border-[var(--border-strong)] px-3.5 text-xs font-medium text-[var(--ivory)] transition-colors hover:border-[var(--gold)] hover:text-[var(--gold-soft)]"
                      >
                        {isSi ? "වෙන්කරන්න" : "Book"}
                      </Link>
                    </div>
                  </TiltCard>
                </Reveal>
              );
            })}
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-6 text-xs">
            <Link
              href={`/${locale}/services`}
              className="inline-flex items-center gap-2 font-semibold text-[var(--gold-soft)] hover:text-[var(--gold)] transition-colors"
            >
              <span>{isSi ? "සියලුම සේවාවන් බලන්න" : "Explore full service menu"}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 3. HAIRSTYLE GALLERY (HORIZONTAL PARALLAX + LIGHTBOX)               */}
      {/* =================================================================== */}
      {galleryCards.length > 0 && (
        <section className="py-16 sm:py-24 bg-[#120E0B] border-t border-[var(--border)]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <SectionHeading
                locale={locale}
                align="left"
                title={isSi ? "RUKA ගැලරිය" : "RUKA Style Gallery"}
              />
              <Link
                href={`/${locale}/gallery`}
                className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--gold-soft)] hover:text-[var(--gold)]"
              >
                <span>{isSi ? "RUKA ගැලරිය" : "RUKA Style Gallery"}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="flex gap-5 overflow-x-auto pb-4 snap-x snap-mandatory scrollbar-none">
              {galleryCards.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLightboxItem({ src: item.src, alt: item.alt })}
                  className="group relative shrink-0 w-64 sm:w-72 aspect-[3/4] snap-start overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--teak)] text-left cursor-pointer focus-visible:ring-2 focus-visible:ring-[var(--gold)]"
                >
                  <EditorialImage
                    src={item.src}
                    manifestId={item.id}
                    alt={item.alt}
                    fill
                    portrait
                    sizes="288px"
                    className="transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#0E0B09]/90 via-transparent to-transparent"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[#0E0B09]/70 text-[var(--gold-soft)] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                  >
                    <ZoomIn className="h-4 w-4" />
                  </span>
                  {item.caption && (
                    <p className="absolute bottom-3 left-3 right-3 text-xs text-[var(--ivory)] line-clamp-2">
                      {item.caption}
                    </p>
                  )}
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* =================================================================== */}
      {/* 4. COLOMBO 07 FLAGSHIP SALON + HOURS + LIVE STATE                   */}
      {/* =================================================================== */}
      <section className="py-16 sm:py-24 border-t border-[var(--border)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <Reveal>
            <div className="glass-luxe rounded-2xl overflow-hidden grid lg:grid-cols-12">
              {/* Stylised Colombo 07 Location Visual */}
              <div className="lg:col-span-5 relative min-h-[280px] border-b lg:border-b-0 lg:border-r border-[var(--border)] overflow-hidden">
                <EditorialImage
                  manifestId="hero-tea-ritual"
                  alt={`${salonName} — ${streetAddress}, ${addressLocality}`}
                  fill
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="opacity-55"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0E0B09] via-[#0E0B09]/45 to-transparent" />

                {/* Live Open/Closed indicator dot (wordless + existing status tokens) */}
                <div className="absolute top-5 left-5 flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[#0E0B09]/80 px-3.5 py-1.5 backdrop-blur-md">
                  <span
                    aria-hidden="true"
                    className={cn(
                      "h-2.5 w-2.5 rounded-full",
                      isOpenNow === true
                        ? "bg-emerald-400 shadow-[0_0_10px_#34d399]"
                        : isOpenNow === false
                          ? "bg-amber-400"
                          : "bg-[var(--gold)]"
                    )}
                  />
                  <span className="text-[11px] font-medium text-[var(--ivory)]">
                    {addressLocality}
                  </span>
                </div>

                <div className="absolute bottom-5 left-5 right-5 space-y-1">
                  <div className="flex items-center gap-2 text-xs text-[var(--gold-soft)]">
                    <MapPin className="h-4 w-4 shrink-0" />
                    <span>{salonName}</span>
                  </div>
                  <p className="font-heading text-xl sm:text-2xl font-semibold text-[var(--ivory)]">
                    {streetAddress}, {addressLocality}
                  </p>
                </div>
              </div>

              {/* Hours & Quick Actions */}
              <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between gap-8">
                <div className="space-y-4">
                  <h2 className="font-heading text-2xl sm:text-3xl font-semibold text-[var(--ivory)]">
                    {isSi ? "කොළඹ 07 ප්‍රධාන ශාඛාව" : "Colombo 07 Flagship Salon"}
                  </h2>
                  <p className="text-xs font-medium text-[var(--sand)]">
                    {isSi ? "සැලෝන් මෙහෙයුම් වේලාවන් (Asia/Colombo)" : "Operating Hours (Asia/Colombo)"}
                  </p>

                  <div className="grid gap-2.5 sm:grid-cols-2 pt-2">
                    {formattedHours.map((group) => (
                      <div
                        key={group.label}
                        className={cn(
                          "flex items-center justify-between rounded-md border border-[var(--border)] bg-[rgba(14,11,9,0.5)] px-4 py-3 text-xs",
                          group.isClosed && "border-[var(--cinnamon)]/40 text-[var(--gold-soft)]"
                        )}
                      >
                        <span className="font-medium text-[var(--ivory)]">{group.label}</span>
                        <span className="tabular-nums text-[var(--sand)]">{group.timeText}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-[var(--border)] flex flex-wrap items-center gap-4 text-xs">
                  <Link
                    href={`/${locale}/queue`}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-sm border border-[var(--border-strong)] bg-[rgba(47,74,58,0.28)] px-4 py-2 font-semibold text-[var(--ivory)] hover:border-[var(--gold)] transition-colors"
                  >
                    <span>{isSi ? "සජීවී Walk-In පෝලිම →" : "Live Walk-In Queue →"}</span>
                  </Link>
                  <Link
                    href={`/${locale}/book/lookup`}
                    className="inline-flex min-h-[44px] items-center px-3 font-medium text-[var(--sand)] hover:text-[var(--gold-soft)] transition-colors"
                  >
                    {isSi ? "වෙන්කිරීමක් පරීක්ෂා කරන්න" : "Manage Existing Booking"}
                  </Link>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 5. MASTER BARBERS PREVIEW STRIP                                     */}
      {/* =================================================================== */}
      {barbers.length > 0 && (
        <section className="py-16 sm:py-24 border-t border-[var(--border)] bg-[#110D0A]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <Reveal>
              <SectionHeading
                locale={locale}
                eyebrow={isSi ? "අපගේ කණ්ඩායම" : "Our Craftsmen"}
                title={isSi ? "ප්‍රවීණ ශ්‍රී ලාංකේය බාබර් ශිල්පීන්" : "Master Barbers of Colombo"}
                withDivider
              />
            </Reveal>

            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {barbers.slice(0, 3).map((barber, idx) => (
                <Reveal key={barber.id} delay={idx * RUKA_MOTION.staggerSec}>
                  <TiltCard className="group h-full flex flex-col justify-between">
                    <div>
                      <BarberPortraitFrame
                        fullName={barber.fullName}
                        nickname={barber.nickname}
                        avatarUrl={barber.avatarUrl}
                      />
                      <div className="p-5 space-y-2">
                        <h3 className="font-heading text-xl font-semibold text-[var(--ivory)]">
                          {barber.fullName}
                        </h3>
                        <p className="text-xs text-[var(--sand)] line-clamp-2 leading-relaxed">
                          {isSi ? barber.bioSi || barber.bioEn : barber.bioEn || barber.bioSi}
                        </p>
                      </div>
                    </div>
                    <div className="px-5 pb-5">
                      <Link
                        href={`/${locale}/book?barber=${barber.id}`}
                        className="inline-flex min-h-[44px] w-full items-center justify-center rounded-sm border border-[var(--border-strong)] text-xs font-semibold text-[var(--ivory)] transition-colors hover:border-[var(--gold)] hover:text-[var(--gold-soft)]"
                      >
                        {isSi ? "වේලාවක් වෙන්කරන්න" : `Book with ${barber.nickname || barber.fullName}`}
                      </Link>
                    </div>
                  </TiltCard>
                </Reveal>
              ))}
            </div>

            <div className="mt-10 text-center">
              <Link
                href={`/${locale}/barbers`}
                className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--gold-soft)] hover:text-[var(--gold)]"
              >
                <span>{isSi ? "අපගේ බාබර්වරුන්" : "Meet the barbers"}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* =================================================================== */}
      {/* 6. GROOMING CLUB TEASER & FINAL CTA                                 */}
      {/* =================================================================== */}
      <section className="relative py-20 sm:py-28 border-t border-[var(--border)] overflow-hidden">
        {/* Ambient animated warm light */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_75%_35%,rgba(212,162,76,0.16),transparent_55%),radial-gradient(circle_at_20%_80%,rgba(140,74,47,0.18),transparent_55%)]"
        />

        <div className="mx-auto max-w-7xl px-4 sm:px-6 relative z-10">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <MembershipCard3D
                brandLabel={brandName}
                subtitleLabel={isSi ? "රුකා සාමාජිකත්ව වරප්‍රසාද" : "RUKA Grooming Club"}
              />
            </div>

            <div className="lg:col-span-6 space-y-5 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--gold)]">
                <Sparkles className="h-4 w-4" />
                <span>{isSi ? "සාමාජිකත්ව සැලසුම්" : "Grooming Subscriptions"}</span>
              </div>

              <h2 className="font-heading text-3xl sm:text-4xl font-semibold text-[var(--ivory)]">
                {isSi ? "රුකා සාමාජිකත්ව වරප්‍රසාද" : "RUKA Grooming Club"}
              </h2>

              <p className="text-sm text-[var(--sand)] leading-relaxed max-w-lg mx-auto lg:mx-0">
                {isSi
                  ? "දින 30ක චක්‍රයක් සඳහා ඇතුළත් කොණ්ඩ කැපීම්, රැවුල සත්කාර සහ ප්‍රමුඛතා වෙන්කිරීම් සමඟින් ඔබේ නඩත්තුව පහසු කරගන්න."
                  : "Disciplined 30-day maintenance with guaranteed service quotas, priority booking windows, and add-on courtesies."}
              </p>

              <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-4">
                <Link href={`/${locale}/memberships`}>
                  <GoldShineButton size="lg" variant="outline">
                    {isSi ? "සාමාජිකත්ව" : "Memberships"}
                  </GoldShineButton>
                </Link>
                <Link href={`/${locale}/book`}>
                  <GoldShineButton size="lg">{bookNowLabel}</GoldShineButton>
                </Link>
              </div>
            </div>
          </div>

          <OrnamentDivider variant="moonstone" className="mt-20" />
        </div>
      </section>

      {/* Lightbox Modal for Gallery */}
      <AnimatePresence>
        {lightboxItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxItem(null)}
            className="fixed inset-0 z-[70] bg-black/88 backdrop-blur-md flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label={lightboxItem.alt}
          >
            <button
              type="button"
              onClick={() => setLightboxItem(null)}
              aria-label="Close"
              className="fixed top-5 right-5 h-11 w-11 rounded-full border border-[var(--border-strong)] bg-[var(--teak)] text-[var(--ivory)] flex items-center justify-center cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-xl w-full aspect-[3/4] rounded-xl overflow-hidden border border-[var(--border-strong)]"
            >
              <EditorialImage
                src={lightboxItem.src}
                alt={lightboxItem.alt}
                fill
                portrait
                sizes="(max-width: 768px) 95vw, 576px"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
