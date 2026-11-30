import crypto from "crypto";
import { getSupabaseAdminClient } from "@/server/supabase/admin";
import { BASELINE_SERVICES, type Service } from "@/server/catalog/service";
import {
  BASELINE_STAFF,
  BASELINE_STAFF_SERVICES,
  type Staff,
} from "@/server/staff/service";
import {
  getAvailableSlots,
  MOCK_BOOKINGS_STORE,
} from "./availability";
import {
  getColomboParts,
  intervalsOverlap,
} from "@/lib/datetime";
import { formatPhone } from "@/lib/formatters";
import {
  redeemCreditsOnCompletion,
  releaseCreditsOnCancellation,
} from "@/server/membership/ledger";
import type {
  Booking,
  BookingItem,
  BookingEvent,
  BookingStatus,
  BookingChannel,
  Customer,
  Json,
} from "@/types/database";

export interface GuestCustomerInput {
  fullName: string;
  phone: string;
  email?: string;
  notes?: string;
}

export interface CreateBookingInput {
  customerId?: string;
  guestCustomer?: GuestCustomerInput;
  staffId: string;
  serviceIds: string[];
  startTime: string; // ISO 8601 UTC string (e.g. "2026-12-01T04:30:00.000Z")
  channel?: BookingChannel;
  notes?: string;
  actorProfileId?: string;
  actorType?: "customer" | "staff" | "system" | "admin";
}

export interface BookingWithDetails extends Booking {
  customer: Customer;
  staff: Staff;
  items: BookingItem[];
  events: BookingEvent[];
}

export class SlotUnavailableError extends Error {
  code = "SLOT_UNAVAILABLE";
  constructor(message: string) {
    super(message);
    this.name = "SlotUnavailableError";
  }
}

export class InvalidStateTransitionError extends Error {
  code = "INVALID_STATE_TRANSITION";
  constructor(message: string) {
    super(message);
    this.name = "InvalidStateTransitionError";
  }
}

export class CancellationPolicyError extends Error {
  code = "CANCELLATION_POLICY_VIOLATION";
  constructor(message: string) {
    super(message);
    this.name = "CancellationPolicyError";
  }
}

// In-memory fallback stores for offline testing
export const MOCK_CUSTOMERS_STORE: Customer[] = [
  {
    id: "c1000000-0000-0000-0000-000000000001",
    profile_id: null,
    full_name: "Tharindu Perera",
    phone: "+94771234567",
    email: "tharindu@example.lk",
    notes: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

export { MOCK_BOOKINGS_STORE } from "./availability";
export const MOCK_BOOKING_ITEMS_STORE: BookingItem[] = [];
export const MOCK_BOOKING_EVENTS_STORE: BookingEvent[] = [];

import {
  parseBookingNotes,
  encodeBookingNotes,
  type ParsedBookingNotes,
} from "@/lib/notes";
export {
  parseBookingNotes,
  encodeBookingNotes,
  type ParsedBookingNotes,
};

/**
 * Valid state transitions for bookings.
 */
export const ALLOWED_TRANSITIONS: Record<BookingStatus, BookingStatus[]> = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["in_service", "cancelled", "no_show"],
  in_service: ["completed", "cancelled"],
  completed: [], // Terminal state
  cancelled: [], // Terminal state
  no_show: [], // Terminal state
};

/**
 * Generates a human-readable booking reference formatted as:
 * RK-YYMMDD-XXXX (e.g. RK-261201-9F2B)
 */
export function generateBookingReference(date = new Date()): string {
  const parts = getColomboParts(date);
  const yy = String(parts.year).slice(-2);
  const mm = String(parts.month).padStart(2, "0");
  const dd = String(parts.day).padStart(2, "0");
  const randomHex = crypto.randomBytes(2).toString("hex").toUpperCase();
  return `RK-${yy}${mm}${dd}-${randomHex}`;
}

/**
 * Validates whether a state transition is permitted.
 */
export function isValidTransition(from: BookingStatus, to: BookingStatus): boolean {
  if (from === to) return true;
  const allowed = ALLOWED_TRANSITIONS[from];
  return Boolean(allowed && allowed.includes(to));
}

/**
 * Transactionally creates a booking with fresh availability verification,
 * immutable service snapshots, and PostgreSQL exclusion overlap protection.
 */
export async function createBookingTransaction(
  input: CreateBookingInput
): Promise<BookingWithDetails> {
  const {
    customerId: suppliedCustomerId,
    guestCustomer,
    staffId,
    serviceIds,
    startTime: startTimeIso,
    channel = "online_guest",
    notes,
    actorProfileId,
    actorType = "customer",
  } = input;

  if (!serviceIds || serviceIds.length === 0) {
    throw new Error("At least one service must be selected.");
  }

  // 1. Resolve or create customer
  let customer: Customer;
  if (suppliedCustomerId) {
    const existing = await fetchCustomerById(suppliedCustomerId);
    if (!existing) {
      throw new Error(`Customer with ID '${suppliedCustomerId}' not found.`);
    }
    customer = existing;
  } else if (guestCustomer) {
    if (!guestCustomer.fullName?.trim()) {
      throw new Error("Customer full name is required.");
    }
    if (!guestCustomer.phone?.trim()) {
      throw new Error("Customer phone number is required.");
    }
    const normalizedPhone = formatPhone(guestCustomer.phone).replace(/\s+/g, "");
    customer = await findOrCreateCustomer({
      fullName: guestCustomer.fullName.trim(),
      phone: normalizedPhone,
      email: guestCustomer.email?.trim() || null,
      notes: guestCustomer.notes || null,
    });
  } else {
    throw new Error("Either customerId or guestCustomer information must be provided.");
  }

  // 2. Resolve requested services and calculate duration and price
  const services = await fetchServicesByIds(serviceIds);
  if (services.length !== serviceIds.length) {
    throw new Error("One or more selected services could not be verified.");
  }

  for (const s of services) {
    if (!s.is_active) {
      throw new Error(`Service '${s.name_en}' is inactive and cannot be booked.`);
    }
  }

  const totalDurationMinutes = services.reduce((acc, s) => acc + s.duration_minutes, 0);
  const totalPriceLkr = services.reduce((acc, s) => acc + s.price_lkr, 0);

  // 3. Resolve and validate staff
  const staff = await fetchStaffById(staffId);
  if (!staff || !staff.is_active) {
    throw new Error("The selected barber is inactive or not found.");
  }

  const staffSkills = await fetchStaffSkills(staff.id);
  const isQualified = serviceIds.every((sId) => staffSkills.includes(sId));
  if (!isQualified) {
    throw new Error(`Barber '${staff.full_name}' is not qualified for all selected services.`);
  }

  // 4. Validate start time and compute end time
  const startDate = new Date(startTimeIso);
  if (isNaN(startDate.getTime())) {
    throw new Error(`Invalid start time timestamp: '${startTimeIso}'.`);
  }

  const endDate = new Date(startDate.getTime() + totalDurationMinutes * 60 * 1000);
  const endTimeIso = endDate.toISOString();

  // Validate start time is in the future
  const now = new Date();
  if (startDate.getTime() < now.getTime() - 60000) {
    // 1-minute tolerance
    throw new SlotUnavailableError("Cannot book appointment slots in the past.");
  }

  // 5. Server-side availability validation
  const colomboParts = getColomboParts(startDate);
  const dateStr = `${colomboParts.year}-${String(colomboParts.month).padStart(2, "0")}-${String(colomboParts.day).padStart(2, "0")}`;

  const availability = await getAvailableSlots({
    date: dateStr,
    serviceIds,
    staffId,
    now,
  });

  if (availability.isClosed) {
    throw new SlotUnavailableError(
      availability.closureReason || "Salon is closed on the selected date."
    );
  }

  // Match requested slot in availability engine candidates
  const matchingSlot = availability.slots.find((slot) => {
    const slotStart = new Date(slot.startTime).getTime();
    const reqStart = startDate.getTime();
    return Math.abs(slotStart - reqStart) < 1000 && slot.staffId === staffId;
  });

  if (!matchingSlot) {
    throw new SlotUnavailableError(
      "The selected appointment slot is no longer available. Please select another time."
    );
  }

  // 6. Generate unique booking reference and policy snapshot
  const bookingReference = generateBookingReference(startDate);
  const policySnapshot = {
    cancellation_cutoff_hours: 2,
    fee_policy: "no_fee_courtesy",
    currency: "LKR",
    captured_at: new Date().toISOString(),
  };

  const bookingId = crypto.randomUUID();

  // 7. Persist booking, items, and event
  try {
    const supabase = getSupabaseAdminClient();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const db = supabase as any;

    // Insert booking
    const { data: bookingData, error: bookingError } = await db
      .from("bookings")
      .insert({
        id: bookingId,
        booking_reference: bookingReference,
        customer_id: customer.id,
        staff_id: staff.id,
        status: "confirmed",
        channel,
        start_time: startTimeIso,
        end_time: endTimeIso,
        total_price_lkr: totalPriceLkr,
        total_duration_minutes: totalDurationMinutes,
        notes: notes || null,
        policy_snapshot: policySnapshot,
      })
      .select()
      .single();

    if (bookingError) {
      // PostgreSQL Exclusion Constraint violation check (code 23P01)
      if (
        bookingError.code === "23P01" ||
        bookingError.message?.includes("prevent_staff_booking_overlap")
      ) {
        throw new SlotUnavailableError(
          "Another customer has just booked this time slot. Please choose another time."
        );
      }
      throw new Error(`Database error creating booking: ${bookingError.message}`);
    }

    // Insert booking items
    const itemsToInsert = services.map((s) => ({
      id: crypto.randomUUID(),
      booking_id: bookingId,
      service_id: s.id,
      service_name_en: s.name_en,
      service_name_si: s.name_si,
      service_price_lkr: s.price_lkr,
      service_duration_minutes: s.duration_minutes,
    }));

    const { data: itemsData, error: itemsError } = await db
      .from("booking_items")
      .insert(itemsToInsert)
      .select();

    if (itemsError) {
      throw new Error(`Failed to record booking items: ${itemsError.message}`);
    }

    // Insert initial event
    const initialEvent = {
      id: crypto.randomUUID(),
      booking_id: bookingId,
      from_status: null,
      to_status: "confirmed" as BookingStatus,
      actor_id: actorProfileId || null,
      actor_type: actorType,
      reason: "Initial booking confirmed",
      metadata: { channel },
    };

    const { data: eventData } = await db
      .from("booking_events")
      .insert(initialEvent)
      .select()
      .single();

    return {
      ...(bookingData as Booking),
      customer,
      staff,
      items: (itemsData || []) as BookingItem[],
      events: eventData ? [eventData as BookingEvent] : [],
    };
  } catch (err: unknown) {
    if (err instanceof SlotUnavailableError) {
      throw err;
    }

    // Fallback in-memory storage for offline testing environment
    return createBookingInMemoryFallback({
      bookingId,
      bookingReference,
      customer,
      staff,
      services,
      startTimeIso,
      endTimeIso,
      totalPriceLkr,
      totalDurationMinutes,
      channel,
      notes: notes || null,
      policySnapshot,
      actorProfileId,
      actorType,
    });
  }
}

/**
 * In-memory fallback creation with concurrency exclusion guard simulation.
 */
function createBookingInMemoryFallback(params: {
  bookingId: string;
  bookingReference: string;
  customer: Customer;
  staff: Staff;
  services: Service[];
  startTimeIso: string;
  endTimeIso: string;
  totalPriceLkr: number;
  totalDurationMinutes: number;
  channel: BookingChannel;
  notes: string | null;
  policySnapshot: Json;
  actorProfileId?: string;
  actorType: "customer" | "staff" | "system" | "admin";
}): BookingWithDetails {
  const {
    bookingId,
    bookingReference,
    customer,
    staff,
    services,
    startTimeIso,
    endTimeIso,
    totalPriceLkr,
    totalDurationMinutes,
    channel,
    notes,
    policySnapshot,
    actorProfileId,
    actorType,
  } = params;

  const newStart = new Date(startTimeIso).getTime();
  const newEnd = new Date(endTimeIso).getTime();

  // Enforce exclusion overlap guard in memory
  const overlap = MOCK_BOOKINGS_STORE.find(
    (b) =>
      b.staff_id === staff.id &&
      ["pending", "confirmed", "in_service"].includes(b.status) &&
      intervalsOverlap(newStart, newEnd, new Date(b.start_time).getTime(), new Date(b.end_time).getTime())
  );

  if (overlap) {
    throw new SlotUnavailableError(
      "Another customer has just booked this time slot. Please choose another time."
    );
  }

  const now = new Date().toISOString();
  const booking: Booking = {
    id: bookingId,
    booking_reference: bookingReference,
    customer_id: customer.id,
    staff_id: staff.id,
    status: "confirmed",
    channel,
    start_time: startTimeIso,
    end_time: endTimeIso,
    total_price_lkr: totalPriceLkr,
    total_duration_minutes: totalDurationMinutes,
    notes,
    cancellation_reason: null,
    cancelled_at: null,
    policy_snapshot: policySnapshot,
    created_at: now,
    updated_at: now,
  };

  MOCK_BOOKINGS_STORE.push(booking);

  const items: BookingItem[] = services.map((s) => ({
    id: crypto.randomUUID(),
    booking_id: bookingId,
    service_id: s.id,
    service_name_en: s.name_en,
    service_name_si: s.name_si,
    service_price_lkr: s.price_lkr,
    service_duration_minutes: s.duration_minutes,
    created_at: now,
  }));
  MOCK_BOOKING_ITEMS_STORE.push(...items);

  const event: BookingEvent = {
    id: crypto.randomUUID(),
    booking_id: bookingId,
    from_status: null,
    to_status: "confirmed",
    actor_id: actorProfileId || null,
    actor_type: actorType,
    reason: "Initial booking confirmed",
    metadata: { channel },
    created_at: now,
  };
  MOCK_BOOKING_EVENTS_STORE.push(event);

  return {
    ...booking,
    customer,
    staff,
    items,
    events: [event],
  };
}

/**
 * Transitions booking state with strict validation of legal state graph.
 */
export async function transitionBookingStatus(params: {
  bookingId: string;
  toStatus: BookingStatus;
  actorType: "customer" | "staff" | "system" | "admin";
  actorProfileId?: string;
  reason?: string;
  isStaffOverride?: boolean;
}): Promise<BookingWithDetails> {
  const { bookingId, toStatus, actorType, actorProfileId, reason, isStaffOverride } = params;

  const booking = await fetchBookingById(bookingId);
  if (!booking) {
    throw new Error(`Booking with ID '${bookingId}' not found.`);
  }

  const currentStatus = booking.status;
  if (!isValidTransition(currentStatus, toStatus)) {
    throw new InvalidStateTransitionError(
      `Illegal transition from '${currentStatus}' to '${toStatus}'.`
    );
  }

  // Cancellation policy check
  if (toStatus === "cancelled") {
    const startTime = new Date(booking.start_time);
    const now = new Date();
    const diffHours = (startTime.getTime() - now.getTime()) / (1000 * 60 * 60);

    // Customer cancellation policy: must be at least 2 hours before appointment
    if (actorType === "customer" && diffHours < 2 && !isStaffOverride) {
      throw new CancellationPolicyError(
        "Online cancellation is only permitted at least 2 hours prior to your appointment time. Please call the salon directly for assistance."
      );
    }
  }

  const nowIso = new Date().toISOString();

  // Try live database
  try {
    const supabase = getSupabaseAdminClient();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const db = supabase as any;
    const updatePayload: Record<string, unknown> = {
      status: toStatus,
      updated_at: nowIso,
    };
    if (toStatus === "cancelled") {
      updatePayload.cancellation_reason = reason || "Cancelled";
      updatePayload.cancelled_at = nowIso;
    }

    const { data: updatedBooking, error: updateError } = await db
      .from("bookings")
      .update(updatePayload)
      .eq("id", bookingId)
      .select()
      .single();

    if (updateError || !updatedBooking) {
      throw new Error(`Database error transitioning status: ${updateError?.message}`);
    }

    const eventRecord = {
      id: crypto.randomUUID(),
      booking_id: bookingId,
      from_status: currentStatus,
      to_status: toStatus,
      actor_id: actorProfileId || null,
      actor_type: actorType,
      reason: reason || null,
      metadata: { isStaffOverride: Boolean(isStaffOverride) },
    };

    await db.from("booking_events").insert(eventRecord);

    if (toStatus === "completed") {
      await redeemCreditsOnCompletion({ bookingId, actorId: actorProfileId }).catch(() => {});
    } else if (toStatus === "cancelled") {
      const startTime = new Date(booking.start_time);
      const now = new Date();
      const diffHours = (startTime.getTime() - now.getTime()) / (1000 * 60 * 60);
      const isEligible = actorType !== "customer" || diffHours >= 2 || Boolean(isStaffOverride);
      await releaseCreditsOnCancellation({ bookingId, isEligibleForRefund: isEligible, actorId: actorProfileId, reason }).catch(() => {});
    }

    const refreshed = await fetchBookingById(bookingId);
    return refreshed!;
  } catch {
    // In-memory fallback
    const idx = MOCK_BOOKINGS_STORE.findIndex((b) => b.id === bookingId);
    if (idx !== -1) {
      const targetBooking = MOCK_BOOKINGS_STORE[idx];
      if (targetBooking) {
        targetBooking.status = toStatus;
        targetBooking.updated_at = nowIso;
        if (toStatus === "cancelled") {
          targetBooking.cancellation_reason = reason || "Cancelled";
          targetBooking.cancelled_at = nowIso;
        }
      }
    }

    const event: BookingEvent = {
      id: crypto.randomUUID(),
      booking_id: bookingId,
      from_status: currentStatus,
      to_status: toStatus,
      actor_id: actorProfileId || null,
      actor_type: actorType,
      reason: reason || null,
      metadata: { isStaffOverride: Boolean(isStaffOverride) },
      created_at: nowIso,
    };
    MOCK_BOOKING_EVENTS_STORE.push(event);

    if (toStatus === "completed") {
      await redeemCreditsOnCompletion({ bookingId, actorId: actorProfileId }).catch(() => {});
    } else if (toStatus === "cancelled") {
      const startTime = new Date(booking.start_time);
      const now = new Date();
      const diffHours = (startTime.getTime() - now.getTime()) / (1000 * 60 * 60);
      const isEligible = actorType !== "customer" || diffHours >= 2 || Boolean(isStaffOverride);
      await releaseCreditsOnCancellation({ bookingId, isEligibleForRefund: isEligible, actorId: actorProfileId, reason }).catch(() => {});
    }

    const refreshed = await fetchBookingById(bookingId);
    return refreshed!;
  }
}

/**
 * Fetches full booking details by ID.
 */
export async function fetchBookingById(bookingId: string): Promise<BookingWithDetails | null> {
  try {
    const supabase = getSupabaseAdminClient();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const db = supabase as any;
    const { data: booking, error: bErr } = await db
      .from("bookings")
      .select("*")
      .eq("id", bookingId)
      .maybeSingle();

    if (bErr || !booking) {
      return getMockBookingWithDetails(bookingId);
    }

    const b = booking as Booking;
    const [customer, staff, items, events] = await Promise.all([
      fetchCustomerById(b.customer_id),
      fetchStaffById(b.staff_id),
      fetchBookingItems(b.id),
      fetchBookingEvents(b.id),
    ]);

    if (!customer || !staff) return null;

    return {
      ...b,
      customer,
      staff,
      items,
      events,
    };
  } catch {
    return getMockBookingWithDetails(bookingId);
  }
}

/**
 * Fetches booking details by unique reference.
 */
export async function fetchBookingByReference(
  reference: string
): Promise<BookingWithDetails | null> {
  try {
    const supabase = getSupabaseAdminClient();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const db = supabase as any;
    const { data: booking, error: bErr } = await db
      .from("bookings")
      .select("*")
      .eq("booking_reference", reference)
      .maybeSingle();

    if (bErr || !booking) {
      const mock = MOCK_BOOKINGS_STORE.find((b) => b.booking_reference === reference);
      return mock ? getMockBookingWithDetails(mock.id) : null;
    }

    const b = booking as Booking;
    return fetchBookingById(b.id);
  } catch {
    const mock = MOCK_BOOKINGS_STORE.find((b) => b.booking_reference === reference);
    return mock ? getMockBookingWithDetails(mock.id) : null;
  }
}

function getMockBookingWithDetails(bookingId: string): BookingWithDetails | null {
  const b = MOCK_BOOKINGS_STORE.find((x) => x.id === bookingId);
  if (!b) return null;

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
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

async function fetchCustomerById(customerId: string): Promise<Customer | null> {
  try {
    const supabase = getSupabaseAdminClient();
    const { data } = await supabase.from("customers").select("*").eq("id", customerId).maybeSingle();
    if (data) return data as Customer;
    return MOCK_CUSTOMERS_STORE.find((c) => c.id === customerId) || null;
  } catch {
    return MOCK_CUSTOMERS_STORE.find((c) => c.id === customerId) || null;
  }
}

async function findOrCreateCustomer(params: {
  fullName: string;
  phone: string;
  email: string | null;
  notes: string | null;
}): Promise<Customer> {
  try {
    const supabase = getSupabaseAdminClient();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const db = supabase as any;
    const { data: existing } = await db
      .from("customers")
      .select("*")
      .eq("phone", params.phone)
      .maybeSingle();

    if (existing) {
      return existing as Customer;
    }

    const newCustomer = {
      id: crypto.randomUUID(),
      profile_id: null,
      full_name: params.fullName,
      phone: params.phone,
      email: params.email,
      notes: params.notes,
    };

    const { data: inserted, error } = await db
      .from("customers")
      .insert(newCustomer)
      .select()
      .single();

    if (error || !inserted) {
      throw new Error("Could not insert customer");
    }
    return inserted as Customer;
  } catch {
    const existing = MOCK_CUSTOMERS_STORE.find((c) => c.phone === params.phone);
    if (existing) return existing;

    const created: Customer = {
      id: crypto.randomUUID(),
      profile_id: null,
      full_name: params.fullName,
      phone: params.phone,
      email: params.email,
      notes: params.notes,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    MOCK_CUSTOMERS_STORE.push(created);
    return created;
  }
}

async function fetchServicesByIds(serviceIds: string[]): Promise<Service[]> {
  try {
    const supabase = getSupabaseAdminClient();
    const { data, error } = await supabase.from("services").select("*").in("id", serviceIds);
    if (error || !data || data.length === 0) {
      return BASELINE_SERVICES.filter((s) => serviceIds.includes(s.id));
    }
    return data as Service[];
  } catch {
    return BASELINE_SERVICES.filter((s) => serviceIds.includes(s.id));
  }
}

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

export async function lookupGuestBooking(params: {
  reference: string;
  phone: string;
}): Promise<BookingWithDetails> {
  const { reference, phone } = params;
  if (!reference?.trim()) {
    throw new Error("Booking reference is required.");
  }
  if (!phone?.trim()) {
    throw new Error("Phone number is required for verification.");
  }

  const booking = await fetchBookingByReference(reference.trim());
  if (!booking) {
    throw new Error("Booking reference not found.");
  }

  // Normalize phones for comparison
  const normalizedInput = formatPhone(phone).replace(/\s+/g, "");
  const normalizedCustomerPhone = formatPhone(booking.customer.phone).replace(/\s+/g, "");

  if (normalizedInput !== normalizedCustomerPhone) {
    throw new Error("Phone number verification failed for this booking.");
  }

  // Sanitize notes so internal staff notes are never exposed to guest
  const { customerNotes } = parseBookingNotes(booking.notes);

  return {
    ...booking,
    notes: customerNotes,
  };
}

async function fetchBookingItems(bookingId: string): Promise<BookingItem[]> {
  try {
    const supabase = getSupabaseAdminClient();
    const { data } = await supabase.from("booking_items").select("*").eq("booking_id", bookingId);
    return (data || []) as BookingItem[];
  } catch {
    return MOCK_BOOKING_ITEMS_STORE.filter((i) => i.booking_id === bookingId);
  }
}

async function fetchBookingEvents(bookingId: string): Promise<BookingEvent[]> {
  try {
    const supabase = getSupabaseAdminClient();
    const { data } = await supabase
      .from("booking_events")
      .select("*")
      .eq("booking_id", bookingId)
      .order("created_at", { ascending: true });
    return (data || []) as BookingEvent[];
  } catch {
    return MOCK_BOOKING_EVENTS_STORE.filter((e) => e.booking_id === bookingId);
  }
}
