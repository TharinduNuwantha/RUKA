"use client";

import * as React from "react";
import Link from "next/link";
import {
  Clock,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  AlertCircle,
  Scissors,
  User,
  ShieldCheck,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PhoneInput } from "@/components/ui/phone-input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatLKR, formatDuration, formatTime } from "@/lib/formatters";
import type { SupportedLocale } from "@/lib/constants";
import type { Service, ServiceCategory } from "@/types/database";
import type { PublicBarber } from "@/server/staff/service";
import type { AvailableSlot, AvailabilityResult } from "@/server/booking/availability";
import type { BookingWithDetails } from "@/server/booking/service";

interface GuestBookingFlowProps {
  locale: SupportedLocale;
  categories: ServiceCategory[];
  services: Service[];
  barbers: PublicBarber[];
  initialBarberId?: string;
  initialServiceId?: string;
}

type BookingStep = "services" | "barber" | "datetime" | "details" | "confirmation";

export function GuestBookingFlow({
  locale,
  categories,
  services,
  barbers,
  initialBarberId,
  initialServiceId,
}: GuestBookingFlowProps) {
  const isSi = locale === "si";

  // Step state
  const [step, setStep] = React.useState<BookingStep>("services");

  // Selection state
  const [selectedServiceIds, setSelectedServiceIds] = React.useState<string[]>(
    initialServiceId ? [initialServiceId] : []
  );
  const [selectedBarberId, setSelectedBarberId] = React.useState<string | null>(
    initialBarberId || null
  ); // null = "Any Master Barber"
  const [selectedDate, setSelectedDate] = React.useState<string>(() => {
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
    return tomorrow.toISOString().slice(0, 10);
  });
  const [selectedSlot, setSelectedSlot] = React.useState<AvailableSlot | null>(null);

  // Guest customer details
  const [fullName, setFullName] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [notes, setNotes] = React.useState("");

  // Slots availability state
  const [loadingSlots, setLoadingSlots] = React.useState(false);
  const [availability, setAvailability] = React.useState<AvailabilityResult | null>(null);
  const [slotsError, setSlotsError] = React.useState<string | null>(null);

  // Submission state
  const [submitting, setSubmitting] = React.useState(false);
  const [submitError, setSubmitError] = React.useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = React.useState<BookingWithDetails | null>(null);

  // All services reference
  const allServices = services;

  // Selected services list
  const selectedServices = React.useMemo(() => {
    return allServices.filter((s) => selectedServiceIds.includes(s.id));
  }, [allServices, selectedServiceIds]);

  const totalDuration = React.useMemo(() => {
    return selectedServices.reduce((sum, s) => sum + s.duration_minutes, 0);
  }, [selectedServices]);

  const totalPrice = React.useMemo(() => {
    return selectedServices.reduce((sum, s) => sum + s.price_lkr, 0);
  }, [selectedServices]);

  const hasQuoteRequired = React.useMemo(() => {
    return selectedServices.some((s) => s.is_quote_required);
  }, [selectedServices]);

  // Toggle service selection
  const toggleService = (id: string) => {
    setSelectedServiceIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
    // Reset chosen slot when services change
    setSelectedSlot(null);
  };

  // Fetch slots whenever date, services, or barber changes in Step 3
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

  // Candidate dates for next 7 days
  const upcomingDates = React.useMemo(() => {
    const dates: Array<{ dateStr: string; labelEn: string; labelSi: string }> = [];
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
      dates.push({ dateStr, labelEn, labelSi });
    }
    return dates;
  }, []);

  // Qualified barbers for currently selected services
  const eligibleBarbers = React.useMemo(() => {
    if (selectedServiceIds.length === 0) return barbers;
    return barbers.filter((b) =>
      selectedServiceIds.every((sId) => b.serviceIds.includes(sId))
    );
  }, [barbers, selectedServiceIds]);

  // Handle final booking submission
  const handleConfirmBooking = async () => {
    if (!selectedSlot) return;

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
          // Return to slot selection step with refreshed slots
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

  // SUCCESS CONFIRMATION SCREEN
  if (step === "confirmation" && confirmedBooking) {
    return (
      <div className="max-w-2xl mx-auto py-12 px-4 text-center">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-[var(--surface-hover)] border-2 border-[var(--accent)] text-[var(--accent)] mb-6 shadow-xl">
          <CheckCircle2 className="w-10 h-10" />
        </div>

        <Badge variant="default" className="mb-3 px-3 py-1 text-xs uppercase tracking-widest">
          {isSi ? "වෙන්කිරීම තහවුරු විය" : "Appointment Confirmed"}
        </Badge>

        <h1 className="font-heading text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)] mb-2">
          {isSi ? "ඔබගේ හමුවීම සාර්ථකව වෙන් කෙරිණි" : "Your Appointment is Reserved"}
        </h1>

        <p className="text-[var(--text-muted)] text-sm mb-6">
          {isSi
            ? "වෙන්කිරීමේ අංකය පහත සඳහන් වේ. කරුණාකර එය සුරක්ෂිතව තබා ගන්න."
            : "Keep your booking reference handy for changes or verification upon arrival."}
        </p>

        {/* Reference Hero Box */}
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-md p-6 mb-8 text-left space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[var(--border)]">
            <div>
              <span className="text-xs uppercase tracking-wider text-[var(--text-muted)]">
                {isSi ? "වෙන්කිරීමේ අංකය" : "Booking Reference"}
              </span>
              <div className="text-2xl font-mono font-bold text-[var(--accent)] mt-0.5">
                {confirmedBooking.booking_reference}
              </div>
            </div>
            <div className="mt-2 sm:mt-0">
              <Badge variant="outline" className="text-xs">
                {isSi ? "තහවුරු කරන ලදී" : "Status: Confirmed"}
              </Badge>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-xs text-[var(--text-muted)] block">
                {isSi ? "දිනය සහ වේලාව" : "Date & Time (Asia/Colombo)"}
              </span>
              <span className="font-medium text-[var(--text-primary)]">
                {new Date(confirmedBooking.start_time).toLocaleDateString(isSi ? "si-LK" : "en-US", {
                  timeZone: "Asia/Colombo",
                  weekday: "short",
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })}{" "}
                • {formatTime(confirmedBooking.start_time, locale)}
              </span>
            </div>

            <div>
              <span className="text-xs text-[var(--text-muted)] block">
                {isSi ? "බාබර් ශිල්පී" : "Master Barber"}
              </span>
              <span className="font-medium text-[var(--text-primary)]">
                {confirmedBooking.staff.nickname || confirmedBooking.staff.full_name}
              </span>
            </div>

            <div>
              <span className="text-xs text-[var(--text-muted)] block">
                {isSi ? "පාරිභෝගික නම" : "Guest Name"}
              </span>
              <span className="font-medium text-[var(--text-primary)]">
                {confirmedBooking.customer.full_name} ({confirmedBooking.customer.phone})
              </span>
            </div>

            <div>
              <span className="text-xs text-[var(--text-muted)] block">
                {isSi ? "මුළු මුදල" : "Total Price"}
              </span>
              <span className="font-medium text-[var(--accent)]">
                {formatLKR(confirmedBooking.total_price_lkr, locale)}
              </span>
            </div>
          </div>

          <div className="pt-2">
            <span className="text-xs text-[var(--text-muted)] block mb-1">
              {isSi ? "තෝරාගත් සේවාවන්" : "Reserved Services"}
            </span>
            <div className="space-y-1">
              {confirmedBooking.items.map((item) => (
                <div key={item.id} className="flex justify-between text-xs text-[var(--text-muted)]">
                  <span>{isSi ? item.service_name_si : item.service_name_en}</span>
                  <span>{formatDuration(item.service_duration_minutes, locale)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Cancellation Notice */}
        <div className="bg-[var(--surface-hover)] border border-[var(--border)] rounded-md p-4 text-xs text-[var(--text-muted)] text-left mb-8 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-[var(--accent)] shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-[var(--text-primary)] block mb-0.5">
              {isSi ? "අවලංගු කිරීමේ ප්‍රතිපත්තිය" : "Cancellation Courtesy"}
            </span>
            {isSi
              ? "නොමිලේ අවලංගු කිරීම හමුවීමට පැය 2කට පෙර කළ හැක. ඔබගේ වෙන්කිරීම පරීක්ෂා කිරීමට හෝ අවලංගු කිරීමට වෙන්කිරීම් සොයන්න පිටුව භාවිතා කරන්න."
              : "Complimentary cancellation is available up to 2 hours prior to your slot. Use our Booking Lookup page to check or cancel your appointment at any time."}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link href={`/${locale}/book/lookup`}>
            <Button variant="outline" className="w-full sm:w-auto">
              {isSi ? "වෙන්කිරීම පරීක්ෂා කරන්න" : "Lookup or Manage Booking"}
            </Button>
          </Link>
          <Link href={`/${locale}`}>
            <Button variant="primary" className="w-full sm:w-auto">
              {isSi ? "මුල් පිටුවට" : "Return to Home"}
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  // STEP WIZARD
  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      {/* Wizard Step Progress Tracker */}
      <div className="flex items-center justify-between mb-8 pb-4 border-b border-[var(--border)] text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
        <div
          className={`flex items-center gap-2 cursor-pointer ${
            step === "services" ? "text-[var(--accent)] font-bold" : ""
          }`}
          onClick={() => setStep("services")}
        >
          <span className="w-6 h-6 rounded-full border border-current flex items-center justify-center text-xs">
            1
          </span>
          <span className="hidden sm:inline">{isSi ? "සේවාවන්" : "Services"}</span>
        </div>

        <ChevronRight className="w-4 h-4 text-[var(--border)]" />

        <div
          className={`flex items-center gap-2 cursor-pointer ${
            step === "barber" ? "text-[var(--accent)] font-bold" : ""
          }`}
          onClick={() => selectedServiceIds.length > 0 && setStep("barber")}
        >
          <span className="w-6 h-6 rounded-full border border-current flex items-center justify-center text-xs">
            2
          </span>
          <span className="hidden sm:inline">{isSi ? "බාබර් ශිල්පී" : "Barber"}</span>
        </div>

        <ChevronRight className="w-4 h-4 text-[var(--border)]" />

        <div
          className={`flex items-center gap-2 cursor-pointer ${
            step === "datetime" ? "text-[var(--accent)] font-bold" : ""
          }`}
          onClick={() => selectedServiceIds.length > 0 && setStep("datetime")}
        >
          <span className="w-6 h-6 rounded-full border border-current flex items-center justify-center text-xs">
            3
          </span>
          <span className="hidden sm:inline">{isSi ? "දිනය සහ වේලාව" : "Date & Time"}</span>
        </div>

        <ChevronRight className="w-4 h-4 text-[var(--border)]" />

        <div
          className={`flex items-center gap-2 cursor-pointer ${
            step === "details" ? "text-[var(--accent)] font-bold" : ""
          }`}
          onClick={() => selectedSlot && setStep("details")}
        >
          <span className="w-6 h-6 rounded-full border border-current flex items-center justify-center text-xs">
            4
          </span>
          <span className="hidden sm:inline">{isSi ? "තොරතුරු" : "Details"}</span>
        </div>
      </div>

      {submitError && (
        <div className="mb-6 p-4 rounded-md bg-red-950/40 border border-red-800/80 text-red-200 text-sm flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
          <div className="flex-1">{submitError}</div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* STEP 1: SERVICE MULTI-SELECT                                              */}
      {/* ========================================================================= */}
      {step === "services" && (
        <div>
          <div className="mb-6">
            <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
              {isSi ? "සේවාවන් තෝරන්න" : "Select Your Services"}
            </h1>
            <p className="text-sm text-[var(--text-muted)] mt-1">
              {isSi
                ? "ඔබට අවශ්‍ය සේවාවන් එකක් හෝ කිහිපයක් තෝරා ගත හැක."
                : "Choose one or more precision treatments for your appointment."}
            </p>
          </div>

          <div className="space-y-8">
            {categories.map((category) => {
              const catServices = services.filter(
                (s: Service) => s.category_id === category.id && s.is_active
              );
              if (catServices.length === 0) return null;
              return (
                <div key={category.id} className="space-y-3">
                  <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--accent)] flex items-center gap-2">
                    <Scissors className="w-4 h-4" />
                    {isSi ? category.name_si : category.name_en}
                  </h2>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {catServices.map((service: Service) => {
                      const isSelected = selectedServiceIds.includes(service.id);
                      return (
                        <div
                          key={service.id}
                          onClick={() => toggleService(service.id)}
                          className={`p-4 rounded-md border cursor-pointer transition-all duration-200 flex flex-col justify-between ${
                            isSelected
                              ? "bg-[var(--surface-hover)] border-[var(--accent)] shadow-md"
                              : "bg-[var(--surface)] border-[var(--border)] hover:border-[#68442E]"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex-1">
                              <div className="font-medium text-sm text-[var(--text-primary)]">
                                {isSi ? service.name_si : service.name_en}
                              </div>
                              <p className="text-xs text-[var(--text-muted)] mt-1 line-clamp-2">
                                {isSi ? service.description_si : service.description_en}
                              </p>
                            </div>
                            <div
                              className={`w-5 h-5 rounded flex items-center justify-center border shrink-0 mt-0.5 ${
                                isSelected
                                  ? "bg-[var(--accent)] border-[var(--accent)] text-black"
                                  : "border-[var(--border)]"
                              }`}
                            >
                              {isSelected && <CheckCircle2 className="w-4 h-4" />}
                            </div>
                          </div>

                          <div className="flex items-center justify-between mt-3 pt-3 border-t border-[var(--border)] text-xs">
                            <span className="text-[var(--text-muted)] flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5" />
                              {formatDuration(service.duration_minutes, locale)}
                            </span>
                            <div className="font-bold text-[var(--accent)]">
                              {service.is_quote_required ? (
                                <Badge variant="outline" className="text-[10px] px-1.5 py-0.5">
                                  {isSi ? "විමසීම මත" : "Quote Required"}
                                </Badge>
                              ) : (
                                formatLKR(service.price_lkr, locale)
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Sticky Action Footer */}
          <div className="sticky bottom-4 mt-8 p-4 rounded-lg bg-[var(--surface)] border border-[var(--border)] shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-4 backdrop-blur-md">
            <div>
              <span className="text-xs text-[var(--text-muted)] block">
                {isSi ? "තෝරාගත් සේවා" : "Selected"} ({selectedServices.length})
              </span>
              <div className="font-heading font-bold text-lg text-[var(--text-primary)]">
                {hasQuoteRequired && (
                  <span className="text-xs font-normal text-[var(--text-muted)] mr-1">
                    {isSi ? "ආරම්භය" : "From"}
                  </span>
                )}
                {formatLKR(totalPrice, locale)} • {formatDuration(totalDuration, locale)}
              </div>
            </div>

            <Button
              variant="primary"
              disabled={selectedServiceIds.length === 0}
              onClick={() => setStep("barber")}
              className="w-full sm:w-auto"
            >
              {isSi ? "බාබර් ශිල්පියා තෝරන්න" : "Continue to Barber"}
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* STEP 2: BARBER SELECTION                                                  */}
      {/* ========================================================================= */}
      {step === "barber" && (
        <div>
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
                {isSi ? "බාබර් ශිල්පියා තෝරන්න" : "Choose Your Barber"}
              </h1>
              <p className="text-sm text-[var(--text-muted)] mt-1">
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

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mb-8">
            {/* Any Available Barber Option */}
            <Card
              onClick={() => setSelectedBarberId(null)}
              className={`p-5 cursor-pointer text-center transition-all duration-200 border ${
                selectedBarberId === null
                  ? "bg-[var(--surface-hover)] border-[var(--accent)] shadow-md"
                  : "bg-[var(--surface)] border-[var(--border)] hover:border-[#68442E]"
              }`}
            >
              <div className="w-16 h-16 rounded-full mx-auto mb-3 bg-[#343D32] flex items-center justify-center text-[var(--text-primary)]">
                <Scissors className="w-7 h-7 text-[var(--accent)]" />
              </div>
              <h3 className="font-bold text-sm text-[var(--text-primary)]">
                {isSi ? "පළමුව ලබාගත හැකි ශිල්පී" : "Any Master Barber"}
              </h3>
              <p className="text-xs text-[var(--text-muted)] mt-1">
                {isSi ? "ලබාගත හැකි ඉක්මන්ම වේලාව" : "Earliest slot with a qualified craftsman"}
              </p>
              {selectedBarberId === null && (
                <Badge variant="default" className="mt-3 text-[10px]">
                  {isSi ? "තෝරාගෙන ඇත" : "Selected"}
                </Badge>
              )}
            </Card>

            {/* Resident Craftsmen */}
            {eligibleBarbers.map((barber) => {
              const isEligible = selectedServiceIds.every((sId) =>
                barber.serviceIds.includes(sId)
              );
              const isSelected = selectedBarberId === barber.id;

              return (
                <Card
                  key={barber.id}
                  onClick={() => isEligible && setSelectedBarberId(barber.id)}
                  className={`p-5 text-center transition-all duration-200 border ${
                    !isEligible
                      ? "opacity-50 cursor-not-allowed bg-[var(--surface)] border-[var(--border)]"
                      : isSelected
                      ? "cursor-pointer bg-[var(--surface-hover)] border-[var(--accent)] shadow-md"
                      : "cursor-pointer bg-[var(--surface)] border-[var(--border)] hover:border-[#68442E]"
                  }`}
                >
                  <div className="w-16 h-16 rounded-full mx-auto mb-3 bg-[#2C2722] border border-[var(--border)] flex items-center justify-center overflow-hidden">
                    <User className="w-8 h-8 text-[var(--accent)]" />
                  </div>
                  <h3 className="font-bold text-sm text-[var(--text-primary)]">
                    {barber.nickname || barber.fullName}
                  </h3>
                  <p className="text-xs text-[var(--text-muted)] mt-1 line-clamp-2">
                    {isSi ? barber.bioSi : barber.bioEn}
                  </p>

                  {!isEligible ? (
                    <Badge variant="outline" className="mt-3 text-[10px] text-amber-500 border-amber-800">
                      {isSi ? "සේවාවන් අදාළ නොවේ" : "Unskilled for service"}
                    </Badge>
                  ) : isSelected ? (
                    <Badge variant="default" className="mt-3 text-[10px]">
                      {isSi ? "තෝරාගෙන ඇත" : "Selected"}
                    </Badge>
                  ) : null}
                </Card>
              );
            })}
          </div>

          <div className="flex justify-between items-center pt-4 border-t border-[var(--border)]">
            <Button variant="ghost" onClick={() => setStep("services")}>
              <ChevronLeft className="w-4 h-4 mr-1" />
              {isSi ? "සේවා වෙත ආපසු" : "Back to Services"}
            </Button>
            <Button variant="primary" onClick={() => setStep("datetime")}>
              {isSi ? "වේලාව තෝරන්න" : "Select Date & Time"}
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* STEP 3: DATE & TIME SELECTION                                             */}
      {/* ========================================================================= */}
      {step === "datetime" && (
        <div>
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
                {isSi ? "දිනය සහ වේලාව තෝරන්න" : "Select Date & Time"}
              </h1>
              <p className="text-sm text-[var(--text-muted)] mt-1">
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

          {/* Quick Date Selector */}
          <div className="mb-6">
            <span className="text-xs uppercase font-medium tracking-wider text-[var(--text-muted)] block mb-2">
              {isSi ? "දිනය" : "Date"}
            </span>
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin">
              {upcomingDates.map((item) => {
                const isSelected = selectedDate === item.dateStr;
                return (
                  <button
                    key={item.dateStr}
                    onClick={() => {
                      setSelectedDate(item.dateStr);
                      setSelectedSlot(null);
                    }}
                    className={`px-4 py-2.5 rounded-md border text-xs font-semibold whitespace-nowrap transition-all duration-200 ${
                      isSelected
                        ? "bg-[var(--accent)] text-black border-[var(--accent)] shadow-md"
                        : "bg-[var(--surface)] text-[var(--text-primary)] border-[var(--border)] hover:border-[#68442E]"
                    }`}
                  >
                    {isSi ? item.labelSi : item.labelEn}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Slots View */}
          <div className="mb-8">
            <span className="text-xs uppercase font-medium tracking-wider text-[var(--text-muted)] block mb-3">
              {isSi ? "ලබාගත හැකි වේලාවන්" : "Available Slots"}
            </span>

            {loadingSlots ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-14 rounded-md bg-[var(--surface)] border border-[var(--border)] animate-pulse"
                  />
                ))}
              </div>
            ) : slotsError ? (
              <div className="p-4 rounded-md bg-red-950/40 border border-red-800 text-red-200 text-xs">
                {slotsError}
              </div>
            ) : availability?.isClosed ? (
              <div className="p-6 rounded-md bg-[var(--surface)] border border-[var(--border)] text-center">
                <AlertCircle className="w-8 h-8 text-amber-500 mx-auto mb-2" />
                <h4 className="font-bold text-sm text-[var(--text-primary)]">
                  {isSi ? "සැලෝන් එක වසා ඇත" : "Salon is Closed"}
                </h4>
                <p className="text-xs text-[var(--text-muted)] mt-1">
                  {availability.closureReason || "No slots available on this date."}
                </p>
                {availability.suggestedDates && availability.suggestedDates.length > 0 && (
                  <div className="mt-4">
                    <span className="text-xs text-[var(--text-muted)] block mb-2">
                      {isSi ? "යෝජිත ඉදිරි දින:" : "Suggested dates:"}
                    </span>
                    <div className="flex justify-center gap-2">
                      {availability.suggestedDates.map((d) => (
                        <button
                          key={d}
                          onClick={() => {
                            setSelectedDate(d);
                            setSelectedSlot(null);
                          }}
                          className="px-3 py-1.5 rounded text-xs bg-[var(--surface-hover)] border border-[var(--border)] hover:border-[var(--accent)] text-[var(--text-primary)]"
                        >
                          {d}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : !availability?.slots || availability.slots.length === 0 ? (
              <div className="p-6 rounded-md bg-[var(--surface)] border border-[var(--border)] text-center">
                <Clock className="w-8 h-8 text-[var(--text-muted)] mx-auto mb-2" />
                <h4 className="font-bold text-sm text-[var(--text-primary)]">
                  {isSi ? "වේලාවන් ඉතිරිව නැත" : "No Available Slots on This Date"}
                </h4>
                <p className="text-xs text-[var(--text-muted)] mt-1">
                  {isSi
                    ? "සියලුම වේලාවන් වෙන් කර ඇත. කරුණාකර වෙනත් දිනයක් තෝරන්න."
                    : "All appointment slots for this date and barber combination are reserved. Please select another date."}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {availability.slots.map((slot) => {
                  const isSelected = selectedSlot?.startTime === slot.startTime;
                  return (
                    <button
                      key={slot.startTime}
                      onClick={() => setSelectedSlot(slot)}
                      className={`p-3 rounded-md border text-left transition-all duration-200 ${
                        isSelected
                          ? "bg-[var(--accent)] text-black border-[var(--accent)] font-bold shadow-md"
                          : "bg-[var(--surface)] text-[var(--text-primary)] border-[var(--border)] hover:border-[#68442E]"
                      }`}
                    >
                      <div className="text-xs">
                        {isSi ? slot.displayTimeSi : slot.displayTimeEn}
                      </div>
                      <div
                        className={`text-[10px] mt-1 ${
                          isSelected ? "text-neutral-900 font-medium" : "text-[var(--text-muted)]"
                        }`}
                      >
                        {slot.staffName}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="flex justify-between items-center pt-4 border-t border-[var(--border)]">
            <Button variant="ghost" onClick={() => setStep("barber")}>
              <ChevronLeft className="w-4 h-4 mr-1" />
              {isSi ? "ශිල්පී වෙත ආපසු" : "Back to Barber"}
            </Button>
            <Button
              variant="primary"
              disabled={!selectedSlot}
              onClick={() => setStep("details")}
            >
              {isSi ? "තොරතුරු ඇතුළත් කරන්න" : "Continue to Details"}
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* STEP 4: GUEST CONTACT DETAILS & REVIEW                                    */}
      {/* ========================================================================= */}
      {step === "details" && (
        <div>
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
                {isSi ? "තොරතුරු සහ සමාලෝචනය" : "Guest Details & Review"}
              </h1>
              <p className="text-sm text-[var(--text-muted)] mt-1">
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

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
            {/* Input Form */}
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-[var(--text-muted)] mb-1">
                  {isSi ? "සම්පූර්ණ නම" : "Full Name"} *
                </label>
                <Input
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={isSi ? "කසුන් පෙරේරා" : "e.g. Kasun Perera"}
                  className="bg-[var(--surface)]"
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
                <span className="text-[10px] text-[var(--text-muted)] block mt-1">
                  {isSi
                    ? "හමුවීම තහවුරු කිරීමට සහ පරීක්ෂා කිරීමට මෙම අංකය භාවිතා වේ."
                    : "Used for appointment confirmation and self-service lookup."}
                </span>
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-[var(--text-muted)] mb-1">
                  {isSi ? "විද්‍යුත් තැපෑල (විකල්ප)" : "Email Address (Optional)"}
                </label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.lk"
                  className="bg-[var(--surface)]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-[var(--text-muted)] mb-1">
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
                  className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-sm p-3 text-sm text-[var(--text-primary)] placeholder:text-[#7d7568] focus:border-[var(--accent)] focus:outline-none"
                />
              </div>
            </div>

            {/* Booking Summary Box */}
            <div>
              <div className="bg-[var(--surface)] border border-[var(--border)] rounded-md p-5 space-y-4">
                <h3 className="font-bold text-sm uppercase tracking-wider text-[var(--text-primary)] pb-3 border-b border-[var(--border)]">
                  {isSi ? "වෙන්කිරීමේ සාරාංශය" : "Appointment Summary"}
                </h3>

                <div className="space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">{isSi ? "දිනය:" : "Date:"}</span>
                    <span className="font-medium text-[var(--text-primary)]">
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

                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">{isSi ? "වේලාව:" : "Time:"}</span>
                    <span className="font-medium text-[var(--text-primary)]">
                      {isSi ? selectedSlot?.displayTimeSi : selectedSlot?.displayTimeEn} (Colombo)
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">{isSi ? "බාබර් ශිල්පී:" : "Craftsman:"}</span>
                    <span className="font-medium text-[var(--text-primary)]">
                      {selectedSlot?.staffName}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">{isSi ? "ගතවන කාලය:" : "Duration:"}</span>
                    <span className="font-medium text-[var(--text-primary)]">
                      {formatDuration(totalDuration, locale)}
                    </span>
                  </div>
                </div>

                <div className="pt-3 border-t border-[var(--border)] space-y-1.5">
                  <span className="text-xs text-[var(--text-muted)] block font-medium">
                    {isSi ? "සේවාවන්:" : "Services:"}
                  </span>
                  {selectedServices.map((s) => (
                    <div key={s.id} className="flex justify-between text-xs">
                      <span className="text-[var(--text-primary)]">
                        {isSi ? s.name_si : s.name_en}
                      </span>
                      <span className="font-medium text-[var(--accent)]">
                        {s.is_quote_required ? (
                          <Badge variant="outline" className="text-[9px] px-1 py-0">
                            {isSi ? "විමසීම මත" : "Quote"}
                          </Badge>
                        ) : (
                          formatLKR(s.price_lkr, locale)
                        )}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="pt-3 border-t border-[var(--border)] flex justify-between items-baseline">
                  <span className="font-bold text-sm text-[var(--text-primary)]">
                    {isSi ? "ගෙවිය යුතු මුදල" : "Total Estimated"}
                  </span>
                  <span className="font-bold text-lg text-[var(--accent)]">
                    {hasQuoteRequired && (
                      <span className="text-xs font-normal text-[var(--text-muted)] mr-1">
                        {isSi ? "ආරම්භය" : "From"}
                      </span>
                    )}
                    {formatLKR(totalPrice, locale)}
                  </span>
                </div>

                {/* Courtesy Notice */}
                <div className="p-3 bg-[var(--surface-hover)] rounded border border-[var(--border)] text-[11px] text-[var(--text-muted)] flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
                  <span>
                    {isSi
                      ? "ගෙවීම් සැලෝන් එකේදී මුදලින් හෝ කාඩ්පතින් සිදු කළ හැක. නොමිලේ අවලංගු කිරීම පැය 2කට පෙර කළ හැක."
                      : "Pay in person via Cash, Card, or LANKAQR upon service completion. Free cancellation up to 2 hours before."}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-between items-center pt-4 border-t border-[var(--border)]">
            <Button variant="ghost" onClick={() => setStep("datetime")}>
              <ChevronLeft className="w-4 h-4 mr-1" />
              {isSi ? "දිනය වෙත ආපසු" : "Back to Date & Time"}
            </Button>
            <Button
              variant="primary"
              disabled={submitting || !fullName.trim() || phone.length < 9}
              onClick={handleConfirmBooking}
              className="px-8"
            >
              {submitting ? (
                <>
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  {isSi ? "තහවුරු කරමින්..." : "Reserving..."}
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4 mr-1" />
                  {isSi ? "හමුවීම තහවුරු කරන්න" : "Confirm Appointment"}
                </>
              )}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
