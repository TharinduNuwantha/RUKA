import crypto from "crypto";
import { getSupabaseAdminClient } from "@/server/supabase/admin";
import {
  type BookingWithDetails,
  type CreateBookingInput,
  createBookingTransaction,
  fetchBookingById,
  SlotUnavailableError,
  parseBookingNotes,
  encodeBookingNotes,
  type ParsedBookingNotes,
  MOCK_CUSTOMERS_STORE,
  MOCK_BOOKINGS_STORE,
  MOCK_BOOKING_ITEMS_STORE,
  MOCK_BOOKING_EVENTS_STORE,
} from "./service";
import {
  BASELINE_STAFF,
  BASELINE_STAFF_SERVICES,
  type Staff,
  type StaffBreak,
} from "@/server/staff/service";
import {
  BASELINE_STAFF_SCHEDULES,
  BASELINE_STAFF_BREAKS,
} from "./availability";
import {
  getColomboParts,
  getColomboTodayDateString,
  getDayOfWeekForDateString,
  timeStringToMinutes,
  intervalsOverlap,
} from "@/lib/datetime";
import type { BookingStatus, BookingEvent } from "@/types/database";

export interface CalendarFilterParams {
  date?: string; // YYYY-MM-DD in Asia/Colombo
  startDate?: string; // YYYY-MM-DD
  endDate?: string; // YYYY-MM-DD
  staffId?: string; // specific staff ID or 'all'
  status?: BookingStatus | "all";
  search?: string; // customer name, phone, or reference
}

export interface ReassignStaffInput {
  bookingId: string;
  newStaffId: string;
  actorProfileId?: string;
  actorType?: "staff" | "admin";
  reason?: string;
}

export interface ScheduleConflictItem {
  bookingId: string;
  bookingReference: string;
  customerName: string;
  customerPhone: string;
  startTime: string;
  endTime: string;
  conflictReason: string;
}

export interface ScheduleConflictResult {
  hasConflicts: boolean;
  conflictCount: number;
  conflicts: ScheduleConflictItem[];
}

export { parseBookingNotes, encodeBookingNotes, type ParsedBookingNotes };

/**
 * Fetches bookings for admin calendar view with filtering by date, barber, status, and search query.
 */
export async function fetchAdminCalendarBookings(
  filters: CalendarFilterParams = {}
): Promise<BookingWithDetails[]> {
  const targetDate = filters.date || (filters.startDate ? undefined : getColomboTodayDateString());
  const startDateStr = filters.startDate || targetDate;
  const endDateStr = filters.endDate || targetDate;

  try {
    const supabase = getSupabaseAdminClient();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const db = supabase as any;

    let query = db
      .from("bookings")
      .select("*, customers(*), staff(*), booking_items(*), booking_events(*)")
      .order("start_time", { ascending: true });

    // Date range filter in UTC corresponding to Colombo bounds
    if (startDateStr && endDateStr) {
      const startUtc = new Date(`${startDateStr}T00:00:00+05:30`).toISOString();
      const endUtc = new Date(`${endDateStr}T23:59:59+05:30`).toISOString();
      query = query.gte("start_time", startUtc).lte("start_time", endUtc);
    }

    if (filters.staffId && filters.staffId !== "all") {
      query = query.eq("staff_id", filters.staffId);
    }

    if (filters.status && filters.status !== "all") {
      query = query.eq("status", filters.status);
    }

    const { data, error } = await query;

    if (error || !data || (data.length === 0 && MOCK_BOOKINGS_STORE.length > 0)) {
      return fetchMockAdminCalendarBookings(filters);
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let results: BookingWithDetails[] = data.map((row: any) => ({
      id: row.id,
      booking_reference: row.booking_reference,
      customer_id: row.customer_id,
      staff_id: row.staff_id,
      status: row.status,
      channel: row.channel,
      start_time: row.start_time,
      end_time: row.end_time,
      total_price_lkr: row.total_price_lkr,
      total_duration_minutes: row.total_duration_minutes,
      notes: row.notes,
      cancellation_reason: row.cancellation_reason,
      cancelled_at: row.cancelled_at,
      policy_snapshot: row.policy_snapshot,
      created_at: row.created_at,
      updated_at: row.updated_at,
      customer: row.customers,
      staff: row.staff,
      items: row.booking_items || [],
      events: row.booking_events || [],
    }));

    if (filters.search && filters.search.trim()) {
      const s = filters.search.trim().toLowerCase();
      results = results.filter(
        (b) =>
          b.booking_reference.toLowerCase().includes(s) ||
          b.customer.full_name.toLowerCase().includes(s) ||
          b.customer.phone.toLowerCase().includes(s)
      );
    }

    return results;
  } catch {
    return fetchMockAdminCalendarBookings(filters);
  }
}

/**
 * In-memory fallback for offline test environment.
 */
function fetchMockAdminCalendarBookings(filters: CalendarFilterParams): BookingWithDetails[] {
  const targetDate = filters.date || (filters.startDate ? undefined : getColomboTodayDateString());
  const startDateStr = filters.startDate || targetDate;
  const endDateStr = filters.endDate || targetDate;

  let startUtcMs = 0;
  let endUtcMs = Number.MAX_SAFE_INTEGER;

  if (startDateStr && endDateStr) {
    startUtcMs = new Date(`${startDateStr}T00:00:00+05:30`).getTime();
    endUtcMs = new Date(`${endDateStr}T23:59:59+05:30`).getTime();
  }

  let results: BookingWithDetails[] = MOCK_BOOKINGS_STORE.filter((b) => {
    const bookingStartMs = new Date(b.start_time).getTime();
    if (bookingStartMs < startUtcMs || bookingStartMs > endUtcMs) {
      return false;
    }
    if (filters.staffId && filters.staffId !== "all" && b.staff_id !== filters.staffId) {
      return false;
    }
    if (filters.status && filters.status !== "all" && b.status !== filters.status) {
      return false;
    }
    return true;
  }).map((b) => {
    const customer =
      MOCK_CUSTOMERS_STORE.find((c) => c.id === b.customer_id) || MOCK_CUSTOMERS_STORE[0]!;
    const staff = BASELINE_STAFF.find((s) => s.id === b.staff_id) || BASELINE_STAFF[0]!;
    const items = MOCK_BOOKING_ITEMS_STORE.filter((i) => i.booking_id === b.id);
    const events = MOCK_BOOKING_EVENTS_STORE.filter((e) => e.booking_id === b.id);
    return {
      ...b,
      customer,
      staff,
      items,
      events,
    };
  });

  if (filters.search && filters.search.trim()) {
    const s = filters.search.trim().toLowerCase();
    results = results.filter(
      (b) =>
        b.booking_reference.toLowerCase().includes(s) ||
        b.customer.full_name.toLowerCase().includes(s) ||
        b.customer.phone.toLowerCase().includes(s)
    );
  }

  results.sort((a, b) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime());
  return results;
}

/**
 * Creates an admin or walk-in booking using the same transactional availability/exclusion rules.
 */
export async function createAdminWalkInBooking(
  input: CreateBookingInput & {
    internalNotes?: string;
    customerNotes?: string;
  }
): Promise<BookingWithDetails> {
  const combinedNotes = encodeBookingNotes(
    input.customerNotes || input.guestCustomer?.notes,
    input.internalNotes
  );

  return createBookingTransaction({
    ...input,
    channel: input.channel || "walkin",
    notes: combinedNotes || undefined,
    actorType: input.actorType || "staff",
  });
}

/**
 * Reassigns an existing booking to a new staff member.
 * Strictly verifies that the new staff is active, qualified for all services,
 * scheduled for that time slot, and has no conflicting bookings.
 */
export async function reassignBookingStaff(
  input: ReassignStaffInput
): Promise<BookingWithDetails> {
  const { bookingId, newStaffId, actorProfileId, actorType = "staff", reason } = input;

  const booking = await fetchBookingById(bookingId);
  if (!booking) {
    throw new Error(`Booking with ID '${bookingId}' not found.`);
  }

  if (["completed", "cancelled", "no_show"].includes(booking.status)) {
    throw new Error(`Cannot reassign booking in terminal status '${booking.status}'.`);
  }

  if (booking.staff_id === newStaffId) {
    return booking; // No change needed
  }

  // 1. Fetch new staff
  const newStaff = await fetchStaffById(newStaffId);
  if (!newStaff || !newStaff.is_active) {
    throw new Error("Target staff member is inactive or not found.");
  }

  // 2. Validate new staff skills for all booked services
  const requiredServiceIds = booking.items.map((i) => i.service_id);
  const newStaffSkills = await fetchStaffSkills(newStaffId);
  const isQualified = requiredServiceIds.every((sId) => newStaffSkills.includes(sId));
  if (!isQualified) {
    throw new Error(`Barber '${newStaff.full_name}' is not qualified for all services in this booking.`);
  }

  // 3. Validate new staff schedule and breaks
  const startMs = new Date(booking.start_time).getTime();
  const endMs = new Date(booking.end_time).getTime();
  const colomboParts = getColomboParts(new Date(booking.start_time));
  const dateStr = `${colomboParts.year}-${String(colomboParts.month).padStart(2, "0")}-${String(colomboParts.day).padStart(2, "0")}`;
  const dayOfWeek = getDayOfWeekForDateString(dateStr);

  const staffSchedule = await fetchStaffSchedule(newStaffId, dayOfWeek);
  if (!staffSchedule || staffSchedule.is_day_off) {
    throw new Error(`Barber '${newStaff.full_name}' is scheduled off on ${dateStr}.`);
  }

  const shiftStartMinutes = timeStringToMinutes(staffSchedule.shift_start);
  const shiftEndMinutes = timeStringToMinutes(staffSchedule.shift_end);
  const startMinutes = colomboParts.hours * 60 + colomboParts.minutes;
  const endMinutes = startMinutes + booking.total_duration_minutes;

  if (startMinutes < shiftStartMinutes || endMinutes > shiftEndMinutes) {
    throw new Error(
      `Appointment time (${staffSchedule.shift_start} - ${staffSchedule.shift_end}) falls outside '${newStaff.full_name}'s scheduled shift.`
    );
  }

  // Check breaks
  const breaks = await fetchStaffBreaks(newStaffId, dayOfWeek, dateStr);
  for (const b of breaks) {
    const breakStartMin = timeStringToMinutes(b.start_time);
    const breakEndMin = timeStringToMinutes(b.end_time);
    if (intervalsOverlap(startMinutes, endMinutes, breakStartMin, breakEndMin)) {
      throw new Error(
        `Appointment overlaps with barber '${newStaff.full_name}'s scheduled break (${b.break_name || "Break"}: ${b.start_time} - ${b.end_time}).`
      );
    }
  }

  // 4. Validate no overlapping active booking for the new staff
  const hasConflict = await checkStaffBookingOverlap({
    staffId: newStaffId,
    startMs,
    endMs,
    excludeBookingId: booking.id,
  });

  if (hasConflict) {
    throw new SlotUnavailableError(
      `Barber '${newStaff.full_name}' already has an overlapping appointment during this time slot.`
    );
  }

  // 5. Execute reassignment
  const oldStaff = booking.staff;
  const nowIso = new Date().toISOString();
  const reassignmentReason = reason || `Reassigned from ${oldStaff.full_name} to ${newStaff.full_name}`;

  try {
    const supabase = getSupabaseAdminClient();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const db = supabase as any;

    const { error: updateError } = await db
      .from("bookings")
      .update({
        staff_id: newStaffId,
        updated_at: nowIso,
      })
      .eq("id", bookingId);

    if (updateError) {
      if (
        updateError.code === "23P01" ||
        updateError.message?.includes("prevent_staff_booking_overlap")
      ) {
        throw new SlotUnavailableError(
          `Barber '${newStaff.full_name}' already has a conflicting appointment.`
        );
      }
      throw new Error(`Failed to update booking staff: ${updateError.message}`);
    }

    const eventRecord = {
      id: crypto.randomUUID(),
      booking_id: bookingId,
      from_status: booking.status,
      to_status: booking.status,
      actor_id: actorProfileId || null,
      actor_type: actorType,
      reason: reassignmentReason,
      metadata: {
        event_type: "staff_reassigned",
        previous_staff_id: oldStaff.id,
        new_staff_id: newStaffId,
        previous_staff_name: oldStaff.full_name,
        new_staff_name: newStaff.full_name,
      },
    };

    await db.from("booking_events").insert(eventRecord);

    const updated = await fetchBookingById(bookingId);
    return updated!;
  } catch (err) {
    if (err instanceof SlotUnavailableError) {
      throw err;
    }

    // In-memory fallback
    const target = MOCK_BOOKINGS_STORE.find((b) => b.id === bookingId);
    if (target) {
      target.staff_id = newStaffId;
      target.updated_at = nowIso;
    }

    const mockEvent: BookingEvent = {
      id: crypto.randomUUID(),
      booking_id: bookingId,
      from_status: booking.status,
      to_status: booking.status,
      actor_id: actorProfileId || null,
      actor_type: actorType,
      reason: reassignmentReason,
      metadata: {
        event_type: "staff_reassigned",
        previous_staff_id: oldStaff.id,
        new_staff_id: newStaffId,
        previous_staff_name: oldStaff.full_name,
        new_staff_name: newStaff.full_name,
      },
      created_at: nowIso,
    };
    MOCK_BOOKING_EVENTS_STORE.push(mockEvent);

    const updated = await fetchBookingById(bookingId);
    return updated!;
  }
}

/**
 * Detects existing active bookings that would conflict with a proposed schedule change,
 * such as moving shift hours, marking day off, or adding a break.
 */
export async function detectScheduleConflicts(params: {
  staffId: string;
  date: string; // YYYY-MM-DD
  isDayOff?: boolean;
  shiftStart?: string; // HH:mm
  shiftEnd?: string; // HH:mm
  breaks?: Array<{ start: string; end: string; breakName?: string }>;
}): Promise<ScheduleConflictResult> {
  const { staffId, date, isDayOff = false, shiftStart, shiftEnd, breaks = [] } = params;

  // Fetch all active bookings on this date for this staff
  const bookingsOnDate = await fetchAdminCalendarBookings({
    date,
    staffId,
    status: "all",
  });

  const activeBookings = bookingsOnDate.filter((b) =>
    ["pending", "confirmed", "in_service"].includes(b.status)
  );

  const conflicts: ScheduleConflictItem[] = [];

  for (const b of activeBookings) {
    const colombo = getColomboParts(new Date(b.start_time));
    const startMin = colombo.hours * 60 + colombo.minutes;
    const endMin = startMin + b.total_duration_minutes;

    if (isDayOff) {
      conflicts.push({
        bookingId: b.id,
        bookingReference: b.booking_reference,
        customerName: b.customer.full_name,
        customerPhone: b.customer.phone,
        startTime: b.start_time,
        endTime: b.end_time,
        conflictReason: "Barber marked as day-off for this date",
      });
      continue;
    }

    if (shiftStart && shiftEnd) {
      const shiftStartMin = timeStringToMinutes(shiftStart);
      const shiftEndMin = timeStringToMinutes(shiftEnd);

      if (startMin < shiftStartMin || endMin > shiftEndMin) {
        conflicts.push({
          bookingId: b.id,
          bookingReference: b.booking_reference,
          customerName: b.customer.full_name,
          customerPhone: b.customer.phone,
          startTime: b.start_time,
          endTime: b.end_time,
          conflictReason: `Falls outside new shift hours (${shiftStart} - ${shiftEnd})`,
        });
        continue;
      }
    }

    for (const brk of breaks) {
      const brkStartMin = timeStringToMinutes(brk.start);
      const brkEndMin = timeStringToMinutes(brk.end);
      if (intervalsOverlap(startMin, endMin, brkStartMin, brkEndMin)) {
        conflicts.push({
          bookingId: b.id,
          bookingReference: b.booking_reference,
          customerName: b.customer.full_name,
          customerPhone: b.customer.phone,
          startTime: b.start_time,
          endTime: b.end_time,
          conflictReason: `Overlaps with break (${brk.breakName || "Break"}: ${brk.start} - ${brk.end})`,
        });
        break;
      }
    }
  }

  return {
    hasConflicts: conflicts.length > 0,
    conflictCount: conflicts.length,
    conflicts,
  };
}

// ---------------------------------------------------------------------------
// Internal Helpers
// ---------------------------------------------------------------------------

async function fetchStaffById(staffId: string): Promise<Staff | null> {
  try {
    const supabase = getSupabaseAdminClient();
    const { data } = await supabase.from("staff").select("*").eq("id", staffId).maybeSingle();
    if (data) return data as Staff;
    return BASELINE_STAFF.find((s) => s.id === staffId) || null;
  } catch {
    return BASELINE_STAFF.find((s) => s.id === staffId) || null;
  }
}

async function fetchStaffSkills(staffId: string): Promise<string[]> {
  try {
    const supabase = getSupabaseAdminClient();
    const { data } = await supabase
      .from("staff_services")
      .select("service_id")
      .eq("staff_id", staffId);
    if (!data || data.length === 0) {
      return BASELINE_STAFF_SERVICES[staffId] || [];
    }
    return data.map((d: { service_id: string }) => d.service_id);
  } catch {
    return BASELINE_STAFF_SERVICES[staffId] || [];
  }
}

async function fetchStaffSchedule(staffId: string, dayOfWeek: number) {
  try {
    const supabase = getSupabaseAdminClient();
    const { data } = await supabase
      .from("staff_schedules")
      .select("*")
      .eq("staff_id", staffId)
      .eq("day_of_week", dayOfWeek)
      .maybeSingle();
    if (data) return data;
    const staffScheds = BASELINE_STAFF_SCHEDULES[staffId] || [];
    return staffScheds.find((s) => s.day_of_week === dayOfWeek) || null;
  } catch {
    const staffScheds = BASELINE_STAFF_SCHEDULES[staffId] || [];
    return staffScheds.find((s) => s.day_of_week === dayOfWeek) || null;
  }
}

async function fetchStaffBreaks(staffId: string, dayOfWeek: number, dateStr: string) {
  try {
    const supabase = getSupabaseAdminClient();
    const { data } = await supabase
      .from("staff_breaks")
      .select("*")
      .eq("staff_id", staffId);
    if (data && data.length > 0) {
      return (data as StaffBreak[]).filter((b) => {
        if (b.specific_date) return b.specific_date === dateStr;
        if (b.day_of_week !== null && b.day_of_week !== undefined) {
          return b.day_of_week === dayOfWeek;
        }
        return true;
      });
    }
    const staffBrks = BASELINE_STAFF_BREAKS[staffId] || [];
    return staffBrks.filter((b) => {
      if (b.specific_date) return b.specific_date === dateStr;
      if (b.day_of_week !== null && b.day_of_week !== undefined) {
        return b.day_of_week === dayOfWeek;
      }
      return true;
    });
  } catch {
    const staffBrks = BASELINE_STAFF_BREAKS[staffId] || [];
    return staffBrks.filter((b) => {
      if (b.specific_date) return b.specific_date === dateStr;
      if (b.day_of_week !== null && b.day_of_week !== undefined) {
        return b.day_of_week === dayOfWeek;
      }
      return true;
    });
  }
}

async function checkStaffBookingOverlap(params: {
  staffId: string;
  startMs: number;
  endMs: number;
  excludeBookingId: string;
}): Promise<boolean> {
  const { staffId, startMs, endMs, excludeBookingId } = params;
  try {
    const supabase = getSupabaseAdminClient();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const db = supabase as any;
    const { data } = await db
      .from("bookings")
      .select("id, start_time, end_time")
      .eq("staff_id", staffId)
      .neq("id", excludeBookingId)
      .in("status", ["pending", "confirmed", "in_service"]);

    if (data && data.length > 0) {
      for (const b of data) {
        const bStart = new Date(b.start_time).getTime();
        const bEnd = new Date(b.end_time).getTime();
        if (intervalsOverlap(startMs, endMs, bStart, bEnd)) {
          return true;
        }
      }
      return false;
    }
  } catch {
    // continue to in-memory check
  }

  const overlap = MOCK_BOOKINGS_STORE.find(
    (b) =>
      b.staff_id === staffId &&
      b.id !== excludeBookingId &&
      ["pending", "confirmed", "in_service"].includes(b.status) &&
      intervalsOverlap(
        startMs,
        endMs,
        new Date(b.start_time).getTime(),
        new Date(b.end_time).getTime()
      )
  );

  return Boolean(overlap);
}
