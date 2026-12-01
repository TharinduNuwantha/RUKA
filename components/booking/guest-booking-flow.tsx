"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  Clock,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  AlertCircle,
  Scissors,
  ShieldCheck,
  RefreshCw,
  Sunrise,
  Sun,
  Moon,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PhoneInput } from "@/components/ui/phone-input";
import { Badge } from "@/components/ui/badge";
import { Stepper } from "@/components/ui/stepper";
import { GoldShineButton } from "@/components/ui/gold-shine-button";
import { OrnamentDivider } from "@/components/ui/ornament-divider";
import { BarberPortraitFrame } from "@/components/public/barber-portrait-frame";
import { GoldConfettiBurst } from "@/components/visuals/gold-confetti-burst";
import { formatLKR, formatDuration, formatTime } from "@/lib/formatters";
import type { SupportedLocale } from "@/lib/constants";
import type { Service, ServiceCategory } from "@/types/database";
import type { PublicBarber } from "@/server/staff/service";
import type { AvailableSlot, AvailabilityResult } from "@/server/booking/availability";
import type { BookingWithDetails } from "@/server/booking/service";
import { RUKA_MOTION } from "@/lib/theme";
import { useReducedMotion } from "@/lib/motion/preferences";
import { cn } from "@/lib/utils";

interface GuestBookingFlowProps {
  locale: SupportedLocale;
  categories: ServiceCategory[];
  services: Service[];
  barbers: PublicBarber[];
  initialBarberId?: string;
  initialServiceId?: string;
}

type BookingStep = "services" | "barber" | "datetime" | "details" | "confirmation";

function useAnimatedNumber(target: number, durationMs = 380) {
  const reduced = useReducedMotion();
  const [display, setDisplay] = React.useState(target);
  const prevRef = React.useRef(target);

  React.useEffect(() => {
    if (reduced) {
      prevRef.current = target;
      return;
    }

    const start = prevRef.current;
    const diff = target - start;
    if (diff === 0) return;

    let rafId = 0;
    const startTime = performance.now();

    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(start + diff * eased));
      if (t < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        prevRef.current = target;
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [target, durationMs, reduced]);

  return reduced ? target : display;
}

function getColomboHour(isoString: string): number {
  try {
    const hourStr = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Colombo",
      hour: "numeric",
      hour12: false,
    }).format(new Date(isoString));
    return Number(hourStr);
  } catch {
    return 12;
  }
}

export function GuestBookingFlow({
  locale,
  categories,
  services,
  barbers,
  initialBarberId,
  initialServiceId,
}: GuestBookingFlowProps) {
  const isSi = locale === "si";
  const reduced = useReducedMotion();

  const [step, setStep] = React.useState<BookingStep>("services");
  const [activeCategoryId, setActiveCategoryId] = React.useState<string>("all");

  const [selectedServiceIds, setSelectedServiceIds] = React.useState<string[]>(
    initialServiceId ? [initialServiceId] : []
  );
  const [selectedBarberId, setSelectedBarberId] = React.useState<string | null>(
    initialBarberId || null
  );
  const [selectedDate, setSelectedDate] = React.useState<string>(() => {
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
    return tomorrow.toISOString().slice(0, 10);
  });
  const [selectedSlot, setSelectedSlot] = React.useState<AvailableSlot | null>(null);

  const [fullName, setFullName] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [notes, setNotes] = React.useState("");

  const [loadingSlots, setLoadingSlots] = React.useState(false);
  const [availability, setAvailability] = React.useState<AvailabilityResult | null>(null);
  const [slotsError, setSlotsError] = React.useState<string | null>(null);

  const [submitting, setSubmitting] = React.useState(false);
  const [submitError, setSubmitError] = React.useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = React.useState<BookingWithDetails | null>(null);

  const selectedServices = React.useMemo(
    () => services.filter((s) => selectedServiceIds.includes(s.id)),
    [services, selectedServiceIds]
  );

  const totalDuration = React.useMemo(
    () => selectedServices.reduce((sum, s) => sum + s.duration_minutes, 0),
    [selectedServices]
  );

  const totalPrice = React.useMemo(
    () => selectedServices.reduce((sum, s) => sum + s.price_lkr, 0),
    [selectedServices]
  );

  const animatedTotalPrice = useAnimatedNumber(totalPrice);
  const animatedTotalDuration = useAnimatedNumber(totalDuration);

  const hasQuoteRequired = React.useMemo(
    () => selectedServices.some((s) => s.is_quote_required),
    [selectedServices]
  );

  const toggleService = (id: string) => {
    setSelectedServiceIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
    setSelectedSlot(null);
  };

  React.useEffect(() => {
    if (step !== "datetime" || selectedServiceIds.length === 0) return;

    let isMounted = true;
    queueMicrotask(() => {
      if (isMounted) {
        setLoadingSlots(true);
        setSlotsError(null);
      }
    });

    const params = new URLSearchParams({
      date: selectedDate,
      serviceIds: selectedServiceIds.join(","),
    });
    if (selectedBarberId) {
      params.set("staffId", selectedBarberId);
    }

    fetch(`/api/booking/availability?${params.toString()}`)
      .then(async (res) => {
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.error || "Failed to load available slots");
        }
        return res.json();
      })
      .then((data: AvailabilityResult) => {
        if (isMounted) {
          setAvailability(data);
          setLoadingSlots(false);
        }
      })
      .catch((err: Error) => {
        if (isMounted) {
          setSlotsError(err.message);
          setLoadingSlots(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [step, selectedDate, selectedServiceIds, selectedBarberId]);

  const upcomingDates = React.useMemo(() => {
    const dates: Array<{ dateStr: string; labelEn: string; labelSi: string; isToday: boolean }> = [];
    const now = new Date();
    for (let i = 0; i < 7; i++) {
      const d = new Date(now.getTime() + i * 24 * 60 * 60 * 1000);
      const dateStr = d.toISOString().slice(0, 10);
      const dayNameEn = d.toLocaleDateString("en-US", { weekday: "short", timeZone: "Asia/Colombo" });
      const dayNameSi = d.toLocaleDateString("si-LK", { weekday: "short", timeZone: "Asia/Colombo" });
      const dayNum = d.getDate();
      const monthEn = d.toLocaleDateString("en-US", { month: "short", timeZone: "Asia/Colombo" });

      const labelEn = i === 0 ? "Today" : i === 1 ? "Tomorrow" : `${dayNameEn}, ${dayNum} ${monthEn}`;
      const labelSi = i === 0 ? "අද" : i === 1 ? "හෙට" : `${dayNameSi}, ${dayNum}`;
      dates.push({ dateStr, labelEn, labelSi, isToday: i === 0 });
    }
    return dates;
  }, []);

  const eligibleBarbers = React.useMemo(() => {
    if (selectedServiceIds.length === 0) return barbers;
    return barbers.filter((b) =>
      selectedServiceIds.every((sId) => b.serviceIds.includes(sId))
    );
  }, [barbers, selectedServiceIds]);

  const groupedSlots = React.useMemo(() => {
    const slots = availability?.slots ?? [];
    const morning: AvailableSlot[] = [];
    const afternoon: AvailableSlot[] = [];
    const evening: AvailableSlot[] = [];

    for (const slot of slots) {
      const hr = getColomboHour(slot.startTime);
      if (hr < 12) morning.push(slot);
      else if (hr < 17) afternoon.push(slot);
      else evening.push(slot);
    }

    return [
      { key: "morning", icon: Sunrise, slots: morning },
      { key: "afternoon", icon: Sun, slots: afternoon },
      { key: "evening", icon: Moon, slots: evening },
    ].filter((g) => g.slots.length > 0);
  }, [availability]);

  const handleConfirmBooking = async () => {
    if (!selectedSlot || submitting) return;

    if (!fullName.trim()) {
      setSubmitError(isSi ? "කරුණාකර ඔබගේ නම ඇතුළත් කරන්න." : "Please enter your full name.");
      return;
    }
    if (!phone.trim() || phone.length < 9) {
      setSubmitError(
        isSi
          ? "කරුණාකර නිවැරදි දුරකථන අංකයක් ඇතුළත් කරන්න."
          : "Please enter a valid 9-digit mobile phone number."
      );
      return;
    }

    setSubmitting(true);
    setSubmitError(null);

    try {
      const res = await fetch("/api/booking/reserve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          guestCustomer: {
            fullName: fullName.trim(),
            phone: phone.trim(),
            email: email.trim() || undefined,
            notes: notes.trim() || undefined,
          },
          staffId: selectedSlot.staffId,
          serviceIds: selectedServiceIds,
          startTime: selectedSlot.startTime,
          channel: "online_guest",
          notes: notes.trim() || undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (res.status === 409 || data.code === "SLOT_UNAVAILABLE") {
          setSubmitError(
            isSi
              ? "මෙම වේලාව වෙනත් පාරිභෝගිකයෙකු විසින් වෙන් කර ඇත. කරුණාකර වෙනත් වේලාවක් තෝරන්න."
              : "This time slot was just booked by another customer. Please select another time."
          );
          setStep("datetime");
          setSelectedSlot(null);
          return;
        }
        throw new Error(data.error || "Failed to confirm appointment");
      }

      setConfirmedBooking(data as BookingWithDetails);
      setStep("confirmation");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Booking could not be created.";
      setSubmitError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  // =========================================================================
  // SUCCESS CONFIRMATION SCREEN
  // =========================================================================
  if (step === "confirmation" && confirmedBooking) {
    return (
      <div className="relative max-w-2xl mx-auto py-8 sm:py-12 px-2 sm:px-4 text-center">
        <GoldConfettiBurst />

        <motion.div
          initial={reduced ? false : { scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.6, ease: RUKA_MOTION.ease }}
          className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full border-2 border-[var(--gold)] bg-[var(--teak)] text-[var(--gold-soft)] shadow-[0_0_40px_rgba(212,162,76,0.4)]"
        >
          <CheckCircle2 className="w-11 h-11" />
        </motion.div>

        <Badge variant="default" className="mb-3 px-3.5 py-1 text-xs">
          {isSi ? "වෙන්කිරීම තහවුරු විය" : "Appointment Confirmed"}
        </Badge>

        <h1 className="font-heading text-3xl sm:text-4xl font-semibold text-[var(--ivory)] mb-2">
          {isSi ? "ඔබගේ හමුවීම සාර්ථකව වෙන් කෙරිණි" : "Your Appointment is Reserved"}
        </h1>

        <p className="text-[var(--sand)] text-sm mb-8">
          {isSi
            ? "වෙන්කිරීමේ අංකය පහත සඳහන් වේ. කරුණාකර එය සුරක්ෂිතව තබා ගන්න."
            : "Keep your booking reference handy for changes or verification upon arrival."}
        </p>

        {/* Ticket-Style Reference Card */}
        <div className="glass-luxe rounded-2xl p-6 sm:p-8 mb-8 text-left space-y-6 overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-xs uppercase tracking-wider text-[var(--sand)]">
                {isSi ? "වෙන්කිරීමේ අංකය" : "Booking Reference"}
              </span>
              <div className="text-2xl sm:text-3xl font-mono font-bold gold-gradient-text mt-1">
                {confirmedBooking.booking_reference}
              </div>
            </div>
            <Badge variant="success" className="w-fit text-xs">
              {isSi ? "තහවුරු කරන ලදී" : "Status: Confirmed"}
            </Badge>
          </div>

          <div className="ticket-perforated pt-6 grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm">
            <div>
              <span className="text-xs text-[var(--sand)] block">
                {isSi ? "දිනය සහ වේලාව" : "Date & Time (Asia/Colombo)"}
              </span>
              <span className="font-medium text-[var(--ivory)]">
                {new Date(confirmedBooking.start_time).toLocaleDateString(
                  isSi ? "si-LK" : "en-US",
                  {
                    timeZone: "Asia/Colombo",
                    weekday: "short",
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  }
                )}{" "}
                • {formatTime(confirmedBooking.start_time, locale)}
              </span>
            </div>

            <div>
              <span className="text-xs text-[var(--sand)] block">
                {isSi ? "බාබර් ශිල්පී" : "Master Barber"}
              </span>
              <span className="font-medium text-[var(--ivory)]">
                {confirmedBooking.staff.nickname || confirmedBooking.staff.full_name}
              </span>
            </div>

            <div>
              <span className="text-xs text-[var(--sand)] block">
                {isSi ? "පාරිභෝගික නම" : "Guest Name"}
              </span>
              <span className="font-medium text-[var(--ivory)]">
                {confirmedBooking.customer.full_name} ({confirmedBooking.customer.phone})
              </span>
            </div>

            <div>
              <span className="text-xs text-[var(--sand)] block">
                {isSi ? "මුළු මුදල" : "Total Price"}
              </span>
              <span className="font-semibold text-[var(--gold-soft)]">
                {formatLKR(confirmedBooking.total_price_lkr, locale)}
              </span>
            </div>
          </div>

          <div className="pt-4 border-t border-[var(--border)] space-y-2">
            <span className="text-xs text-[var(--sand)] block">
              {isSi ? "තෝරාගත් සේවාවන්" : "Reserved Services"}
            </span>
            {confirmedBooking.items.map((item) => (
              <div key={item.id} className="flex justify-between text-xs text-[var(--ivory)]">
                <span>{isSi ? item.service_name_si : item.service_name_en}</span>
                <span className="text-[var(--sand)]">
                  {formatDuration(item.service_duration_minutes, locale)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Cancellation Notice */}
        <div className="rounded-xl border border-[var(--border)] bg-[var(--teak)]/80 p-4 text-xs text-[var(--sand)] text-left mb-8 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-[var(--gold)] shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-[var(--ivory)] block mb-0.5">
              {isSi ? "අවලංගු කිරීමේ ප්‍රතිපත්තිය" : "Cancellation Courtesy"}
            </span>
            {isSi
              ? "නොමිලේ අවලංගු කිරීම හමුවීමට පැය 2කට පෙර කළ හැක. ඔබගේ වෙන්කිරීම පරීක්ෂා කිරීමට හෝ අවලංගු කිරීමට වෙන්කිරීම් සොයන්න පිටුව භාවිතා කරන්න."
              : "Complimentary cancellation is available up to 2 hours prior to your slot. Use our Booking Lookup page to check or cancel your appointment at any time."}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link href={`/${locale}/book/lookup`} className="w-full sm:w-auto">
            <GoldShineButton variant="outline" size="lg" className="w-full">
              {isSi ? "වෙන්කිරීම පරීක්ෂා කරන්න" : "Lookup or Manage Booking"}
            </GoldShineButton>
          </Link>
          <Link href={`/${locale}`} className="w-full sm:w-auto">
            <GoldShineButton size="lg" className="w-full">
              {isSi ? "මුල් පිටුවට" : "Return to Home"}
            </GoldShineButton>
          </Link>
        </div>
      </div>
    );
  }

  const stepOrder: BookingStep[] = ["services", "barber", "datetime", "details"];
  const currentStepIndex = stepOrder.indexOf(step);

  const visibleCategories = categories.filter((category) => {
    if (activeCategoryId !== "all" && category.id !== activeCategoryId) return false;
    return services.some((s) => s.category_id === category.id && s.is_active);
  });

  return (
    <div className="mx-auto max-w-6xl py-6 sm:py-10 px-2 sm:px-4">
      {/* Animated Gold Progress Stepper */}
      <Stepper
        currentIndex={currentStepIndex}
        onStepClick={(idx) => {
          const target = stepOrder[idx];
          if (target) setStep(target);
        }}
        steps={[
          { id: "services", label: isSi ? "සේවාවන්" : "Services", clickable: true },
          {
            id: "barber",
            label: isSi ? "බාබර් ශිල්පී" : "Barber",
            clickable: selectedServiceIds.length > 0,
          },
          {
            id: "datetime",
            label: isSi ? "දිනය සහ වේලාව" : "Date & Time",
            clickable: selectedServiceIds.length > 0,
          },
          {
            id: "details",
            label: isSi ? "තොරතුරු" : "Details",
            clickable: Boolean(selectedSlot),
          },
        ]}
        className="mb-8"
      />

      <OrnamentDivider variant="hairline" className="mb-8" />

      {submitError && (
        <div
          role="alert"
          className="mb-6 p-4 rounded-xl bg-red-950/45 border border-red-700/70 text-red-200 text-sm flex items-start gap-3"
        >
          <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
          <div className="flex-1">{submitError}</div>
        </div>
      )}

      <AnimatePresence mode="wait">
        {/* ================================================================= */}
        {/* STEP 1: SERVICE MULTI-SELECT (SIDE SUMMARY ON DESKTOP, DOCK MOBILE) */}
        {/* ================================================================= */}
        {step === "services" && (
          <motion.div
            key="step-services"
            initial={reduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? undefined : { opacity: 0, y: -12 }}
            transition={{ duration: 0.35, ease: RUKA_MOTION.ease }}
            className="lg:grid lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-8 items-start"
          >
            {/* Left Service List (padded at bottom on mobile so fixed bar never overlaps) */}
            <div className="min-w-0 pb-36 lg:pb-0">
              <div className="mb-6">
                <h1 className="font-heading text-2xl sm:text-3xl font-semibold text-[var(--ivory)]">
                  {isSi ? "සේවාවන් තෝරන්න" : "Select Your Services"}
                </h1>
                <p className="text-sm text-[var(--sand)] mt-1">
                  {isSi
                    ? "ඔබට අවශ්‍ය සේවාවන් එකක් හෝ කිහිපයක් තෝරා ගත හැක."
                    : "Choose one or more precision treatments for your appointment."}
                </p>
              </div>

              {/* Category Filter Tabs */}
              <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-6 scrollbar-none">
                <button
                  type="button"
                  onClick={() => setActiveCategoryId("all")}
                  className={cn(
                    "min-h-[40px] shrink-0 rounded-full px-4 py-1.5 text-xs font-medium border transition-all cursor-pointer",
                    activeCategoryId === "all"
                      ? "gold-gradient-bg border-[var(--gold-soft)] text-[#120D09] font-semibold"
                      : "border-[var(--border)] bg-[var(--teak)] text-[var(--sand)] hover:border-[var(--gold)]"
                  )}
                >
                  {isSi ? "සේවාවන්" : "Services"}
                </button>
                {categories.map((cat) => {
                  const hasItems = services.some((s) => s.category_id === cat.id && s.is_active);
                  if (!hasItems) return null;
                  const active = activeCategoryId === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setActiveCategoryId(cat.id)}
                      className={cn(
                        "min-h-[40px] shrink-0 rounded-full px-4 py-1.5 text-xs font-medium border transition-all cursor-pointer whitespace-nowrap",
                        active
                          ? "gold-gradient-bg border-[var(--gold-soft)] text-[#120D09] font-semibold"
                          : "border-[var(--border)] bg-[var(--teak)] text-[var(--sand)] hover:border-[var(--gold)]"
                      )}
                    >
                      {isSi ? cat.name_si : cat.name_en}
                    </button>
                  );
                })}
              </div>

              <div className="space-y-8">
                {visibleCategories.map((category) => {
                  const catServices = services.filter(
                    (s) => s.category_id === category.id && s.is_active
                  );
                  return (
                    <div key={category.id} className="space-y-3.5">
                      <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--gold)] flex items-center gap-2">
                        <Scissors className="w-4 h-4 shrink-0" />
                        <span>{isSi ? category.name_si : category.name_en}</span>
                      </h2>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                        {catServices.map((service) => {
                          const isSelected = selectedServiceIds.includes(service.id);
                          return (
                            <button
                              key={service.id}
                              type="button"
                              onClick={() => toggleService(service.id)}
                              aria-pressed={isSelected}
                              className={cn(
                                "text-left p-4 rounded-xl border transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] flex flex-col justify-between cursor-pointer",
                                isSelected
                                  ? "glass-luxe border-[var(--gold)] -translate-y-0.5 shadow-[0_12px_28px_-10px_rgba(212,162,76,0.4)]"
                                  : "bg-[var(--teak)]/85 border-[var(--border)] hover:border-[var(--border-strong)]"
                              )}
                            >
                              <div className="flex items-start justify-between gap-3 w-full">
                                <div className="flex-1 min-w-0">
                                  <div className="font-medium text-sm text-[var(--ivory)]">
                                    {isSi ? service.name_si : service.name_en}
                                  </div>
                                  {(isSi ? service.description_si : service.description_en) && (
                                    <p className="text-xs text-[var(--sand)] mt-1 line-clamp-2">
                                      {isSi ? service.description_si : service.description_en}
                                    </p>
                                  )}
                                </div>

                                <span
                                  aria-hidden="true"
                                  className={cn(
                                    "w-6 h-6 rounded-md flex items-center justify-center border shrink-0 transition-all",
                                    isSelected
                                      ? "gold-gradient-bg border-[var(--gold-soft)] text-[#120D09]"
                                      : "border-[var(--border-strong)] bg-[var(--ebony)]/60"
                                  )}
                                >
                                  {isSelected && <Check className="w-4 h-4 stroke-[2.5]" />}
                                </span>
                              </div>

                              <div className="flex items-center justify-between w-full mt-4 pt-3 border-t border-[var(--border)]/70 text-xs">
                                <span className="text-[var(--sand)] flex items-center gap-1.5">
                                  <Clock className="w-3.5 h-3.5 text-[var(--gold)]" />
                                  {formatDuration(service.duration_minutes, locale)}
                                </span>
                                <div className="font-semibold text-[var(--gold-soft)]">
                                  {service.is_quote_required ? (
                                    <Badge
                                      variant="outline"
                                      className="text-[10px] border-[var(--gold)] text-[var(--gold-soft)]"
                                    >
                                      {isSi ? "විමසීම මත" : "Quote Required"}
                                    </Badge>
                                  ) : (
                                    formatLKR(service.price_lkr, locale)
                                  )}
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Desktop Sticky Side Summary (Zero Overlap) */}
            <aside className="hidden lg:block lg:sticky lg:top-24">
              <div className="glass-luxe rounded-2xl p-6 space-y-5">
                <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[var(--sand)]">
                    {isSi ? "තෝරාගත් සේවා" : "Selected"} ({selectedServices.length})
                  </span>
                  <span className="text-xs text-[var(--gold)] tabular-nums">
                    {formatDuration(animatedTotalDuration, locale)}
                  </span>
                </div>

                {selectedServices.length === 0 ? (
                  <p className="text-xs text-[var(--sand)] py-4 text-center">
                    {isSi
                      ? "ඔබට අවශ්‍ය සේවාවන් එකක් හෝ කිහිපයක් තෝරා ගත හැක."
                      : "Choose one or more precision treatments for your appointment."}
                  </p>
                ) : (
                  <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                    {selectedServices.map((s) => (
                      <div key={s.id} className="flex justify-between gap-2 text-xs">
                        <span className="text-[var(--ivory)] truncate">
                          {isSi ? s.name_si : s.name_en}
                        </span>
                        <span className="text-[var(--gold-soft)] shrink-0 tabular-nums">
                          {formatLKR(s.price_lkr, locale)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="border-t border-[var(--border)] pt-4 flex items-baseline justify-between">
                  <span className="text-xs text-[var(--sand)]">
                    {isSi ? "ගෙවිය යුතු මුදල" : "Total Estimated"}
                  </span>
                  <div className="font-heading font-bold text-2xl gold-gradient-text tabular-nums">
                    {hasQuoteRequired && (
                      <span className="text-xs font-sans font-normal text-[var(--sand)] mr-1">
                        {isSi ? "ආරම්භය" : "From"}
                      </span>
                    )}
                    {formatLKR(animatedTotalPrice, locale)}
                  </div>
                </div>

                <GoldShineButton
                  size="lg"
                  disabled={selectedServiceIds.length === 0}
                  onClick={() => setStep("barber")}
                  className="w-full text-xs"
                >
                  <span>{isSi ? "බාබර් ශිල්පියා තෝරන්න" : "Continue to Barber"}</span>
                  <ChevronRight className="w-4 h-4" />
                </GoldShineButton>
              </div>
            </aside>

            {/* Mobile Fixed Bottom-Docked Bar (Never Overlaps Cards) */}
            <div className="fixed bottom-0 inset-x-0 z-30 lg:hidden border-t border-[var(--border-strong)] bg-[rgba(14,11,9,0.95)] backdrop-blur-lg px-4 pt-3 pb-[max(0.85rem,env(safe-area-inset-bottom))] shadow-[0_-12px_32px_rgba(0,0,0,0.75)]">
              <div className="mx-auto max-w-xl flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <span className="text-[11px] text-[var(--sand)] block">
                    {isSi ? "තෝරාගත් සේවා" : "Selected"} ({selectedServices.length})
                  </span>
                  <div className="font-heading font-bold text-base sm:text-lg text-[var(--ivory)] truncate tabular-nums">
                    {hasQuoteRequired && (
                      <span className="text-[11px] font-sans font-normal text-[var(--sand)] mr-1">
                        {isSi ? "ආරම්භය" : "From"}
                      </span>
                    )}
                    {formatLKR(animatedTotalPrice, locale)} •{" "}
                    {formatDuration(animatedTotalDuration, locale)}
                  </div>
                </div>

                <GoldShineButton
                  size="md"
                  disabled={selectedServiceIds.length === 0}
                  onClick={() => setStep("barber")}
                  className="shrink-0 min-h-[44px] text-xs px-4"
                >
                  <span>{isSi ? "බාබර් ශිල්පියා තෝරන්න" : "Continue to Barber"}</span>
                  <ChevronRight className="w-4 h-4" />
                </GoldShineButton>
              </div>
            </div>
          </motion.div>
        )}

        {/* ================================================================= */}
        {/* STEP 2: BARBER SELECTION                                          */}
        {/* ================================================================= */}
        {step === "barber" && (
          <motion.div
            key="step-barber"
            initial={reduced ? false : { opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduced ? undefined : { opacity: 0, x: -18 }}
            transition={{ duration: 0.35, ease: RUKA_MOTION.ease }}
          >
            <div className="mb-6 flex items-center justify-between gap-4">
              <div>
                <h1 className="font-heading text-2xl sm:text-3xl font-semibold text-[var(--ivory)]">
                  {isSi ? "බාබර් ශිල්පියා තෝරන්න" : "Choose Your Barber"}
                </h1>
                <p className="text-sm text-[var(--sand)] mt-1">
                  {isSi
                    ? "ඕනෑම දක්ෂ ශිල්පියෙකු හෝ ඔබේ කැමති බාබර් ශිල්පියා තෝරා ගන්න."
                    : "Select a preferred resident master craftsman or choose First Available."}
                </p>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setStep("services")}>
                <ChevronLeft className="w-4 h-4 mr-1" />
                {isSi ? "ආපසු" : "Back"}
              </Button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
              {/* Any Master Barber */}
              <button
                type="button"
                onClick={() => setSelectedBarberId(null)}
                aria-pressed={selectedBarberId === null}
                className={cn(
                  "rounded-2xl border p-6 text-center transition-all duration-300 cursor-pointer flex flex-col items-center justify-center",
                  selectedBarberId === null
                    ? "glass-luxe border-[var(--gold)] shadow-[0_0_28px_-8px_rgba(212,162,76,0.45)]"
                    : "bg-[var(--teak)]/80 border-[var(--border)] hover:border-[var(--border-strong)]"
                )}
              >
                <div className="w-20 h-20 rounded-full mb-4 bg-[var(--tea)]/55 border border-[var(--border-strong)] flex items-center justify-center">
                  <Scissors className="w-8 h-8 text-[var(--gold-soft)]" />
                </div>
                <h3 className="font-heading text-lg font-semibold text-[var(--ivory)]">
                  {isSi ? "පළමුව ලබාගත හැකි ශිල්පී" : "Any Master Barber"}
                </h3>
                <p className="text-xs text-[var(--sand)] mt-1.5">
                  {isSi ? "ලබාගත හැකි ඉක්මන්ම වේලාව" : "Earliest slot with a qualified craftsman"}
                </p>
                {selectedBarberId === null && (
                  <Badge variant="default" className="mt-4">
                    {isSi ? "තෝරාගෙන ඇත" : "Selected"}
                  </Badge>
                )}
              </button>

              {/* Resident Craftsmen */}
              {eligibleBarbers.map((barber) => {
                const isEligible = selectedServiceIds.every((sId) =>
                  barber.serviceIds.includes(sId)
                );
                const isSelected = selectedBarberId === barber.id;

                return (
                  <button
                    key={barber.id}
                    type="button"
                    disabled={!isEligible}
                    onClick={() => isEligible && setSelectedBarberId(barber.id)}
                    aria-pressed={isSelected}
                    className={cn(
                      "group rounded-2xl border overflow-hidden text-left transition-all duration-300 flex flex-col justify-between",
                      !isEligible
                        ? "opacity-50 cursor-not-allowed bg-[var(--teak)]/50 border-[var(--border)]"
                        : isSelected
                          ? "cursor-pointer glass-luxe border-[var(--gold)] shadow-[0_0_28px_-8px_rgba(212,162,76,0.45)]"
                          : "cursor-pointer bg-[var(--teak)]/80 border-[var(--border)] hover:border-[var(--border-strong)]"
                    )}
                  >
                    <BarberPortraitFrame
                      fullName={barber.fullName}
                      nickname={barber.nickname}
                      avatarUrl={barber.avatarUrl}
                      aspectClassName="aspect-[16/10]"
                    />
                    <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                      <div>
                        <h3 className="font-heading text-lg font-semibold text-[var(--ivory)]">
                          {barber.nickname || barber.fullName}
                        </h3>
                        <p className="text-xs text-[var(--sand)] mt-1 line-clamp-2">
                          {isSi ? barber.bioSi || barber.bioEn : barber.bioEn || barber.bioSi}
                        </p>
                      </div>

                      <div>
                        {!isEligible ? (
                          <Badge variant="warning" className="text-[10px]">
                            {isSi ? "සේවාවන් අදාළ නොවේ" : "Unskilled for service"}
                          </Badge>
                        ) : isSelected ? (
                          <Badge variant="default" className="text-[10px]">
                            {isSi ? "තෝරාගෙන ඇත" : "Selected"}
                          </Badge>
                        ) : null}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex justify-between items-center pt-5 border-t border-[var(--border)]">
              <Button variant="ghost" onClick={() => setStep("services")}>
                <ChevronLeft className="w-4 h-4 mr-1" />
                {isSi ? "සේවා වෙත ආපසු" : "Back to Services"}
              </Button>
              <GoldShineButton onClick={() => setStep("datetime")}>
                <span>{isSi ? "වේලාව තෝරන්න" : "Select Date & Time"}</span>
                <ChevronRight className="w-4 h-4" />
              </GoldShineButton>
            </div>
          </motion.div>
        )}

        {/* ================================================================= */}
        {/* STEP 3: DATE & TIME SELECTION                                     */}
        {/* ================================================================= */}
        {step === "datetime" && (
          <motion.div
            key="step-datetime"
            initial={reduced ? false : { opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduced ? undefined : { opacity: 0, x: -18 }}
            transition={{ duration: 0.35, ease: RUKA_MOTION.ease }}
          >
            <div className="mb-6 flex items-center justify-between gap-4">
              <div>
                <h1 className="font-heading text-2xl sm:text-3xl font-semibold text-[var(--ivory)]">
                  {isSi ? "දිනය සහ වේලාව තෝරන්න" : "Select Date & Time"}
                </h1>
                <p className="text-sm text-[var(--sand)] mt-1">
                  {isSi
                    ? "කොළඹ දේශීය වේලාව අනුව හමුවීම් වෙන්කෙරේ (Asia/Colombo)."
                    : "All appointment slots are scheduled in local Colombo time (Asia/Colombo)."}
                </p>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setStep("barber")}>
                <ChevronLeft className="w-4 h-4 mr-1" />
                {isSi ? "ආපසු" : "Back"}
              </Button>
            </div>

            {/* Quick Date Chips */}
            <div className="mb-7">
              <span className="text-xs uppercase font-medium tracking-wider text-[var(--sand)] block mb-2.5">
                {isSi ? "දිනය" : "Date"}
              </span>
              <div className="flex gap-2.5 overflow-x-auto pb-2 scrollbar-none">
                {upcomingDates.map((item) => {
                  const isSelected = selectedDate === item.dateStr;
                  return (
                    <button
                      key={item.dateStr}
                      type="button"
                      onClick={() => {
                        setSelectedDate(item.dateStr);
                        setSelectedSlot(null);
                      }}
                      className={cn(
                        "relative min-h-[44px] px-4 py-2 rounded-lg border text-xs font-semibold whitespace-nowrap transition-all duration-200 cursor-pointer flex items-center gap-2",
                        isSelected
                          ? "gold-gradient-bg text-[#120D09] border-[var(--gold-soft)] shadow-[0_8px_20px_-6px_rgba(212,162,76,0.45)]"
                          : "bg-[var(--teak)] text-[var(--ivory)] border-[var(--border)] hover:border-[var(--gold)]"
                      )}
                    >
                      {item.isToday && (
                        <span
                          aria-hidden="true"
                          className={cn(
                            "h-2 w-2 rounded-full",
                            isSelected ? "bg-[#120D09]" : "bg-[var(--gold)]"
                          )}
                        />
                      )}
                      <span>{isSi ? item.labelSi : item.labelEn}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Slots View (Grouped visually with icons only: Morning / Afternoon / Evening) */}
            <div className="mb-8">
              <span className="text-xs uppercase font-medium tracking-wider text-[var(--sand)] block mb-3">
                {isSi ? "ලබාගත හැකි වේලාවන්" : "Available Slots"}
              </span>

              {loadingSlots ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <div
                      key={i}
                      className="h-16 rounded-xl bg-[var(--teak)] border border-[var(--border)] animate-pulse"
                    />
                  ))}
                </div>
              ) : slotsError ? (
                <div className="p-4 rounded-xl bg-red-950/40 border border-red-800 text-red-200 text-xs">
                  {slotsError}
                </div>
              ) : availability?.isClosed ? (
                <div className="glass-luxe p-8 rounded-2xl text-center">
                  <AlertCircle className="w-8 h-8 text-[var(--gold)] mx-auto mb-2" />
                  <h4 className="font-heading text-lg font-semibold text-[var(--ivory)]">
                    {isSi ? "සැලෝන් එක වසා ඇත" : "Salon is Closed"}
                  </h4>
                  <p className="text-xs text-[var(--sand)] mt-1">
                    {availability.closureReason || "No slots available on this date."}
                  </p>
                  {availability.suggestedDates && availability.suggestedDates.length > 0 && (
                    <div className="mt-4">
                      <span className="text-xs text-[var(--sand)] block mb-2">
                        {isSi ? "යෝජිත ඉදිරි දින:" : "Suggested dates:"}
                      </span>
                      <div className="flex flex-wrap justify-center gap-2">
                        {availability.suggestedDates.map((d) => (
                          <button
                            key={d}
                            type="button"
                            onClick={() => {
                              setSelectedDate(d);
                              setSelectedSlot(null);
                            }}
                            className="min-h-[36px] px-3 py-1.5 rounded-md text-xs bg-[var(--walnut)] border border-[var(--border-strong)] hover:border-[var(--gold)] text-[var(--ivory)] cursor-pointer"
                          >
                            {d}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : !availability?.slots || availability.slots.length === 0 ? (
                <div className="glass-luxe p-8 rounded-2xl text-center">
                  <Clock className="w-8 h-8 text-[var(--sand)] mx-auto mb-2" />
                  <h4 className="font-heading text-lg font-semibold text-[var(--ivory)]">
                    {isSi ? "වේලාවන් ඉතිරිව නැත" : "No Available Slots on This Date"}
                  </h4>
                  <p className="text-xs text-[var(--sand)] mt-1">
                    {isSi
                      ? "සියලුම වේලාවන් වෙන් කර ඇත. කරුණාකර වෙනත් දිනයක් තෝරන්න."
                      : "All appointment slots for this date and barber combination are reserved. Please select another date."}
                  </p>
                </div>
              ) : (
                <div className="space-y-6">
                  {groupedSlots.map((group) => {
                    const GroupIcon = group.icon;
                    return (
                      <div key={group.key} className="space-y-2.5">
                        <div className="flex items-center gap-2 text-[var(--gold)]" aria-hidden="true">
                          <GroupIcon className="h-4 w-4" />
                          <div className="gold-hairline flex-1 opacity-40" />
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                          {group.slots.map((slot) => {
                            const isSelected = selectedSlot?.startTime === slot.startTime;
                            return (
                              <button
                                key={slot.startTime}
                                type="button"
                                onClick={() => setSelectedSlot(slot)}
                                aria-pressed={isSelected}
                                className={cn(
                                  "min-h-[56px] p-3.5 rounded-xl border text-left transition-all duration-200 cursor-pointer",
                                  isSelected
                                    ? "gold-gradient-bg text-[#120D09] border-[var(--gold-soft)] font-bold shadow-[0_8px_22px_-6px_rgba(212,162,76,0.5)]"
                                    : "bg-[var(--teak)]/85 text-[var(--ivory)] border-[var(--border)] hover:border-[var(--gold)]"
                                )}
                              >
                                <div className="text-xs font-semibold tabular-nums">
                                  {isSi ? slot.displayTimeSi : slot.displayTimeEn}
                                </div>
                                <div
                                  className={cn(
                                    "text-[11px] mt-1 truncate",
                                    isSelected ? "text-[#1A130E] font-medium" : "text-[var(--sand)]"
                                  )}
                                >
                                  {slot.staffName}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex justify-between items-center pt-5 border-t border-[var(--border)]">
              <Button variant="ghost" onClick={() => setStep("barber")}>
                <ChevronLeft className="w-4 h-4 mr-1" />
                {isSi ? "ශිල්පී වෙත ආපසු" : "Back to Barber"}
              </Button>
              <GoldShineButton
                disabled={!selectedSlot}
                onClick={() => setStep("details")}
              >
                <span>{isSi ? "තොරතුරු ඇතුළත් කරන්න" : "Continue to Details"}</span>
                <ChevronRight className="w-4 h-4" />
              </GoldShineButton>
            </div>
          </motion.div>
        )}

        {/* ================================================================= */}
        {/* STEP 4: GUEST CONTACT DETAILS & TICKET SUMMARY                    */}
        {/* ================================================================= */}
        {step === "details" && (
          <motion.div
            key="step-details"
            initial={reduced ? false : { opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduced ? undefined : { opacity: 0, x: -18 }}
            transition={{ duration: 0.35, ease: RUKA_MOTION.ease }}
          >
            <div className="mb-6 flex items-center justify-between gap-4">
              <div>
                <h1 className="font-heading text-2xl sm:text-3xl font-semibold text-[var(--ivory)]">
                  {isSi ? "තොරතුරු සහ සමාලෝචනය" : "Guest Details & Review"}
                </h1>
                <p className="text-sm text-[var(--sand)] mt-1">
                  {isSi
                    ? "ගිණුමක් සෑදීම අවශ්‍ය නොවේ. ඔබගේ නම සහ දුරකථන අංකය පමණක් ප්‍රමාණවත් වේ."
                    : "No account required. We only need your name and mobile number to confirm your chair."}
                </p>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setStep("datetime")}>
                <ChevronLeft className="w-4 h-4 mr-1" />
                {isSi ? "ආපසු" : "Back"}
              </Button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-8 items-start">
              {/* Guest Form */}
              <div className="lg:col-span-7 glass-luxe rounded-2xl p-6 sm:p-8 space-y-5">
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-[var(--sand)] mb-1.5">
                    {isSi ? "සම්පූර්ණ නම" : "Full Name"} *
                  </label>
                  <Input
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={isSi ? "කසුන් පෙරේරා" : "e.g. Kasun Perera"}
                    className="bg-[var(--ebony)]/80 min-h-[44px]"
                    required
                  />
                </div>

                <div>
                  <PhoneInput
                    label={isSi ? "ජංගම දුරකථන අංකය" : "Sri Lankan Mobile Number *"}
                    value={phone}
                    onChange={(val) => setPhone(val)}
                    placeholder="77 123 4567"
                  />
                  <span className="text-[11px] text-[var(--sand)] block mt-1.5">
                    {isSi
                      ? "හමුවීම තහවුරු කිරීමට සහ පරීක්ෂා කිරීමට මෙම අංකය භාවිතා වේ."
                      : "Used for appointment confirmation and self-service lookup."}
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-[var(--sand)] mb-1.5">
                    {isSi ? "විද්‍යුත් තැපෑල (විකල්ප)" : "Email Address (Optional)"}
                  </label>
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.lk"
                    className="bg-[var(--ebony)]/80 min-h-[44px]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-[var(--sand)] mb-1.5">
                    {isSi ? "විශේෂ සටහන් (විකල්ප)" : "Styling Preferences / Notes (Optional)"}
                  </label>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder={
                      isSi
                        ? "කොණ්ඩ මෝස්තරය හෝ විශේෂ ඉල්ලීම් මෙහි සඳහන් කරන්න..."
                        : "e.g. Low taper fade, scissor textured top, quiet appointment..."
                    }
                    rows={3}
                    className="w-full bg-[var(--ebony)]/80 border border-[var(--border)] rounded-md p-3 text-sm text-[var(--ivory)] placeholder:text-[#7d7568] focus:border-[var(--gold)] focus:outline-none"
                  />
                </div>
              </div>

              {/* Ticket-Style Sticky Summary Card */}
              <div className="lg:col-span-5 lg:sticky lg:top-24">
                <div className="glass-luxe rounded-2xl p-6 space-y-5 overflow-hidden">
                  <h3 className="font-heading text-lg font-semibold text-[var(--ivory)]">
                    {isSi ? "වෙන්කිරීමේ සාරාංශය" : "Appointment Summary"}
                  </h3>

                  <div className="space-y-2.5 text-xs">
                    <div className="flex justify-between gap-3">
                      <span className="text-[var(--sand)]">{isSi ? "දිනය:" : "Date:"}</span>
                      <span className="font-medium text-[var(--ivory)]">
                        {new Date(selectedSlot?.startTime || "").toLocaleDateString(
                          isSi ? "si-LK" : "en-US",
                          {
                            timeZone: "Asia/Colombo",
                            weekday: "short",
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          }
                        )}
                      </span>
                    </div>

                    <div className="flex justify-between gap-3">
                      <span className="text-[var(--sand)]">{isSi ? "වේලාව:" : "Time:"}</span>
                      <span className="font-medium text-[var(--ivory)]">
                        {isSi ? selectedSlot?.displayTimeSi : selectedSlot?.displayTimeEn} (Colombo)
                      </span>
                    </div>

                    <div className="flex justify-between gap-3">
                      <span className="text-[var(--sand)]">{isSi ? "බාබර් ශිල්පී:" : "Craftsman:"}</span>
                      <span className="font-medium text-[var(--ivory)]">
                        {selectedSlot?.staffName}
                      </span>
                    </div>

                    <div className="flex justify-between gap-3">
                      <span className="text-[var(--sand)]">{isSi ? "ගතවන කාලය:" : "Duration:"}</span>
                      <span className="font-medium text-[var(--ivory)]">
                        {formatDuration(totalDuration, locale)}
                      </span>
                    </div>
                  </div>

                  <div className="ticket-perforated pt-4 space-y-2">
                    <span className="text-xs text-[var(--sand)] block font-medium">
                      {isSi ? "සේවාවන්:" : "Services:"}
                    </span>
                    {selectedServices.map((s) => (
                      <div key={s.id} className="flex justify-between gap-2 text-xs">
                        <span className="text-[var(--ivory)]">
                          {isSi ? s.name_si : s.name_en}
                        </span>
                        <span className="font-medium text-[var(--gold-soft)] shrink-0">
                          {s.is_quote_required ? (
                            <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                              {isSi ? "විමසීම මත" : "Quote"}
                            </Badge>
                          ) : (
                            formatLKR(s.price_lkr, locale)
                          )}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-4 border-t border-[var(--border)] flex justify-between items-baseline">
                    <span className="font-semibold text-sm text-[var(--ivory)]">
                      {isSi ? "ගෙවිය යුතු මුදල" : "Total Estimated"}
                    </span>
                    <span className="font-heading font-bold text-2xl gold-gradient-text">
                      {hasQuoteRequired && (
                        <span className="text-xs font-sans font-normal text-[var(--sand)] mr-1">
                          {isSi ? "ආරම්භය" : "From"}
                        </span>
                      )}
                      {formatLKR(totalPrice, locale)}
                    </span>
                  </div>

                  <div className="p-3.5 bg-[var(--ebony)]/65 rounded-xl border border-[var(--border)] text-[11px] text-[var(--sand)] flex items-start gap-2.5">
                    <ShieldCheck className="w-4 h-4 text-[var(--gold)] shrink-0 mt-0.5" />
                    <span>
                      {isSi
                        ? "ගෙවීම් සැලෝන් එකේදී මුදලින් හෝ කාඩ්පතින් සිදු කළ හැක. නොමිලේ අවලංගු කිරීම පැය 2කට පෙර කළ හැක."
                        : "Pay in person via Cash, Card, or LANKAQR upon service completion. Free cancellation up to 2 hours before."}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col-reverse sm:flex-row justify-between items-center gap-4 pt-5 border-t border-[var(--border)]">
              <Button variant="ghost" onClick={() => setStep("datetime")} className="w-full sm:w-auto">
                <ChevronLeft className="w-4 h-4 mr-1" />
                {isSi ? "දිනය වෙත ආපසු" : "Back to Date & Time"}
              </Button>
              <GoldShineButton
                size="lg"
                disabled={submitting || !fullName.trim() || phone.length < 9}
                onClick={handleConfirmBooking}
                className="w-full sm:w-auto px-8"
              >
                {submitting ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>{isSi ? "තහවුරු කරමින්..." : "Reserving..."}</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{isSi ? "හමුවීම තහවුරු කරන්න" : "Confirm Appointment"}</span>
                  </>
                )}
              </GoldShineButton>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
