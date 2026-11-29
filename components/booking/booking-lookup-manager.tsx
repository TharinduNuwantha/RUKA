"use client";

import * as React from "react";
import Link from "next/link";
import {
  Search,
  Calendar,
  Clock,
  User,
  Scissors,
  AlertCircle,
  CheckCircle2,
  XCircle,
  ShieldCheck,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PhoneInput } from "@/components/ui/phone-input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog } from "@/components/ui/dialog";
import { formatLKR, formatDuration, formatTime, type SupportedLocale } from "@/lib/formatters";
import type { BookingWithDetails } from "@/server/booking/service";

interface BookingLookupManagerProps {
  locale: SupportedLocale;
  initialReference?: string;
}

export function BookingLookupManager({
  locale,
  initialReference = "",
}: BookingLookupManagerProps) {
  const isSi = locale === "si";

  const [reference, setReference] = React.useState(initialReference);
  const [phone, setPhone] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [booking, setBooking] = React.useState<BookingWithDetails | null>(null);

  // Cancellation state
  const [cancelDialogOpen, setCancelDialogOpen] = React.useState(false);
  const [cancellationReason, setCancellationReason] = React.useState("");
  const [cancelling, setCancelling] = React.useState(false);
  const [cancelSuccess, setCancelSuccess] = React.useState(false);
  const [cancelError, setCancelError] = React.useState<string | null>(null);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reference.trim()) {
      setError(isSi ? "කරුණාකර වෙන්කිරීමේ අංකය ඇතුළත් කරන්න." : "Please enter your booking reference.");
      return;
    }
    if (!phone.trim() || phone.length < 9) {
      setError(
        isSi
          ? "කරුණාකර නිවැරදි ජංගම දුරකථන අංකයක් ඇතුළත් කරන්න."
          : "Please enter your valid 9-digit mobile phone number."
      );
      return;
    }

    setLoading(true);
    setError(null);
    setBooking(null);
    setCancelSuccess(false);

    try {
      const res = await fetch("/api/booking/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reference: reference.trim().toUpperCase(),
          phone: phone.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Booking could not be found.");
      }

      setBooking(data as BookingWithDetails);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Lookup failed.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = async () => {
    if (!booking) return;

    setCancelling(true);
    setCancelError(null);

    try {
      const res = await fetch("/api/booking/cancel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingId: booking.id,
          reason: cancellationReason.trim() || "Customer cancellation via portal",
          actorType: "customer",
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to cancel appointment.");
      }

      setBooking(data as BookingWithDetails);
      setCancelSuccess(true);
      setCancelDialogOpen(false);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Cancellation failed.";
      setCancelError(msg);
    } finally {
      setCancelling(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "confirmed":
        return <Badge variant="default">{isSi ? "තහවුරු කරන ලදී" : "Confirmed"}</Badge>;
      case "in_service":
        return <Badge variant="outline">{isSi ? "සේවාවේ නිරතව ඇත" : "In Service"}</Badge>;
      case "completed":
        return <Badge variant="success">{isSi ? "අවසන් කර ඇත" : "Completed"}</Badge>;
      case "cancelled":
        return <Badge variant="danger">{isSi ? "අවලංගු කරන ලදී" : "Cancelled"}</Badge>;
      case "no_show":
        return <Badge variant="danger">{isSi ? "පැමිණ නැත" : "No Show"}</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-8 px-4">
      <div className="text-center mb-8">
        <h1 className="font-heading text-3xl font-bold text-[var(--text-primary)]">
          {isSi ? "ඔබගේ වෙන්කිරීම සොයන්න" : "Lookup & Manage Booking"}
        </h1>
        <p className="text-sm text-[var(--text-muted)] mt-2">
          {isSi
            ? "වෙන්කිරීමේ අංකය සහ ජංගම දුරකථන අංකය මගින් ඔබගේ හමුවීම පරීක්ෂා කරන්න."
            : "Enter your booking reference and mobile number to securely view or manage your reservation."}
        </p>
      </div>

      {/* Lookup Search Form */}
      <Card className="p-6 bg-[var(--surface)] border border-[var(--border)] mb-8">
        <form onSubmit={handleLookup} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-[var(--text-muted)] mb-1">
                {isSi ? "වෙන්කිරීමේ අංකය" : "Booking Reference"} *
              </label>
              <Input
                value={reference}
                onChange={(e) => setReference(e.target.value.toUpperCase())}
                placeholder="RK-YYMMDD-XXXX"
                className="font-mono bg-[var(--background)]"
                required
              />
            </div>

            <div>
              <PhoneInput
                label={isSi ? "ජංගම දුරකථන අංකය *" : "Mobile Number *"}
                value={phone}
                onChange={(val) => setPhone(val)}
                placeholder="77 123 4567"
              />
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-md bg-red-950/40 border border-red-800 text-red-200 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <Button type="submit" variant="primary" disabled={loading} className="w-full">
            {loading ? (
              <>
                <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                {isSi ? "සොයමින් පවතී..." : "Searching..."}
              </>
            ) : (
              <>
                <Search className="w-4 h-4 mr-2" />
                {isSi ? "වෙන්කිරීම සොයන්න" : "Find Appointment"}
              </>
            )}
          </Button>
        </form>
      </Card>

      {/* Success Cancellation Alert */}
      {cancelSuccess && (
        <div className="mb-6 p-4 rounded-md bg-emerald-950/40 border border-emerald-800 text-emerald-200 text-sm flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold block">
              {isSi ? "හමුවීම සාර්ථකව අවලංගු කරන ලදී." : "Appointment Successfully Cancelled."}
            </span>
            <span className="text-xs text-emerald-300">
              {isSi
                ? "ඔබගේ ආසනය නැවත වෙනත් පාරිභෝගිකයින් සඳහා නිදහස් කර ඇත."
                : "Your slot has been released. We hope to welcome you another time."}
            </span>
          </div>
        </div>
      )}

      {/* Booking Details Card */}
      {booking && (
        <Card className="p-6 bg-[var(--surface)] border border-[var(--border)] shadow-xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[var(--border)] gap-2">
            <div>
              <span className="text-xs uppercase tracking-wider text-[var(--text-muted)]">
                {isSi ? "වෙන්කිරීමේ අංකය" : "Booking Reference"}
              </span>
              <div className="text-2xl font-mono font-bold text-[var(--accent)] mt-0.5">
                {booking.booking_reference}
              </div>
            </div>
            <div>{getStatusBadge(booking.status)}</div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-xs text-[var(--text-muted)] block">
                {isSi ? "දිනය සහ වේලාව" : "Date & Time (Asia/Colombo)"}
              </span>
              <span className="font-medium text-[var(--text-primary)]">
                {new Date(booking.start_time).toLocaleDateString(isSi ? "si-LK" : "en-US", {
                  timeZone: "Asia/Colombo",
                  weekday: "short",
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })}{" "}
                • {formatTime(booking.start_time, locale)}
              </span>
            </div>

            <div>
              <span className="text-xs text-[var(--text-muted)] block">
                {isSi ? "බාබර් ශිල්පී" : "Craftsman"}
              </span>
              <span className="font-medium text-[var(--text-primary)]">
                {booking.staff.nickname || booking.staff.full_name}
              </span>
            </div>

            <div>
              <span className="text-xs text-[var(--text-muted)] block">
                {isSi ? "පාරිභෝගික නම" : "Guest Name"}
              </span>
              <span className="font-medium text-[var(--text-primary)]">
                {booking.customer.full_name} ({booking.customer.phone})
              </span>
            </div>

            <div>
              <span className="text-xs text-[var(--text-muted)] block">
                {isSi ? "මුළු මුදල" : "Total Price"}
              </span>
              <span className="font-bold text-[var(--accent)]">
                {formatLKR(booking.total_price_lkr, locale)}
              </span>
            </div>
          </div>

          {/* Reserved Items */}
          <div className="pt-3 border-t border-[var(--border)]">
            <span className="text-xs text-[var(--text-muted)] block mb-2 font-medium">
              {isSi ? "සේවාවන්:" : "Reserved Services:"}
            </span>
            <div className="space-y-1.5">
              {booking.items.map((item) => (
                <div key={item.id} className="flex justify-between text-xs text-[var(--text-primary)]">
                  <span>{isSi ? item.service_name_si : item.service_name_en}</span>
                  <span className="text-[var(--text-muted)]">
                    {formatDuration(item.service_duration_minutes, locale)} • {formatLKR(item.service_price_lkr, locale)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {booking.cancellation_reason && (
            <div className="p-3 bg-red-950/30 rounded border border-red-900 text-xs text-red-300">
              <span className="font-semibold block">{isSi ? "අවලංගු කළ හේතුව:" : "Cancellation Reason:"}</span>
              {booking.cancellation_reason}
            </div>
          )}

          {/* Cancellation Actions */}
          {booking.status === "confirmed" && (
            <div className="pt-4 border-t border-[var(--border)] flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-xs text-[var(--text-muted)] flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[var(--accent)]" />
                <span>
                  {isSi
                    ? "හමුවීමට පැය 2කට පෙර නොමිලේ අවලංගු කළ හැක."
                    : "Free cancellation available up to 2 hours before."}
                </span>
              </div>

              <Button
                variant="danger"
                size="sm"
                onClick={() => setCancelDialogOpen(true)}
                className="w-full sm:w-auto"
              >
                <XCircle className="w-4 h-4 mr-1.5" />
                {isSi ? "හමුවීම අවලංගු කරන්න" : "Cancel Appointment"}
              </Button>
            </div>
          )}
        </Card>
      )}

      {/* Cancellation Confirmation Dialog */}
      <Dialog
        isOpen={cancelDialogOpen}
        onClose={() => setCancelDialogOpen(false)}
        title={isSi ? "හමුවීම අවලංගු කිරීම" : "Cancel Appointment"}
        description={
          isSi
            ? "මෙම හමුවීම අවලංගු කිරීමට ඔබට සහතිකද? ඔබගේ වේලාව නැවත ලබාගත නොහැකි විය හැක."
            : "Are you sure you want to cancel this reservation? This slot will immediately be made available to other clients."
        }
      >
        <div className="space-y-4 pt-2">
          {cancelError && (
            <div className="p-3 rounded bg-red-950/40 border border-red-800 text-red-200 text-xs">
              {cancelError}
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-[var(--text-muted)] mb-1">
              {isSi ? "අවලංගු කිරීමට හේතුව (විකල්ප)" : "Reason for Cancellation (Optional)"}
            </label>
            <Input
              value={cancellationReason}
              onChange={(e) => setCancellationReason(e.target.value)}
              placeholder={isSi ? "වැඩසටහන් වෙනස්වීමක්..." : "e.g. Schedule conflict..."}
              className="bg-[var(--background)]"
            />
          </div>

          <div className="flex justify-end gap-3 pt-3">
            <Button variant="ghost" size="sm" onClick={() => setCancelDialogOpen(false)}>
              {isSi ? "ආපසු" : "Keep Booking"}
            </Button>
            <Button
              variant="danger"
              size="sm"
              disabled={cancelling}
              onClick={handleCancelBooking}
            >
              {cancelling ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 mr-1 animate-spin" />
                  {isSi ? "අවලංගු කරමින්..." : "Cancelling..."}
                </>
              ) : (
                <>{isSi ? "ඔව්, අවලංගු කරන්න" : "Yes, Cancel Slot"}</>
              )}
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
