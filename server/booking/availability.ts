import { getSupabaseAdminClient } from "@/server/supabase/admin";
import { BASELINE_SERVICES, type Service } from "@/server/catalog/service";
import {
  BASELINE_STAFF,
  BASELINE_STAFF_SERVICES,
  BASELINE_BUSINESS_HOURS,
  type Staff,
  type BusinessHour,
  type StaffSchedule,
  type StaffBreak,
  type BusinessClosure,
} from "@/server/staff/service";
import {
  getDayOfWeekForDateString,
  colomboTimeToUtcDate,
  timeStringToMinutes,
  minutesToTimeString,
  intervalsOverlap,
  toUtcIsoString,
  getColomboParts,
  getColomboTodayDateString,
} from "@/lib/datetime";
import { formatTime } from "@/lib/formatters";
import type { Booking } from "@/types/database";

export interface GetAvailableSlotsParams {
  date: string; // YYYY-MM-DD in Asia/Colombo
  serviceIds: string[];
  staffId?: string; // Optional: specific barber UUID, or undefined for any qualified barber
  slotIntervalMinutes?: number; // Default 30 mins
  now?: Date; // Optional injected current instant for testing
}

export interface AvailableSlot {
  startTime: string; // ISO 8601 UTC string (e.g. "2026-12-01T04:30:00.000Z")
  endTime: string; // ISO 8601 UTC string (e.g. "2026-12-01T05:15:00.000Z")
  displayTimeEn: string; // "10:00 AM - 10:45 AM"
  displayTimeSi: string; // "පෙ.ව. 10:00 - පෙ.ව. 10:45"
  staffId: string;
  staffName: string;
  durationMinutes: number;
  bufferMinutes: number;
}

export interface AvailabilityResult {
  date: string;
  isClosed: boolean;
  closureReason?: string;
  totalDurationMinutes: number;
  totalPriceLkr: number;
  bufferMinutes: number;
  slots: AvailableSlot[];
  suggestedDates?: string[];
}

// Fallback staff shifts for offline / mock testing
export const BASELINE_STAFF_SCHEDULES: Record<string, StaffSchedule[]> = {
  // Kasun: Tue-Sun 09:00 - 18:00, Mon off
  "b1000000-0000-0000-0000-000000000001": [0, 2, 3, 4, 5, 6].map((day) => ({
    id: `sched-k-${day}`,
    staff_id: "b1000000-0000-0000-0000-000000000001",
    day_of_week: day,
    shift_start: "09:00:00",
    shift_end: "18:00:00",
    is_day_off: false,
    created_at: "",
  })),
  // Dinuka: Tue-Sun 11:00 - 20:00, Mon off
  "b1000000-0000-0000-0000-000000000002": [0, 2, 3, 4, 5, 6].map((day) => ({
    id: `sched-d-${day}`,
    staff_id: "b1000000-0000-0000-0000-000000000002",
    day_of_week: day,
    shift_start: "11:00:00",
    shift_end: "20:00:00",
    is_day_off: false,
    created_at: "",
  })),
  // Nuwan: Wed-Mon 09:00 - 18:00, Tue off
  "b1000000-0000-0000-0000-000000000003": [0, 1, 3, 4, 5, 6].map((day) => ({
    id: `sched-n-${day}`,
    staff_id: "b1000000-0000-0000-0000-000000000003",
    day_of_week: day,
    shift_start: "09:00:00",
    shift_end: "18:00:00",
    is_day_off: false,
    created_at: "",
  })),
};

// Fallback breaks
export const BASELINE_STAFF_BREAKS: Record<string, StaffBreak[]> = {
  "b1000000-0000-0000-0000-000000000001": [
    {
      id: "brk-k-1",
      staff_id: "b1000000-0000-0000-0000-000000000001",
      break_name: "Lunch Break",
      start_time: "13:00:00",
      end_time: "14:00:00",
      day_of_week: null,
      specific_date: null,
      created_at: "",
    },
  ],
  "b1000000-0000-0000-0000-000000000002": [
    {
      id: "brk-d-1",
      staff_id: "b1000000-0000-0000-0000-000000000002",
      break_name: "Afternoon Rest",
      start_time: "15:00:00",
      end_time: "16:00:00",
      day_of_week: null,
      specific_date: null,
      created_at: "",
    },
  ],
  "b1000000-0000-0000-0000-000000000003": [
    {
      id: "brk-n-1",
      staff_id: "b1000000-0000-0000-0000-000000000003",
      break_name: "Lunch Break",
      start_time: "13:00:00",
      end_time: "14:00:00",
      day_of_week: null,
      specific_date: null,
      created_at: "",
    },
  ],
};

// In-memory bookings for fallback offline tests
export const MOCK_BOOKINGS_STORE: Booking[] = [];

/**
 * Calculates available appointment slots on a given calendar date in Asia/Colombo.
 */
export async function getAvailableSlots(
  params: GetAvailableSlotsParams
): Promise<AvailabilityResult> {
  const { date, serviceIds, staffId, slotIntervalMinutes = 30, now = new Date() } = params;

  // 1. Validate date format YYYY-MM-DD
  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  if (!dateRegex.test(date)) {
    throw new Error(`Invalid date format '${date}'. Expected 'YYYY-MM-DD'.`);
  }

  if (!serviceIds || serviceIds.length === 0) {
    throw new Error("At least one service ID must be specified.");
  }

  // 2. Resolve requested services
  const services = await fetchServicesByIds(serviceIds);
  if (services.length !== serviceIds.length) {
    const foundIds = new Set(services.map((s) => s.id));
    const missing = serviceIds.filter((id) => !foundIds.has(id));
    throw new Error(`One or more requested services were not found: ${missing.join(", ")}`);
  }

  for (const s of services) {
    if (!s.is_active) {
      throw new Error(`Service '${s.name_en}' is currently inactive and cannot be booked.`);
    }
  }

  const totalDurationMinutes = services.reduce((acc, s) => acc + s.duration_minutes, 0);
  const totalPriceLkr = services.reduce((acc, s) => acc + s.price_lkr, 0);
  const bufferMinutes = Math.max(...services.map((s) => s.buffer_minutes || 0), 0);

  // 3. Check for business closures (holidays/special closures)
  const closures = await fetchBusinessClosures(date);
  if (closures.length > 0 && closures[0]) {
    return {
      date,
      isClosed: true,
      closureReason: closures[0].reason || closures[0].title,
      totalDurationMinutes,
      totalPriceLkr,
      bufferMinutes,
      slots: [],
      suggestedDates: getNextDays(date, 3),
    };
  }

  // 4. Check business hours for this day of week
  const dayOfWeek = getDayOfWeekForDateString(date);
  const businessHour = await fetchBusinessHourForDay(dayOfWeek);

  if (!businessHour || businessHour.is_closed) {
    return {
      date,
      isClosed: true,
      closureReason: "Salon is closed on this day",
      totalDurationMinutes,
      totalPriceLkr,
      bufferMinutes,
      slots: [],
      suggestedDates: getNextDays(date, 3),
    };
  }

  // 5. Identify candidate barbers
  const qualifiedStaff = await fetchQualifiedStaff(serviceIds, staffId);
  if (qualifiedStaff.length === 0) {
    return {
      date,
      isClosed: false,
      closureReason: staffId
        ? "Selected barber is not available or does not perform all requested services"
        : "No barber available for the requested service combination",
      totalDurationMinutes,
      totalPriceLkr,
      bufferMinutes,
      slots: [],
    };
  }

  const salonOpenMin = timeStringToMinutes(businessHour.open_time);
  const salonCloseMin = timeStringToMinutes(businessHour.close_time);

  // Current Colombo time check for same-day bookings
  const todayColombo = getColomboTodayDateString(now);
  const isToday = date === todayColombo;
  const colomboNowParts = getColomboParts(now);
  const currentColomboMin = colomboNowParts.hours * 60 + colomboNowParts.minutes;
  // Require at least a 15-minute advance notice for same-day bookings
  const minimumBookingMin = currentColomboMin + 15;

  const candidateSlots: AvailableSlot[] = [];

  // 6. Generate candidate slots across qualified staff
  for (const staff of qualifiedStaff) {
    const schedule = await fetchStaffScheduleForDay(staff.id, dayOfWeek);
    if (!schedule || schedule.is_day_off) {
      continue;
    }

    const shiftStartMin = timeStringToMinutes(schedule.shift_start);
    const shiftEndMin = timeStringToMinutes(schedule.shift_end);

    // Bounded working window for staff on this day
    const windowStartMin = Math.max(salonOpenMin, shiftStartMin);
    const windowEndMin = Math.min(salonCloseMin, shiftEndMin);

    if (windowEndMin <= windowStartMin) {
      continue;
    }

    // Breaks for this staff
    const breaks = await fetchStaffBreaks(staff.id, dayOfWeek, date);
    const breakRanges = breaks.map((b) => ({
      start: timeStringToMinutes(b.start_time),
      end: timeStringToMinutes(b.end_time),
    }));

    // Existing active bookings for this staff on this day
    const existingBookings = await fetchStaffBookingsForDate(staff.id, date);
    const bookingRanges = existingBookings.map((b) => {
      const startParts = getColomboParts(new Date(b.start_time));
      const endParts = getColomboParts(new Date(b.end_time));
      return {
        start: startParts.hours * 60 + startParts.minutes,
        end: endParts.hours * 60 + endParts.minutes,
      };
    });

    // Step across window in slotIntervalMinutes increments
    for (
      let slotStartMin = windowStartMin;
      slotStartMin + totalDurationMinutes <= windowEndMin;
      slotStartMin += slotIntervalMinutes
    ) {
      const slotEndMin = slotStartMin + totalDurationMinutes;
      const slotBlockedEndMin = slotEndMin + bufferMinutes;

      // Must complete within working window
      if (slotBlockedEndMin > windowEndMin && slotEndMin > windowEndMin) {
        continue;
      }

      // Check same-day past-time cutoff
      if (isToday && slotStartMin < minimumBookingMin) {
        continue;
      }

      // Check break overlaps
      const overlapsBreak = breakRanges.some((br) =>
        intervalsOverlap(slotStartMin, slotBlockedEndMin, br.start, br.end)
      );
      if (overlapsBreak) {
        continue;
      }

      // Check existing booking overlaps
      const overlapsBooking = bookingRanges.some((bk) =>
        intervalsOverlap(slotStartMin, slotBlockedEndMin, bk.start, bk.end)
      );
      if (overlapsBooking) {
        continue;
      }

      // Valid slot! Convert to UTC dates and Colombo formatted strings
      const startUtcDate = colomboTimeToUtcDate(date, minutesToTimeString(slotStartMin));
      const endUtcDate = colomboTimeToUtcDate(date, minutesToTimeString(slotEndMin));

      const displayTimeEn = `${formatTime(startUtcDate, "en")} - ${formatTime(endUtcDate, "en")}`;
      const displayTimeSi = `${formatTime(startUtcDate, "si")} - ${formatTime(endUtcDate, "si")}`;

      candidateSlots.push({
        startTime: toUtcIsoString(startUtcDate),
        endTime: toUtcIsoString(endUtcDate),
        displayTimeEn,
        displayTimeSi,
        staffId: staff.id,
        staffName: staff.nickname || staff.full_name,
        durationMinutes: totalDurationMinutes,
        bufferMinutes,
      });
    }
  }

  // Deduplicate/sort slots chronologically
  candidateSlots.sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());

  return {
    date,
    isClosed: false,
    totalDurationMinutes,
    totalPriceLkr,
    bufferMinutes,
    slots: candidateSlots,
    suggestedDates: candidateSlots.length === 0 ? getNextDays(date, 3) : undefined,
  };
}

/**
 * Returns a list of next N consecutive dates in YYYY-MM-DD.
 */
function getNextDays(dateStr: string, count: number): string[] {
  const dates: string[] = [];
  const parts = dateStr.split("-").map(Number);
  const y = parts[0] || 2026;
  const m = parts[1] || 1;
  const d = parts[2] || 1;
  const base = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));

  for (let i = 1; i <= count; i++) {
    const next = new Date(base.getTime() + i * 24 * 60 * 60 * 1000);
    const yr = next.getUTCFullYear();
    const mo = String(next.getUTCMonth() + 1).padStart(2, "0");
    const day = String(next.getUTCDate()).padStart(2, "0");
    dates.push(`${yr}-${mo}-${day}`);
  }
  return dates;
}

// ---------------------------------------------------------------------------
// Database / Fallback fetchers
// ---------------------------------------------------------------------------

async function fetchServicesByIds(serviceIds: string[]): Promise<Service[]> {
  try {
    const supabase = getSupabaseAdminClient();
    const { data, error } = await supabase
      .from("services")
      .select("*")
      .in("id", serviceIds);

    if (error || !data || data.length === 0) {
      return BASELINE_SERVICES.filter((s) => serviceIds.includes(s.id));
    }
    return data as Service[];
  } catch {
    return BASELINE_SERVICES.filter((s) => serviceIds.includes(s.id));
  }
}

async function fetchBusinessClosures(dateStr: string): Promise<BusinessClosure[]> {
  try {
    const supabase = getSupabaseAdminClient();
    const { data, error } = await supabase
      .from("business_closures")
      .select("*")
      .lte("start_date", dateStr)
      .gte("end_date", dateStr);

    if (error || !data) return [];
    return data as BusinessClosure[];
  } catch {
    return [];
  }
}

async function fetchBusinessHourForDay(dayOfWeek: number): Promise<BusinessHour | null> {
  try {
    const supabase = getSupabaseAdminClient();
    const { data, error } = await supabase
      .from("business_hours")
      .select("*")
      .eq("day_of_week", dayOfWeek)
      .maybeSingle();

    if (error || !data) {
      return BASELINE_BUSINESS_HOURS.find((bh) => bh.day_of_week === dayOfWeek) || null;
    }
    return data as BusinessHour;
  } catch {
    return BASELINE_BUSINESS_HOURS.find((bh) => bh.day_of_week === dayOfWeek) || null;
  }
}

async function fetchQualifiedStaff(
  serviceIds: string[],
  staffId?: string
): Promise<Staff[]> {
  let activeStaff: Staff[] = [];
  try {
    const supabase = getSupabaseAdminClient();
    let query = supabase.from("staff").select("*").eq("is_active", true);
    if (staffId) {
      query = query.eq("id", staffId);
    }
    const { data, error } = await query;
    if (error || !data || data.length === 0) {
      activeStaff = staffId
        ? BASELINE_STAFF.filter((s) => s.id === staffId && s.is_active)
        : BASELINE_STAFF.filter((s) => s.is_active);
    } else {
      activeStaff = data as Staff[];
    }
  } catch {
    activeStaff = staffId
      ? BASELINE_STAFF.filter((s) => s.id === staffId && s.is_active)
      : BASELINE_STAFF.filter((s) => s.is_active);
  }

  // Filter staff by skill mapping: must possess ALL requested services
  const qualified: Staff[] = [];
  for (const staff of activeStaff) {
    const skills = await fetchStaffSkills(staff.id);
    const hasAll = serviceIds.every((sId) => skills.includes(sId));
    if (hasAll) {
      qualified.push(staff);
    }
  }
  return qualified;
}

async function fetchStaffSkills(staffId: string): Promise<string[]> {
  try {
    const supabase = getSupabaseAdminClient();
    const { data, error } = await supabase
      .from("staff_services")
      .select("service_id")
      .eq("staff_id", staffId);

    if (error || !data || data.length === 0) {
      return BASELINE_STAFF_SERVICES[staffId] || [];
    }
    return data.map((d: { service_id: string }) => d.service_id);
  } catch {
    return BASELINE_STAFF_SERVICES[staffId] || [];
  }
}

async function fetchStaffScheduleForDay(
  staffId: string,
  dayOfWeek: number
): Promise<StaffSchedule | null> {
  try {
    const supabase = getSupabaseAdminClient();
    const { data, error } = await supabase
      .from("staff_schedules")
      .select("*")
      .eq("staff_id", staffId)
      .eq("day_of_week", dayOfWeek)
      .maybeSingle();

    if (error || !data) {
      const baseline = BASELINE_STAFF_SCHEDULES[staffId] || [];
      return baseline.find((s) => s.day_of_week === dayOfWeek) || null;
    }
    return data as StaffSchedule;
  } catch {
    const baseline = BASELINE_STAFF_SCHEDULES[staffId] || [];
    return baseline.find((s) => s.day_of_week === dayOfWeek) || null;
  }
}

async function fetchStaffBreaks(
  staffId: string,
  dayOfWeek: number,
  dateStr: string
): Promise<StaffBreak[]> {
  try {
    const supabase = getSupabaseAdminClient();
    const { data, error } = await supabase
      .from("staff_breaks")
      .select("*")
      .eq("staff_id", staffId)
      .or(`day_of_week.eq.${dayOfWeek},specific_date.eq.${dateStr}`);

    if (error || !data || data.length === 0) {
      const baseline = BASELINE_STAFF_BREAKS[staffId] || [];
      return baseline.filter(
        (b) =>
          b.day_of_week === dayOfWeek ||
          b.specific_date === dateStr ||
          (b.day_of_week === null && b.specific_date === null)
      );
    }
    return data as StaffBreak[];
  } catch {
    const baseline = BASELINE_STAFF_BREAKS[staffId] || [];
    return baseline.filter(
      (b) =>
        b.day_of_week === dayOfWeek ||
        b.specific_date === dateStr ||
        (b.day_of_week === null && b.specific_date === null)
    );
  }
}

async function fetchStaffBookingsForDate(
  staffId: string,
  dateStr: string
): Promise<Booking[]> {
  // Day start and end in UTC for Colombo date
  const dayStartUtc = colomboTimeToUtcDate(dateStr, "00:00:00").toISOString();
  const dayEndUtc = colomboTimeToUtcDate(dateStr, "23:59:59").toISOString();

  try {
    const supabase = getSupabaseAdminClient();
    const { data, error } = await supabase
      .from("bookings")
      .select("*")
      .eq("staff_id", staffId)
      .in("status", ["pending", "confirmed", "in_service"])
      .lt("start_time", dayEndUtc)
      .gt("end_time", dayStartUtc);

    if (error || !data) {
      return MOCK_BOOKINGS_STORE.filter(
        (b) =>
          b.staff_id === staffId &&
          ["pending", "confirmed", "in_service"].includes(b.status) &&
          b.start_time < dayEndUtc &&
          b.end_time > dayStartUtc
      );
    }
    return data as Booking[];
  } catch {
    return MOCK_BOOKINGS_STORE.filter(
      (b) =>
        b.staff_id === staffId &&
        ["pending", "confirmed", "in_service"].includes(b.status) &&
        b.start_time < dayEndUtc &&
        b.end_time > dayStartUtc
    );
  }
}
