"use client";

import * as React from "react";
import type { SupportedLocale } from "@/lib/constants";
import type { BookingWithDetails } from "@/server/booking/service";
import type { Staff } from "@/server/staff/service";
import type { Service } from "@/server/catalog/service";
import type { BookingStatus, BookingChannel } from "@/types/database";
import { parseBookingNotes } from "@/lib/notes";
import { formatLKR, formatDate, formatTime, formatDuration, formatPhone } from "@/lib/formatters";
import { getColomboTodayDateString } from "@/lib/datetime";
import { Button, Input, PhoneInput, Badge, Dialog } from "@/components/ui";

interface Props {
  initialBookings: BookingWithDetails[];
  barbers: Staff[];
  services: Service[];
  locale: SupportedLocale;
  userRole?: string;
}

export function AdminBookingCalendar({
  initialBookings,
  barbers,
  services,
  locale,
  userRole = "staff",
}: Props) {
  const isSi = locale === "si";

  // Selected date in Asia/Colombo (YYYY-MM-DD)
  const [selectedDate, setSelectedDate] = React.useState<string>(getColomboTodayDateString());
  const [viewMode, setViewMode] = React.useState<"day" | "list">("day");
  const [barberFilter, setBarberFilter] = React.useState<string>("all");
  const [statusFilter, setStatusFilter] = React.useState<string>("all");
  const [searchQuery, setSearchQuery] = React.useState<string>("");

  // Data state
  const [bookings, setBookings] = React.useState<BookingWithDetails[]>(initialBookings);
  const [isLoading, setIsLoading] = React.useState(false);
  const [actionError, setActionError] = React.useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = React.useState<string | null>(null);

  // Phone privacy state: track which booking references have phone unmasked
  const [unmaskedPhones, setUnmaskedPhones] = React.useState<Record<string, boolean>>({});

  // 1. Walk-In / New Booking Modal
  const [isWalkInOpen, setIsWalkInOpen] = React.useState(false);
  const [walkInForm, setWalkInForm] = React.useState({
    staffId: barbers[0]?.id || "",
    serviceIds: [] as string[],
    startTime: "10:00",
    channel: "walkin" as BookingChannel,
    customerName: "",
    customerPhone: "",
    customerNotes: "",
    internalNotes: "",
  });

  // 2. Status Transition Modal (for Cancel / No-Show reasons)
  const [transitionModal, setTransitionModal] = React.useState<{
    isOpen: boolean;
    booking: BookingWithDetails | null;
    targetStatus: BookingStatus | null;
    reason: string;
  }>({
    isOpen: false,
    booking: null,
    targetStatus: null,
    reason: "",
  });

  // 3. Reassign Barber Modal
  const [reassignModal, setReassignModal] = React.useState<{
    isOpen: boolean;
    booking: BookingWithDetails | null;
    newStaffId: string;
    reason: string;
  }>({
    isOpen: false,
    booking: null,
    newStaffId: "",
    reason: "",
  });

  // 4. Details / Event Audit Modal
  const [auditModalBooking, setAuditModalBooking] = React.useState<BookingWithDetails | null>(null);

  // Fetch bookings when filters change
  const refreshBookings = React.useCallback(async (targetDate = selectedDate) => {
    setIsLoading(true);
    setActionError(null);
    try {
      const params = new URLSearchParams({
        date: targetDate,
      });
      if (barberFilter !== "all") params.set("staffId", barberFilter);
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (searchQuery.trim()) params.set("search", searchQuery.trim());

      const res = await fetch(`/api/admin/bookings?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to load bookings");
      }
      setBookings(data.bookings || []);
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : "Error loading calendar bookings");
    } finally {
      setIsLoading(false);
    }
  }, [selectedDate, barberFilter, statusFilter, searchQuery]);

  // Date Navigation handlers
  const handleDateChange = (newDate: string) => {
    setSelectedDate(newDate);
    refreshBookings(newDate);
  };

  const handlePreviousDay = () => {
    const cur = new Date(`${selectedDate}T12:00:00+05:30`);
    cur.setDate(cur.getDate() - 1);
    const prev = cur.toISOString().split("T")[0]!;
    handleDateChange(prev);
  };

  const handleNextDay = () => {
    const cur = new Date(`${selectedDate}T12:00:00+05:30`);
    cur.setDate(cur.getDate() + 1);
    const next = cur.toISOString().split("T")[0]!;
    handleDateChange(next);
  };

  const handleToday = () => {
    const today = getColomboTodayDateString();
    handleDateChange(today);
  };

  // Status transition execution
  const executeTransition = async (
    bookingId: string,
    toStatus: BookingStatus,
    reason?: string
  ) => {
    setActionError(null);
    setActionSuccess(null);
    try {
      const res = await fetch("/api/admin/bookings/transition", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookingId, toStatus, reason }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to update status");
      }
      setActionSuccess(
        isSi
          ? `තත්ත්වය '${toStatus}' ලෙස යාවත්කාලීන කෙරිණි.`
          : `Booking successfully marked as ${toStatus}.`
      );
      setTransitionModal({ isOpen: false, booking: null, targetStatus: null, reason: "" });
      refreshBookings();
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : "Status update failed");
    }
  };

  // Reassignment execution
  const executeReassign = async () => {
    if (!reassignModal.booking || !reassignModal.newStaffId) return;
    setActionError(null);
    setActionSuccess(null);
    try {
      const res = await fetch("/api/admin/bookings/reassign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingId: reassignModal.booking.id,
          newStaffId: reassignModal.newStaffId,
          reason: reassignModal.reason || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to reassign barber");
      }
      setActionSuccess(
        isSi ? "බාබර්වරයා සාර්ථකව මාරු කරන ලදී." : "Barber successfully reassigned."
      );
      setReassignModal({ isOpen: false, booking: null, newStaffId: "", reason: "" });
      refreshBookings();
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : "Reassignment failed");
    }
  };

  // Walk-In creation execution
  const executeCreateWalkIn = async () => {
    if (!walkInForm.customerName.trim()) {
      setActionError(isSi ? "පාරිභෝගික නම ඇතුළත් කරන්න." : "Customer name is required.");
      return;
    }
    if (!walkInForm.customerPhone.trim()) {
      setActionError(isSi ? "දුරකථන අංකය ඇතුළත් කරන්න." : "Customer phone is required.");
      return;
    }
    if (walkInForm.serviceIds.length === 0) {
      setActionError(isSi ? "අවම වශයෙන් එක් සේවාවක් තෝරන්න." : "Please select at least one service.");
      return;
    }

    setActionError(null);
    setActionSuccess(null);
    try {
      const startDateTimeIso = new Date(`${selectedDate}T${walkInForm.startTime}:00+05:30`).toISOString();

      const res = await fetch("/api/admin/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          staffId: walkInForm.staffId,
          serviceIds: walkInForm.serviceIds,
          startTime: startDateTimeIso,
          channel: walkInForm.channel,
          guestCustomer: {
            fullName: walkInForm.customerName.trim(),
            phone: walkInForm.customerPhone.trim(),
          },
          customerNotes: walkInForm.customerNotes.trim() || undefined,
          internalNotes: walkInForm.internalNotes.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to create booking");
      }

      setActionSuccess(
        isSi
          ? `නව වෙන්කිරීම සාර්ථකයි! අංකය: ${data.booking.booking_reference}`
          : `Appointment created! Ref: ${data.booking.booking_reference}`
      );
      setIsWalkInOpen(false);
      setWalkInForm({
        staffId: barbers[0]?.id || "",
        serviceIds: [],
        startTime: "10:00",
        channel: "walkin",
        customerName: "",
        customerPhone: "",
        customerNotes: "",
        internalNotes: "",
      });
      refreshBookings();
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : "Failed to create appointment");
    }
  };

  // Helper for status badge
  const renderStatusBadge = (status: BookingStatus) => {
    switch (status) {
      case "confirmed":
        return <Badge variant="default">{isSi ? "තහවුරු කළ" : "Confirmed"}</Badge>;
      case "in_service":
        return <Badge variant="warning">{isSi ? "සේවාවේ (පුටුවේ)" : "In Chair"}</Badge>;
      case "completed":
        return <Badge variant="success">{isSi ? "අවසන් කළ" : "Completed"}</Badge>;
      case "cancelled":
        return <Badge variant="danger">{isSi ? "අවලංගු කළ" : "Cancelled"}</Badge>;
      case "no_show":
        return <Badge variant="outline">{isSi ? "පැමිණියේ නැත" : "No-Show"}</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  // Toggle phone mask
  const togglePhoneMask = (reference: string) => {
    setUnmaskedPhones((prev) => ({
      ...prev,
      [reference]: !prev[reference],
    }));
  };

  const getMaskedPhone = (phone: string, reference: string) => {
    if (unmaskedPhones[reference]) {
      return formatPhone(phone);
    }
    const formatted = formatPhone(phone);
    if (formatted.length > 7) {
      return formatted.slice(0, 7) + " •••• " + formatted.slice(-3);
    }
    return formatted;
  };

  // Filtered bookings
  const displayedBookings = React.useMemo(() => {
    return bookings.filter((b) => {
      if (barberFilter !== "all" && b.staff_id !== barberFilter) return false;
      if (statusFilter !== "all" && b.status !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesRef = b.booking_reference.toLowerCase().includes(q);
        const matchesName = b.customer.full_name.toLowerCase().includes(q);
        const matchesPhone = b.customer.phone.toLowerCase().includes(q);
        if (!matchesRef && !matchesName && !matchesPhone) return false;
      }
      return true;
    });
  }, [bookings, barberFilter, statusFilter, searchQuery]);

  // Grouped by barber for Day View
  const activeBarbersList = React.useMemo(() => {
    if (barberFilter !== "all") {
      return barbers.filter((b) => b.id === barberFilter);
    }
    return barbers;
  }, [barbers, barberFilter]);

  return (
    <div className="space-y-6">
      {/* Top Banner / Notification */}
      {actionSuccess && (
        <div className="p-3 rounded border border-green-800/50 bg-green-950/40 text-green-300 text-sm flex items-center justify-between">
          <span>✓ {actionSuccess}</span>
          <button
            onClick={() => setActionSuccess(null)}
            className="text-xs text-green-400 hover:underline ml-4"
          >
            {isSi ? "වසන්න" : "Dismiss"}
          </button>
        </div>
      )}
      {actionError && (
        <div className="p-3 rounded border border-red-800/50 bg-red-950/40 text-red-300 text-sm flex items-center justify-between">
          <span>⚠️ {actionError}</span>
          <button
            onClick={() => setActionError(null)}
            className="text-xs text-red-400 hover:underline ml-4"
          >
            {isSi ? "වසන්න" : "Dismiss"}
          </button>
        </div>
      )}

      {/* Control Header & Toolbar */}
      <div className="flex flex-col gap-4 bg-[var(--surface)] p-4 rounded-lg border border-[var(--border)]">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
                {isSi ? "වෙන්කිරීම් සහ කාලසටහන් පාලනය" : "Calendar & Appointments"}
              </span>
              <span className="text-[11px] text-[var(--text-muted)] bg-[var(--surface-raised)] px-2 py-0.5 rounded border border-[var(--border)]">
                Asia/Colombo (+05:30)
              </span>
              <span className="text-[11px] text-[var(--accent)] bg-[var(--surface-raised)] px-2 py-0.5 rounded border border-[var(--border)] capitalize">
                {userRole}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold font-heading text-[var(--text-primary)] mt-1">
              {formatDate(selectedDate, locale)}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="primary"
              size="sm"
              onClick={() => setIsWalkInOpen(true)}
              className="font-medium"
            >
              + {isSi ? "නව වෙන්කිරීමක් / Walk-In" : "New Appointment / Walk-In"}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => refreshBookings()}
              disabled={isLoading}
            >
              {isLoading ? "..." : isSi ? "නැවුම් කරන්න" : "Refresh"}
            </Button>
          </div>
        </div>

        {/* Date Navigator & View Switcher */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-3 border-t border-[var(--border)]">
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handlePreviousDay}>
              ◀ {isSi ? "පෙර දිනය" : "Prev"}
            </Button>
            <Button variant="outline" size="sm" onClick={handleToday}>
              {isSi ? "අද" : "Today"}
            </Button>
            <Button variant="outline" size="sm" onClick={handleNextDay}>
              {isSi ? "ඊළඟ දිනය" : "Next"} ▶
            </Button>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => e.target.value && handleDateChange(e.target.value)}
              className="bg-[var(--surface-raised)] text-[var(--text-primary)] border border-[var(--border)] rounded px-2.5 py-1 text-sm focus:outline-none focus:border-[var(--accent)]"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <span className="text-xs text-[var(--text-muted)]">{isSi ? "දසුන:" : "View:"}</span>
            <div className="inline-flex rounded-md border border-[var(--border)] p-0.5 bg-[var(--surface-raised)]">
              <button
                type="button"
                onClick={() => setViewMode("day")}
                className={`px-3 py-1 text-xs rounded font-medium transition-colors ${
                  viewMode === "day"
                    ? "bg-[var(--accent)] text-black"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                {isSi ? "පුටු අනුපිළිවෙල (Chairs)" : "Chair Columns"}
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                className={`px-3 py-1 text-xs rounded font-medium transition-colors ${
                  viewMode === "list"
                    ? "bg-[var(--accent)] text-black"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                {isSi ? "ලැයිස්තුව (List)" : "Agenda List"}
              </button>
            </div>
          </div>
        </div>

        {/* Filters and Search Bar */}
        <div className="grid gap-3 sm:grid-cols-3 pt-3 border-t border-[var(--border)]">
          <div>
            <label className="block text-xs font-medium text-[var(--text-muted)] mb-1">
              {isSi ? "බාබර්වරයා:" : "Filter Barber:"}
            </label>
            <select
              value={barberFilter}
              onChange={(e) => setBarberFilter(e.target.value)}
              className="w-full bg-[var(--surface-raised)] text-[var(--text-primary)] border border-[var(--border)] rounded px-3 py-1.5 text-xs focus:outline-none focus:border-[var(--accent)]"
            >
              <option value="all">{isSi ? "සියලුම බාබර්වරුන් (All)" : "All Barbers"}</option>
              {barbers.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.full_name} {b.nickname ? `(${b.nickname})` : ""}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--text-muted)] mb-1">
              {isSi ? "වෙන්කිරීමේ තත්ත්වය:" : "Status Filter:"}
            </label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full bg-[var(--surface-raised)] text-[var(--text-primary)] border border-[var(--border)] rounded px-3 py-1.5 text-xs focus:outline-none focus:border-[var(--accent)]"
            >
              <option value="all">{isSi ? "සියල්ල (All Statuses)" : "All Statuses"}</option>
              <option value="confirmed">{isSi ? "තහවුරු කළ (Confirmed)" : "Confirmed"}</option>
              <option value="in_service">{isSi ? "සේවාවේ (In Chair)" : "In Chair"}</option>
              <option value="completed">{isSi ? "අවසන් කළ (Completed)" : "Completed"}</option>
              <option value="cancelled">{isSi ? "අවලංගු කළ (Cancelled)" : "Cancelled"}</option>
              <option value="no_show">{isSi ? "පැමිණියේ නැත (No-Show)" : "No-Show"}</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--text-muted)] mb-1">
              {isSi ? "සොයන්න (අංකය / නම / දුරකථනය):" : "Search (Ref / Name / Phone):"}
            </label>
            <Input
              type="text"
              placeholder={isSi ? "උදා: RK-261201 හෝ තරිඳු..." : "e.g. RK-261201 or Tharindu..."}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="text-xs py-1"
            />
          </div>
        </div>
      </div>

      {/* Main Calendar Views */}
      {viewMode === "day" ? (
        /* DAY VIEW: CHAIR COLUMNS */
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {activeBarbersList.map((barber) => {
            const barberBookings = displayedBookings.filter((b) => b.staff_id === barber.id);

            return (
              <div
                key={barber.id}
                className="flex flex-col bg-[var(--surface)] border border-[var(--border)] rounded-lg overflow-hidden shadow-sm"
              >
                {/* Column Header */}
                <div className="bg-[var(--surface-raised)] p-3 border-b border-[var(--border)] flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[var(--accent)]"></span>
                    <div>
                      <h3 className="font-heading font-semibold text-sm text-[var(--text-primary)]">
                        {barber.full_name}
                      </h3>
                      <p className="text-[11px] text-[var(--text-muted)]">
                        {barber.nickname || (isSi ? "ප්‍රවීණ බාබර්" : "Master Barber")}
                      </p>
                    </div>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    {barberBookings.length} {isSi ? "වෙන්කිරීම්" : "bookings"}
                  </Badge>
                </div>

                {/* Bookings Stack in Chair */}
                <div className="p-3 space-y-3 flex-1 overflow-y-auto max-h-[700px]">
                  {barberBookings.length === 0 ? (
                    <div className="text-center py-10 text-[var(--text-muted)] text-xs border border-dashed border-[var(--border)] rounded">
                      {isSi ? "මෙම දිනය සඳහා වෙන්කිරීම් නැත" : "No bookings scheduled for this chair"}
                    </div>
                  ) : (
                    barberBookings.map((b) => {
                      const { customerNotes, internalNotes } = parseBookingNotes(b.notes);

                      return (
                        <div
                          key={b.id}
                          className="bg-[var(--surface-raised)] border border-[var(--border)] hover:border-[var(--accent)]/50 rounded-lg p-3 transition-colors space-y-2.5 shadow-sm"
                        >
                          {/* Time & Reference & Status */}
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="text-xs font-bold text-[var(--accent)] font-mono">
                                {formatTime(b.start_time, locale)} - {formatTime(b.end_time, locale)}
                              </div>
                              <div className="text-[10px] text-[var(--text-muted)] font-mono">
                                {b.booking_reference} ({formatDuration(b.total_duration_minutes, locale)})
                              </div>
                            </div>
                            <div className="flex flex-col items-end gap-1">
                              {renderStatusBadge(b.status)}
                              <span className="text-[10px] text-[var(--text-muted)] capitalize">
                                {b.channel.replace("_", " ")}
                              </span>
                            </div>
                          </div>

                          {/* Customer Name & Phone */}
                          <div className="border-t border-[var(--border)]/60 pt-2">
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-semibold text-[var(--text-primary)]">
                                {b.customer.full_name}
                              </span>
                              <button
                                type="button"
                                onClick={() => togglePhoneMask(b.booking_reference)}
                                className="text-[11px] text-[var(--accent)] hover:underline font-mono"
                                title="Click to view full contact"
                              >
                                📞 {getMaskedPhone(b.customer.phone, b.booking_reference)}
                              </button>
                            </div>

                            {/* Services & Price */}
                            <div className="mt-1 flex flex-wrap items-center gap-1">
                              {b.items.map((item) => (
                                <span
                                  key={item.id}
                                  className="text-[10px] bg-[var(--surface)] text-[var(--text-secondary)] px-1.5 py-0.5 rounded border border-[var(--border)]"
                                >
                                  {isSi ? item.service_name_si : item.service_name_en}
                                </span>
                              ))}
                              <span className="text-[11px] font-bold text-[var(--accent)] ml-auto font-mono">
                                {formatLKR(b.total_price_lkr, locale)}
                              </span>
                            </div>
                          </div>

                          {/* Separated Notes (Customer vs Internal) */}
                          {(customerNotes || internalNotes) && (
                            <div className="text-[11px] space-y-1 bg-[var(--surface)] p-2 rounded border border-[var(--border)]/70">
                              {customerNotes && (
                                <p className="text-[var(--text-secondary)]">
                                  <span className="font-semibold text-[var(--text-muted)]">
                                    {isSi ? "පාරිභෝගික සටහන:" : "Customer Note:"}
                                  </span>{" "}
                                  {customerNotes}
                                </p>
                              )}
                              {internalNotes && (
                                <p className="text-amber-400/90 font-medium flex items-start gap-1">
                                  <span>🔒</span>
                                  <span>
                                    <span className="font-semibold text-amber-500">
                                      {isSi ? "අභ්‍යන්තර සටහන:" : "Internal Note:"}
                                    </span>{" "}
                                    {internalNotes}
                                  </span>
                                </p>
                              )}
                            </div>
                          )}

                          {/* Accessible Operational Action Buttons */}
                          <div className="border-t border-[var(--border)]/60 pt-2 flex flex-wrap items-center gap-1.5">
                            {b.status === "confirmed" && (
                              <>
                                <Button
                                  variant="primary"
                                  size="sm"
                                  className="text-[11px] py-1 px-2 h-auto"
                                  onClick={() => executeTransition(b.id, "in_service")}
                                >
                                  ✂️ {isSi ? "සේවාව අරඹන්න" : "Start (In Chair)"}
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="text-[11px] py-1 px-2 h-auto"
                                  onClick={() =>
                                    setReassignModal({
                                      isOpen: true,
                                      booking: b,
                                      newStaffId: "",
                                      reason: "",
                                    })
                                  }
                                >
                                  🔄 {isSi ? "බාබර් මාරු කරන්න" : "Reassign"}
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="text-[11px] py-1 px-2 h-auto text-amber-400 hover:border-amber-400"
                                  onClick={() =>
                                    setTransitionModal({
                                      isOpen: true,
                                      booking: b,
                                      targetStatus: "no_show",
                                      reason: "Customer did not arrive for scheduled slot",
                                    })
                                  }
                                >
                                  {isSi ? "පැමිණියේ නැත" : "No-Show"}
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="text-[11px] py-1 px-2 h-auto text-red-400 hover:text-red-300"
                                  onClick={() =>
                                    setTransitionModal({
                                      isOpen: true,
                                      booking: b,
                                      targetStatus: "cancelled",
                                      reason: "",
                                    })
                                  }
                                >
                                  {isSi ? "අවලංගු" : "Cancel"}
                                </Button>
                              </>
                            )}

                            {b.status === "in_service" && (
                              <>
                                <Button
                                  variant="primary"
                                  size="sm"
                                  className="text-[11px] py-1 px-2 h-auto bg-green-700 hover:bg-green-600 text-white"
                                  onClick={() => executeTransition(b.id, "completed")}
                                >
                                  ✓ {isSi ? "සේවාව අවසන්" : "Complete Service"}
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="text-[11px] py-1 px-2 h-auto text-red-400"
                                  onClick={() =>
                                    setTransitionModal({
                                      isOpen: true,
                                      booking: b,
                                      targetStatus: "cancelled",
                                      reason: "",
                                    })
                                  }
                                >
                                  {isSi ? "අවලංගු" : "Cancel"}
                                </Button>
                              </>
                            )}

                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-[11px] py-1 px-2 h-auto ml-auto text-[var(--text-muted)]"
                              onClick={() => setAuditModalBooking(b)}
                            >
                              📋 {isSi ? "විස්තර" : "Audit Log"}
                            </Button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* LIST / TABLE VIEW */
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-[var(--text-secondary)]">
              <thead className="bg-[var(--surface-raised)] text-[var(--text-muted)] uppercase text-[10px] tracking-wider border-b border-[var(--border)]">
                <tr>
                  <th className="py-3 px-4">{isSi ? "වේලාව" : "Time"}</th>
                  <th className="py-3 px-4">{isSi ? "අංකය" : "Reference"}</th>
                  <th className="py-3 px-4">{isSi ? "පාරිභෝගිකයා" : "Customer"}</th>
                  <th className="py-3 px-4">{isSi ? "බාබර්වරයා" : "Barber"}</th>
                  <th className="py-3 px-4">{isSi ? "සේවාවන්" : "Services"}</th>
                  <th className="py-3 px-4">{isSi ? "මිල (LKR)" : "Price (LKR)"}</th>
                  <th className="py-3 px-4">{isSi ? "තත්ත්වය" : "Status"}</th>
                  <th className="py-3 px-4 text-right">{isSi ? "ක්‍රියා" : "Actions"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {displayedBookings.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-[var(--text-muted)]">
                      {isSi ? "පෙරහන් වලට අදාළ වෙන්කිරීම් හමු නොවීය." : "No matching appointments found."}
                    </td>
                  </tr>
                ) : (
                  displayedBookings.map((b) => (
                    <tr key={b.id} className="hover:bg-[var(--surface-raised)]/40 transition-colors">
                      <td className="py-3 px-4 font-mono font-medium text-[var(--accent)]">
                        {formatTime(b.start_time, locale)}
                      </td>
                      <td className="py-3 px-4 font-mono">{b.booking_reference}</td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-[var(--text-primary)]">
                          {b.customer.full_name}
                        </div>
                        <button
                          type="button"
                          onClick={() => togglePhoneMask(b.booking_reference)}
                          className="text-[11px] text-[var(--text-muted)] hover:text-[var(--accent)] font-mono"
                        >
                          {getMaskedPhone(b.customer.phone, b.booking_reference)}
                        </button>
                      </td>
                      <td className="py-3 px-4 text-[var(--text-primary)] font-medium">
                        {b.staff.full_name}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex flex-wrap gap-1 max-w-[200px]">
                          {b.items.map((i) => (
                            <span
                              key={i.id}
                              className="px-1.5 py-0.5 rounded bg-[var(--surface-raised)] text-[10px] border border-[var(--border)]"
                            >
                              {isSi ? i.service_name_si : i.service_name_en}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono font-semibold text-[var(--text-primary)]">
                        {formatLKR(b.total_price_lkr, locale)}
                      </td>
                      <td className="py-3 px-4">{renderStatusBadge(b.status)}</td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          {b.status === "confirmed" && (
                            <Button
                              variant="outline"
                              size="sm"
                              className="text-[10px] py-0.5 px-1.5 h-auto"
                              onClick={() => executeTransition(b.id, "in_service")}
                            >
                              ✂️ Start
                            </Button>
                          )}
                          {b.status === "in_service" && (
                            <Button
                              variant="primary"
                              size="sm"
                              className="text-[10px] py-0.5 px-1.5 h-auto bg-green-700 hover:bg-green-600 text-white"
                              onClick={() => executeTransition(b.id, "completed")}
                            >
                              ✓ Done
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-[10px] py-0.5 px-1.5 h-auto text-[var(--text-muted)]"
                            onClick={() => setAuditModalBooking(b)}
                          >
                            📋
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL 1: WALK-IN / NEW BOOKING DIALOG */}
      <Dialog
        isOpen={isWalkInOpen}
        onClose={() => setIsWalkInOpen(false)}
        title={isSi ? "නව වෙන්කිරීමක් හෝ Walk-In ඇතුළත් කිරීම" : "New Appointment / Walk-In Entry"}
        description={
          isSi
            ? "තෝරාගත් දිනයට සහ වේලාවට අදාළව බාබර්වරයාගේ සේවා කාලසටහන සමඟ ස්වයංක්‍රීයව පරීක්ෂා කෙරේ."
            : "Transactional creation checking barber shift hours, breaks, and zero double-booking overlap."
        }
      >
        <div className="space-y-4 text-xs">
          {/* Barber Select */}
          <div>
            <label className="block font-medium text-[var(--text-primary)] mb-1">
              {isSi ? "බාබර්වරයා තෝරන්න *" : "Assign Barber *"}
            </label>
            <select
              value={walkInForm.staffId}
              onChange={(e) => setWalkInForm({ ...walkInForm, staffId: e.target.value })}
              className="w-full bg-[var(--surface-raised)] text-[var(--text-primary)] border border-[var(--border)] rounded px-3 py-2 text-xs focus:outline-none focus:border-[var(--accent)]"
            >
              {barbers.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.full_name} {b.nickname ? `(${b.nickname})` : ""}
                </option>
              ))}
            </select>
          </div>

          {/* Service Multi-Select */}
          <div>
            <label className="block font-medium text-[var(--text-primary)] mb-1">
              {isSi ? "සේවාවන් තෝරන්න (එකක් හෝ වැඩි ගණනක්) *" : "Select Services *"}
            </label>
            <div className="max-h-40 overflow-y-auto border border-[var(--border)] rounded p-2 space-y-1 bg-[var(--surface-raised)]">
              {services.map((s) => {
                const isChecked = walkInForm.serviceIds.includes(s.id);
                return (
                  <label
                    key={s.id}
                    className="flex items-center justify-between p-1.5 hover:bg-[var(--surface)] rounded cursor-pointer"
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={(e) => {
                          const next = e.target.checked
                            ? [...walkInForm.serviceIds, s.id]
                            : walkInForm.serviceIds.filter((id) => id !== s.id);
                          setWalkInForm({ ...walkInForm, serviceIds: next });
                        }}
                      />
                      <span className="text-[var(--text-primary)]">
                        {isSi ? s.name_si : s.name_en}
                      </span>
                    </div>
                    <span className="text-[var(--accent)] font-mono font-medium">
                      {formatLKR(s.price_lkr, locale)} ({formatDuration(s.duration_minutes, locale)})
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Time & Channel */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-medium text-[var(--text-primary)] mb-1">
                {isSi ? "ආරම්භක වේලාව *" : "Start Time *"}
              </label>
              <input
                type="time"
                value={walkInForm.startTime}
                onChange={(e) => setWalkInForm({ ...walkInForm, startTime: e.target.value })}
                className="w-full bg-[var(--surface-raised)] text-[var(--text-primary)] border border-[var(--border)] rounded px-3 py-2 text-xs focus:outline-none focus:border-[var(--accent)]"
              />
            </div>
            <div>
              <label className="block font-medium text-[var(--text-primary)] mb-1">
                {isSi ? "මාධ්‍යය (Channel)" : "Channel"}
              </label>
              <select
                value={walkInForm.channel}
                onChange={(e) =>
                  setWalkInForm({ ...walkInForm, channel: e.target.value as BookingChannel })
                }
                className="w-full bg-[var(--surface-raised)] text-[var(--text-primary)] border border-[var(--border)] rounded px-3 py-2 text-xs focus:outline-none focus:border-[var(--accent)]"
              >
                <option value="walkin">{isSi ? "Walk-In (පැමිණි මොහොතේ)" : "Walk-in"}</option>
                <option value="phone_admin">{isSi ? "දුරකථන / පිළිගැනීමේ කවුන්ටරය" : "Phone / Reception"}</option>
              </select>
            </div>
          </div>

          {/* Customer Details */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-medium text-[var(--text-primary)] mb-1">
                {isSi ? "පාරිභෝගික නම *" : "Customer Full Name *"}
              </label>
              <Input
                type="text"
                value={walkInForm.customerName}
                onChange={(e) => setWalkInForm({ ...walkInForm, customerName: e.target.value })}
                placeholder="Kasun Perera"
              />
            </div>
            <div>
              <label className="block font-medium text-[var(--text-primary)] mb-1">
                {isSi ? "දුරකථන අංකය (+94) *" : "Mobile Phone (+94) *"}
              </label>
              <PhoneInput
                value={walkInForm.customerPhone}
                onChange={(val) => setWalkInForm({ ...walkInForm, customerPhone: val })}
                placeholder="77 123 4567"
              />
            </div>
          </div>

          {/* Separated Notes */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-medium text-[var(--text-muted)] mb-1">
                {isSi ? "පාරිභෝගික සටහන (Customer Visible)" : "Customer Note (Visible)"}
              </label>
              <Input
                type="text"
                placeholder={isSi ? "කෙස් මෝස්තර ඉල්ලීම්..." : "e.g. Scissor fade style..."}
                value={walkInForm.customerNotes}
                onChange={(e) => setWalkInForm({ ...walkInForm, customerNotes: e.target.value })}
              />
            </div>
            <div>
              <label className="block font-medium text-amber-500 mb-1">
                🔒 {isSi ? "අභ්‍යන්තර සටහන (Staff Only)" : "Internal Note (Staff Only)"}
              </label>
              <Input
                type="text"
                placeholder={isSi ? "කාර්ය මණ්ඩලයට පමණි..." : "e.g. VIP client, preferred tea..."}
                value={walkInForm.internalNotes}
                onChange={(e) => setWalkInForm({ ...walkInForm, internalNotes: e.target.value })}
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-2 pt-3 border-t border-[var(--border)]">
            <Button variant="ghost" size="sm" onClick={() => setIsWalkInOpen(false)}>
              {isSi ? "අවලංගු කරන්න" : "Cancel"}
            </Button>
            <Button variant="primary" size="sm" onClick={executeCreateWalkIn}>
              {isSi ? "වෙන්කිරීම තහවුරු කරන්න" : "Confirm Booking"}
            </Button>
          </div>
        </div>
      </Dialog>

      {/* MODAL 2: STATUS TRANSITION MODAL (Reason capture) */}
      <Dialog
        isOpen={transitionModal.isOpen}
        onClose={() =>
          setTransitionModal({ isOpen: false, booking: null, targetStatus: null, reason: "" })
        }
        title={
          transitionModal.targetStatus === "cancelled"
            ? isSi
              ? "වෙන්කිරීම අවලංගු කිරීමේ හේතුව"
              : "Cancel Appointment Reason"
            : isSi
            ? "නොපැමිණීම (No-Show) සටහන් කිරීම"
            : "Mark as No-Show"
        }
        description={
          isSi
            ? "මෙම ක්‍රියාව සහ හේතුව කාර්ය මණ්ඩල විගණන සටහනට (Audit Log) ඇතුළත් වේ."
            : "This action and required reason will be timestamped and permanently attributed in the booking audit log."
        }
      >
        <div className="space-y-4 text-xs">
          <div>
            <label className="block font-medium text-[var(--text-primary)] mb-1">
              {isSi ? "හේතුව ඇතුළත් කරන්න *" : "Reason / Note *"}
            </label>
            <Input
              type="text"
              value={transitionModal.reason}
              onChange={(e) =>
                setTransitionModal({ ...transitionModal, reason: e.target.value })
              }
              placeholder={
                transitionModal.targetStatus === "cancelled"
                  ? isSi
                    ? "උදා: පාරිභෝගිකයාගේ හදිසි ඉල්ලීමක් මත"
                    : "e.g. Customer emergency request"
                  : isSi
                  ? "උදා: ඇමතුම් ලබා දුන්නද සම්බන්ධ කරගත නොහැකි විය"
                  : "e.g. 15 minutes past slot, no answer on phone"
              }
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-[var(--border)]">
            <Button
              variant="ghost"
              size="sm"
              onClick={() =>
                setTransitionModal({
                  isOpen: false,
                  booking: null,
                  targetStatus: null,
                  reason: "",
                })
              }
            >
              {isSi ? "ආපසු" : "Back"}
            </Button>
            <Button
              variant="danger"
              size="sm"
              disabled={!transitionModal.reason.trim()}
              onClick={() => {
                if (transitionModal.booking && transitionModal.targetStatus) {
                  executeTransition(
                    transitionModal.booking.id,
                    transitionModal.targetStatus,
                    transitionModal.reason
                  );
                }
              }}
            >
              {isSi ? "තහවුරු කරන්න" : "Confirm Action"}
            </Button>
          </div>
        </div>
      </Dialog>

      {/* MODAL 3: REASSIGN BARBER MODAL */}
      <Dialog
        isOpen={reassignModal.isOpen}
        onClose={() =>
          setReassignModal({ isOpen: false, booking: null, newStaffId: "", reason: "" })
        }
        title={isSi ? "වෙනත් බාබර්වරයෙකුට පැවරීම" : "Reassign Barber"}
        description={
          isSi
            ? "නව බාබර්වරයාගේ සුදුසුකම් සහ කාලසටහන පරීක්ෂා කර සේවා ගැටුම් වළක්වයි."
            : "Validates target barber skills for booked services, shift hours, and absence of appointment overlaps."
        }
      >
        <div className="space-y-4 text-xs">
          {reassignModal.booking && (
            <div className="p-2.5 rounded bg-[var(--surface-raised)] border border-[var(--border)]">
              <div className="font-semibold text-[var(--text-primary)]">
                {reassignModal.booking.booking_reference} — {reassignModal.booking.customer.full_name}
              </div>
              <div className="text-[11px] text-[var(--accent)] font-mono mt-0.5">
                {formatTime(reassignModal.booking.start_time, locale)} -{" "}
                {formatTime(reassignModal.booking.end_time, locale)} (
                {isSi ? "වත්මන් බාබර්:" : "Current:"} {reassignModal.booking.staff.full_name})
              </div>
            </div>
          )}

          <div>
            <label className="block font-medium text-[var(--text-primary)] mb-1">
              {isSi ? "නව බාබර්වරයා තෝරන්න *" : "Select New Barber *"}
            </label>
            <select
              value={reassignModal.newStaffId}
              onChange={(e) =>
                setReassignModal({ ...reassignModal, newStaffId: e.target.value })
              }
              className="w-full bg-[var(--surface-raised)] text-[var(--text-primary)] border border-[var(--border)] rounded px-3 py-2 text-xs focus:outline-none focus:border-[var(--accent)]"
            >
              <option value="">{isSi ? "-- බාබර්වරයෙකු තෝරන්න --" : "-- Select Barber --"}</option>
              {barbers
                .filter((b) => b.id !== reassignModal.booking?.staff_id)
                .map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.full_name} {b.nickname ? `(${b.nickname})` : ""}
                  </option>
                ))}
            </select>
          </div>

          <div>
            <label className="block font-medium text-[var(--text-primary)] mb-1">
              {isSi ? "මාරු කිරීමට හේතුව (විකල්ප):" : "Reason for Reassignment (Optional):"}
            </label>
            <Input
              type="text"
              placeholder={isSi ? "උදා: පාරිභෝගිකයාගේ ඉල්ලීම මත" : "e.g. Customer request or chair rotation"}
              value={reassignModal.reason}
              onChange={(e) =>
                setReassignModal({ ...reassignModal, reason: e.target.value })
              }
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-[var(--border)]">
            <Button
              variant="ghost"
              size="sm"
              onClick={() =>
                setReassignModal({ isOpen: false, booking: null, newStaffId: "", reason: "" })
              }
            >
              {isSi ? "අවලංගු කරන්න" : "Cancel"}
            </Button>
            <Button
              variant="primary"
              size="sm"
              disabled={!reassignModal.newStaffId}
              onClick={executeReassign}
            >
              {isSi ? "පැවරීම තහවුරු කරන්න" : "Confirm Reassignment"}
            </Button>
          </div>
        </div>
      </Dialog>

      {/* MODAL 4: AUDIT LOG & DETAILS MODAL */}
      <Dialog
        isOpen={Boolean(auditModalBooking)}
        onClose={() => setAuditModalBooking(null)}
        title={isSi ? "වෙන්කිරීමේ විස්තර සහ විගණන වාර්තාව" : "Booking Details & Audit Events"}
        description={auditModalBooking?.booking_reference || ""}
      >
        {auditModalBooking && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3 p-3 bg-[var(--surface-raised)] rounded border border-[var(--border)]">
              <div>
                <span className="text-[var(--text-muted)]">{isSi ? "පාරිභෝගිකයා:" : "Customer:"}</span>
                <p className="font-semibold text-[var(--text-primary)]">
                  {auditModalBooking.customer.full_name}
                </p>
                <p className="text-[11px] text-[var(--accent)] font-mono">
                  {formatPhone(auditModalBooking.customer.phone)}
                </p>
              </div>
              <div>
                <span className="text-[var(--text-muted)]">{isSi ? "බාබර්වරයා:" : "Barber:"}</span>
                <p className="font-semibold text-[var(--text-primary)]">
                  {auditModalBooking.staff.full_name}
                </p>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Channel: {auditModalBooking.channel}
                </p>
              </div>
            </div>

            <div>
              <span className="font-semibold text-[var(--text-primary)] block mb-1">
                {isSi ? "සේවා ඉතිහාසය සහ මුදල්:" : "Services & Cost:"}
              </span>
              <div className="space-y-1">
                {auditModalBooking.items.map((i) => (
                  <div
                    key={i.id}
                    className="flex justify-between items-center bg-[var(--surface-raised)] px-2.5 py-1.5 rounded border border-[var(--border)]"
                  >
                    <span>{isSi ? i.service_name_si : i.service_name_en}</span>
                    <span className="font-mono font-medium text-[var(--accent)]">
                      {formatLKR(i.service_price_lkr, locale)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <span className="font-semibold text-[var(--text-primary)] block mb-1">
                {isSi ? "සිදුවීම් ඉතිහාසය (Audit Trail):" : "State Transitions & Audit Trail:"}
              </span>
              <div className="space-y-1.5 max-h-48 overflow-y-auto border border-[var(--border)] rounded p-2 bg-[var(--surface-raised)]">
                {auditModalBooking.events.length === 0 ? (
                  <p className="text-[var(--text-muted)] text-[11px]">No events recorded.</p>
                ) : (
                  auditModalBooking.events.map((ev) => (
                    <div
                      key={ev.id}
                      className="text-[11px] border-b border-[var(--border)]/50 pb-1.5 last:border-b-0"
                    >
                      <div className="flex justify-between items-center">
                        <span className="font-semibold text-[var(--text-primary)]">
                          {ev.from_status ? `${ev.from_status} ➔ ` : ""}
                          <span className="text-[var(--accent)]">{ev.to_status}</span>
                        </span>
                        <span className="text-[10px] text-[var(--text-muted)] font-mono">
                          {formatTime(ev.created_at, locale)}
                        </span>
                      </div>
                      <p className="text-[var(--text-muted)] mt-0.5">
                        <span className="capitalize">{ev.actor_type}</span>: {ev.reason || "Status update"}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-[var(--border)]">
              <Button variant="ghost" size="sm" onClick={() => setAuditModalBooking(null)}>
                {isSi ? "වසන්න" : "Close"}
              </Button>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}
