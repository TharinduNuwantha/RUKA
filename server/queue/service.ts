import crypto from "crypto";
import { BASELINE_SERVICES } from "@/server/catalog/service";
import { BASELINE_STAFF, BASELINE_STAFF_SERVICES } from "@/server/staff/service";
import { MOCK_BOOKINGS_STORE } from "@/server/booking/availability";
import { getColomboParts, intervalsOverlap } from "@/lib/datetime";
import { normalizePhoneNumber } from "@/lib/formatters";
import type {
  QueueConfig,
  WalkinQueueEntry,
  WalkinQueueEvent,
  QueueEntryStatus,
  Json,
} from "@/types/database";

export class QueueDisabledError extends Error {
  code = "QUEUE_DISABLED";
  constructor(message: string) {
    super(message);
    this.name = "QueueDisabledError";
  }
}

export class QueueFullError extends Error {
  code = "QUEUE_FULL";
  constructor(message: string) {
    super(message);
    this.name = "QueueFullError";
  }
}

export class InvalidQrTokenError extends Error {
  code = "INVALID_QR_TOKEN";
  constructor(message: string) {
    super(message);
    this.name = "InvalidQrTokenError";
  }
}

export class RateLimitExceededError extends Error {
  code = "RATE_LIMIT_EXCEEDED";
  constructor(message: string) {
    super(message);
    this.name = "RateLimitExceededError";
  }
}

export class DuplicateQueueJoinError extends Error {
  code = "DUPLICATE_QUEUE_JOIN";
  constructor(message: string) {
    super(message);
    this.name = "DuplicateQueueJoinError";
  }
}

export class AppointmentPriorityConflictError extends Error {
  code = "APPOINTMENT_PRIORITY_CONFLICT";
  constructor(message: string) {
    super(message);
    this.name = "AppointmentPriorityConflictError";
  }
}

export interface JoinQueueInput {
  qrToken?: string;
  isStaffWalkin?: boolean;
  customerName: string;
  customerPhone: string;
  serviceId: string;
  preferredStaffId?: string | null;
  notes?: string;
  clientIp?: string;
  now?: Date;
  bypassHoursCheck?: boolean;
}

export interface PublicQueueBoardItem {
  id: string;
  tokenNumber: string;
  displayLabel: string; // First name + last initial, never full phone or private data
  serviceName: string;
  status: QueueEntryStatus;
  position: number;
  estimatedWaitMinutes: number | null;
  assignedBarberName: string | null;
  joinedAt: string;
}

export interface AdminQueueEntryWithEvents extends WalkinQueueEntry {
  events: WalkinQueueEvent[];
  assignedBarberName: string | null;
  preferredBarberName: string | null;
  appointmentConflictWarning: string | null;
}

// In-memory stores for fast server/test operation
export let memoryQueueConfig: QueueConfig = {
  id: "qcfg_default_001",
  is_enabled: true,
  is_paused: false,
  max_queue_size: 15,
  qr_token: "RKQ-8F2A9C4E1B7D",
  open_time: "09:00",
  close_time: "20:00",
  eligible_service_ids: [] as unknown as Json,
  eligible_staff_ids: [] as unknown as Json,
  updated_at: new Date().toISOString(),
};

export const memoryQueueEntries: WalkinQueueEntry[] = [];
export const memoryQueueEvents: WalkinQueueEvent[] = [];
const joinRateLimitMap = new Map<string, number[]>();

export function resetMemoryQueueForTesting(): void {
  memoryQueueConfig = {
    id: "qcfg_default_001",
    is_enabled: true,
    is_paused: false,
    max_queue_size: 15,
    qr_token: "RKQ-8F2A9C4E1B7D",
    open_time: "09:00",
    close_time: "20:00",
    eligible_service_ids: [] as unknown as Json,
    eligible_staff_ids: [] as unknown as Json,
    updated_at: new Date().toISOString(),
  };
  memoryQueueEntries.length = 0;
  memoryQueueEvents.length = 0;
  joinRateLimitMap.clear();
}

function staffHasSkill(staffId: string, serviceId: string): boolean {
  const skills = BASELINE_STAFF_SERVICES[staffId];
  return Array.isArray(skills) ? skills.includes(serviceId) : false;
}

function getStaffDisplayName(staff: { nickname: string | null; full_name: string }): string {
  return staff.nickname || staff.full_name;
}

function getColomboDateStr(date = new Date()): string {
  const parts = getColomboParts(date);
  return `${parts.year}-${String(parts.month).padStart(2, "0")}-${String(parts.day).padStart(2, "0")}`;
}

function formatPublicDisplayLabel(fullName: string): string {
  const trimmed = fullName.trim();
  if (!trimmed) return "Guest";
  const parts = trimmed.split(/\s+/);
  if (parts.length === 1) return parts[0]!;
  const lastInitial = parts[parts.length - 1]![0]?.toUpperCase() || "";
  return `${parts[0]} ${lastInitial}.`;
}

/**
 * Generates a non-guessable QR token for the salon walk-in poster.
 */
export function generateQrToken(): string {
  return `RKQ-${crypto.randomBytes(6).toString("hex").toUpperCase()}`;
}

/**
 * Returns current queue configuration.
 */
export async function getQueueConfig(): Promise<QueueConfig> {
  return { ...memoryQueueConfig };
}

/**
 * Updates queue configuration (enabled/paused, capacity, hours, eligibility).
 */
export async function updateQueueConfig(
  updates: Partial<{
    is_enabled: boolean;
    is_paused: boolean;
    max_queue_size: number;
    open_time: string;
    close_time: string;
    eligible_service_ids: string[];
    eligible_staff_ids: string[];
  }>
): Promise<QueueConfig> {
  if (updates.max_queue_size !== undefined && updates.max_queue_size <= 0) {
    throw new Error("max_queue_size must be a positive integer.");
  }

  memoryQueueConfig = {
    ...memoryQueueConfig,
    ...(updates.is_enabled !== undefined ? { is_enabled: updates.is_enabled } : {}),
    ...(updates.is_paused !== undefined ? { is_paused: updates.is_paused } : {}),
    ...(updates.max_queue_size !== undefined ? { max_queue_size: updates.max_queue_size } : {}),
    ...(updates.open_time !== undefined ? { open_time: updates.open_time } : {}),
    ...(updates.close_time !== undefined ? { close_time: updates.close_time } : {}),
    ...(updates.eligible_service_ids !== undefined
      ? { eligible_service_ids: updates.eligible_service_ids as unknown as Json }
      : {}),
    ...(updates.eligible_staff_ids !== undefined
      ? { eligible_staff_ids: updates.eligible_staff_ids as unknown as Json }
      : {}),
    updated_at: new Date().toISOString(),
  };

  return { ...memoryQueueConfig };
}

/**
 * Rotates the QR token, invalidating older printed/shared links.
 */
export async function rotateQueueQrToken(): Promise<QueueConfig> {
  memoryQueueConfig = {
    ...memoryQueueConfig,
    qr_token: generateQrToken(),
    updated_at: new Date().toISOString(),
  };
  return { ...memoryQueueConfig };
}

/**
 * Checks if a barber has a protected confirmed/in_service appointment
 * overlapping [startTime, endTime]. Appointments always retain priority.
 */
export function checkAppointmentOverlapForStaff(
  staffId: string,
  startTime: Date,
  endTime: Date
): { hasConflict: boolean; bookingReference?: string; startTime?: string } {
  const activeBookings = MOCK_BOOKINGS_STORE.filter(
    (b) =>
      b.staff_id === staffId &&
      (b.status === "confirmed" || b.status === "in_service" || b.status === "pending")
  );

  for (const b of activeBookings) {
    const bStart = new Date(b.start_time);
    const bEnd = new Date(b.end_time);
    if (intervalsOverlap(startTime.getTime(), endTime.getTime(), bStart.getTime(), bEnd.getTime())) {
      return {
        hasConflict: true,
        bookingReference: b.booking_reference,
        startTime: b.start_time,
      };
    }
  }

  return { hasConflict: false };
}

/**
 * Computes a conservative wait estimate in minutes, or returns null
 * ("estimate unavailable") when capacity or barber availability is uncertain.
 */
function calculateConservativeWaitEstimate(
  waitingCountAhead: number,
  serviceDurationMinutes: number,
  preferredStaffId: string | null,
  now: Date
): number | null {
  const eligibleStaff = preferredStaffId
    ? BASELINE_STAFF.filter((s) => s.id === preferredStaffId && s.is_active)
    : BASELINE_STAFF.filter((s) => s.is_active);

  if (eligibleStaff.length === 0) {
    return null;
  }

  // Check if all eligible barbers are currently blocked by upcoming appointments
  const checkEnd = new Date(now.getTime() + serviceDurationMinutes * 60_000);
  const freeStaffCount = eligibleStaff.filter(
    (s) => !checkAppointmentOverlapForStaff(s.id, now, checkEnd).hasConflict
  ).length;

  // If no barbers are currently free from appointments, return null ("estimate unavailable")
  // rather than fabricating a guess.
  if (freeStaffCount === 0) {
    return null;
  }

  const avgDuration = Math.max(15, serviceDurationMinutes);
  return Math.round(((waitingCountAhead + 1) * avgDuration) / freeStaffCount);
}

/**
 * Joins the walk-in queue with QR token validation, rate limiting,
 * capacity enforcement, duplicate guard, and appointment coordination.
 */
export async function joinWalkinQueue(input: JoinQueueInput): Promise<WalkinQueueEntry> {
  const now = input.now || new Date();
  const cfg = memoryQueueConfig;

  // 1. Enabled & Paused check
  if (!cfg.is_enabled) {
    throw new QueueDisabledError("The walk-in queue is currently disabled.");
  }
  if (cfg.is_paused) {
    throw new QueueDisabledError("The walk-in queue is temporarily paused by reception.");
  }

  // 2. QR Token & Rate-limit check for customer self-joins
  if (!input.isStaffWalkin) {
    if (!input.qrToken || input.qrToken !== cfg.qr_token) {
      throw new InvalidQrTokenError("Invalid or expired walk-in QR token.");
    }

    const rateKey = input.clientIp || "anonymous";
    const windowMs = 60_000;
    const recentTimestamps = (joinRateLimitMap.get(rateKey) || []).filter(
      (ts) => now.getTime() - ts < windowMs
    );
    if (recentTimestamps.length >= 5) {
      throw new RateLimitExceededError(
        "Too many queue join requests. Please wait a minute before trying again."
      );
    }
    recentTimestamps.push(now.getTime());
    joinRateLimitMap.set(rateKey, recentTimestamps);
  }

  // 3. Operating window check (Asia/Colombo)
  if (!input.bypassHoursCheck) {
    const parts = getColomboParts(now);
    const currentHm = `${String(parts.hours).padStart(2, "0")}:${String(parts.minutes).padStart(2, "0")}`;
    if (currentHm < cfg.open_time || currentHm > cfg.close_time) {
      throw new QueueDisabledError(
        `Walk-in queue is only open between ${cfg.open_time} and ${cfg.close_time} (Colombo time).`
      );
    }
  }

  // 4. Normalize phone & validate customer input
  if (!input.customerName || input.customerName.trim().length < 2) {
    throw new Error("Customer name is required.");
  }
  const normalizedPhone = normalizePhoneNumber(input.customerPhone);
  if (!normalizedPhone) {
    throw new Error("A valid Sri Lankan mobile number is required.");
  }

  // 5. Service & Staff Eligibility check
  const service = BASELINE_SERVICES.find((s) => s.id === input.serviceId && s.is_active);
  if (!service) {
    throw new Error("Selected service is not available.");
  }

  const eligibleServiceIds = Array.isArray(cfg.eligible_service_ids)
    ? (cfg.eligible_service_ids as string[])
    : [];
  if (eligibleServiceIds.length > 0 && !eligibleServiceIds.includes(service.id)) {
    throw new Error("Selected service is not eligible for the walk-in queue.");
  }

  const preferredStaffId: string | null = input.preferredStaffId || null;
  if (preferredStaffId) {
    const staff = BASELINE_STAFF.find((s) => s.id === preferredStaffId && s.is_active);
    if (!staff) {
      throw new Error("Selected barber is unavailable.");
    }
    const eligibleStaffIds = Array.isArray(cfg.eligible_staff_ids)
      ? (cfg.eligible_staff_ids as string[])
      : [];
    if (eligibleStaffIds.length > 0 && !eligibleStaffIds.includes(staff.id)) {
      throw new Error("Selected barber is not participating in the walk-in queue.");
    }
    if (!staffHasSkill(staff.id, service.id)) {
      throw new Error("Selected barber does not perform this service.");
    }
  }

  const todayStr = getColomboDateStr(now);

  // 6. Duplicate active join guard
  const duplicate = memoryQueueEntries.find(
    (e) =>
      e.queue_date === todayStr &&
      e.customer_phone === normalizedPhone &&
      (e.status === "waiting" || e.status === "called" || e.status === "serving")
  );
  if (duplicate) {
    throw new DuplicateQueueJoinError(
      `You already have an active queue ticket (${duplicate.token_number}).`
    );
  }

  // 7. Capacity check
  const activeToday = memoryQueueEntries.filter(
    (e) => e.queue_date === todayStr && (e.status === "waiting" || e.status === "called")
  );
  if (activeToday.length >= cfg.max_queue_size) {
    throw new QueueFullError("The walk-in queue is currently at full capacity.");
  }

  // 8. Generate sequential token and position
  const todayTotalCount = memoryQueueEntries.filter((e) => e.queue_date === todayStr).length;
  const tokenNumber = `Q-${String(todayTotalCount + 1).padStart(3, "0")}`;
  const position = activeToday.length + 1;
  const checkInToken = `CHK-${crypto.randomBytes(6).toString("hex").toUpperCase()}`;

  const estimatedWaitMinutes = calculateConservativeWaitEstimate(
    activeToday.length,
    service.duration_minutes,
    preferredStaffId,
    now
  );

  const entryId = `qent_${crypto.randomBytes(8).toString("hex")}`;
  const nowIso = now.toISOString();

  const entry: WalkinQueueEntry = {
    id: entryId,
    queue_date: todayStr,
    token_number: tokenNumber,
    position,
    customer_id: null,
    customer_name: input.customerName.trim(),
    customer_phone: normalizedPhone,
    service_id: service.id,
    service_name_en: service.name_en,
    preferred_staff_id: preferredStaffId,
    assigned_staff_id: null,
    status: "waiting",
    estimated_wait_minutes: estimatedWaitMinutes,
    check_in_token: checkInToken,
    notes: input.notes?.trim() || null,
    joined_at: nowIso,
    called_at: null,
    serving_at: null,
    completed_at: null,
    updated_at: nowIso,
  };

  memoryQueueEntries.push(entry);

  memoryQueueEvents.push({
    id: `qevt_${crypto.randomBytes(6).toString("hex")}`,
    entry_id: entryId,
    event_type: "joined",
    from_status: null,
    to_status: "waiting",
    actor_id: null,
    actor_name: input.isStaffWalkin ? "Receptionist" : "Customer QR",
    reason: input.isStaffWalkin ? "Added at reception desk" : "Joined via QR link",
    created_at: nowIso,
  });

  return { ...entry };
}

/**
 * Returns anonymized public queue board (strictly omits phone numbers and private notes).
 */
export async function getPublicQueueBoard(dateStr?: string): Promise<{
  config: {
    isEnabled: boolean;
    isPaused: boolean;
    maxQueueSize: number;
    currentWaitingCount: number;
    isFull: boolean;
  };
  items: PublicQueueBoardItem[];
}> {
  const targetDate = dateStr || getColomboDateStr();
  const active = memoryQueueEntries.filter(
    (e) =>
      e.queue_date === targetDate &&
      (e.status === "waiting" || e.status === "called" || e.status === "serving")
  );

  const waitingOrCalledCount = active.filter(
    (e) => e.status === "waiting" || e.status === "called"
  ).length;

  let posCounter = 1;
  const items: PublicQueueBoardItem[] = active.map((e) => {
    const barber = e.assigned_staff_id
      ? BASELINE_STAFF.find((s) => s.id === e.assigned_staff_id)
      : e.preferred_staff_id
        ? BASELINE_STAFF.find((s) => s.id === e.preferred_staff_id)
        : null;

    const currentPos = e.status === "serving" ? 0 : posCounter++;

    return {
      id: e.id,
      tokenNumber: e.token_number,
      displayLabel: formatPublicDisplayLabel(e.customer_name),
      serviceName: e.service_name_en,
      status: e.status,
      position: currentPos,
      estimatedWaitMinutes: e.estimated_wait_minutes,
      assignedBarberName: barber ? getStaffDisplayName(barber) : null,
      joinedAt: e.joined_at,
    };
  });

  return {
    config: {
      isEnabled: memoryQueueConfig.is_enabled,
      isPaused: memoryQueueConfig.is_paused,
      maxQueueSize: memoryQueueConfig.max_queue_size,
      currentWaitingCount: waitingOrCalledCount,
      isFull: waitingOrCalledCount >= memoryQueueConfig.max_queue_size,
    },
    items,
  };
}

/**
 * Retrieves an individual customer's own ticket status using their non-guessable check_in_token.
 */
export async function getQueueEntryByCheckInToken(
  checkInToken: string
): Promise<PublicQueueBoardItem | null> {
  const entry = memoryQueueEntries.find((e) => e.check_in_token === checkInToken);
  if (!entry) return null;

  const waitingAhead = memoryQueueEntries.filter(
    (e) =>
      e.queue_date === entry.queue_date &&
      (e.status === "waiting" || e.status === "called") &&
      e.joined_at < entry.joined_at
  ).length;

  const barber = entry.assigned_staff_id
    ? BASELINE_STAFF.find((s) => s.id === entry.assigned_staff_id)
    : entry.preferred_staff_id
      ? BASELINE_STAFF.find((s) => s.id === entry.preferred_staff_id)
      : null;

  return {
    id: entry.id,
    tokenNumber: entry.token_number,
    displayLabel: formatPublicDisplayLabel(entry.customer_name),
    serviceName: entry.service_name_en,
    status: entry.status,
    position: entry.status === "waiting" || entry.status === "called" ? waitingAhead + 1 : 0,
    estimatedWaitMinutes: entry.estimated_wait_minutes,
    assignedBarberName: barber ? getStaffDisplayName(barber) : null,
    joinedAt: entry.joined_at,
  };
}

/**
 * Full admin/reception view with phone numbers, audit logs, and appointment conflict indicators.
 */
export async function getAdminQueueList(dateStr?: string): Promise<AdminQueueEntryWithEvents[]> {
  const targetDate = dateStr || getColomboDateStr();
  const entries = memoryQueueEntries.filter((e) => e.queue_date === targetDate);
  const now = new Date();

  return entries.map((e) => {
    const events = memoryQueueEvents.filter((ev) => ev.entry_id === e.id);
    const assignedStaff = e.assigned_staff_id
      ? BASELINE_STAFF.find((s) => s.id === e.assigned_staff_id)
      : null;
    const assigned = assignedStaff ? getStaffDisplayName(assignedStaff) : null;
    const preferredStaff = e.preferred_staff_id
      ? BASELINE_STAFF.find((s) => s.id === e.preferred_staff_id)
      : null;
    const preferred = preferredStaff ? getStaffDisplayName(preferredStaff) : null;

    let conflictMsg: string | null = null;
    const staffToCheck = e.assigned_staff_id || e.preferred_staff_id;
    if (staffToCheck && (e.status === "waiting" || e.status === "called")) {
      const svc = BASELINE_SERVICES.find((s) => s.id === e.service_id);
      const dur = svc ? svc.duration_minutes : 30;
      const check = checkAppointmentOverlapForStaff(
        staffToCheck,
        now,
        new Date(now.getTime() + dur * 60_000)
      );
      if (check.hasConflict) {
        conflictMsg = `Protected appointment ${check.bookingReference} overlaps next ${dur}m.`;
      }
    }

    return {
      ...e,
      events,
      assignedBarberName: assigned,
      preferredBarberName: preferred,
      appointmentConflictWarning: conflictMsg,
    };
  });
}

const ALLOWED_QUEUE_TRANSITIONS: Record<QueueEntryStatus, QueueEntryStatus[]> = {
  waiting: ["called", "serving", "cancelled", "no_show"],
  called: ["serving", "waiting", "cancelled", "no_show"],
  serving: ["completed", "cancelled"],
  completed: [],
  cancelled: [],
  no_show: [],
};

/**
 * Transitions a queue entry status with appointment priority check and audit event logging.
 */
export async function transitionQueueEntry(input: {
  entryId: string;
  toStatus: QueueEntryStatus;
  actorId: string;
  actorName: string;
  assignedStaffId?: string;
  reason?: string;
  now?: Date;
}): Promise<WalkinQueueEntry> {
  const entry = memoryQueueEntries.find((e) => e.id === input.entryId);
  if (!entry) {
    throw new Error(`Queue entry "${input.entryId}" not found.`);
  }

  const allowed = ALLOWED_QUEUE_TRANSITIONS[entry.status];
  if (!allowed.includes(input.toStatus)) {
    throw new Error(`Invalid queue transition from "${entry.status}" to "${input.toStatus}".`);
  }

  const now = input.now || new Date();
  const nowIso = now.toISOString();
  const prevStatus = entry.status;

  // Enforce appointment priority when moving to 'serving'
  const staffId = input.assignedStaffId || entry.assigned_staff_id || entry.preferred_staff_id;
  if (input.toStatus === "serving") {
    if (!staffId) {
      throw new Error("A barber must be assigned before starting service.");
    }
    const svc = BASELINE_SERVICES.find((s) => s.id === entry.service_id);
    const dur = svc ? svc.duration_minutes : 30;
    const overlap = checkAppointmentOverlapForStaff(
      staffId,
      now,
      new Date(now.getTime() + dur * 60_000)
    );
    if (overlap.hasConflict) {
      throw new AppointmentPriorityConflictError(
        `Cannot start walk-in service: barber has protected appointment ${overlap.bookingReference} at ${overlap.startTime}.`
      );
    }
    entry.assigned_staff_id = staffId;
    entry.serving_at = nowIso;
  }

  if (input.toStatus === "called") {
    if (staffId) entry.assigned_staff_id = staffId;
    entry.called_at = nowIso;
  }

  if (input.toStatus === "completed") {
    entry.completed_at = nowIso;
  }

  entry.status = input.toStatus;
  entry.updated_at = nowIso;

  memoryQueueEvents.push({
    id: `qevt_${crypto.randomBytes(6).toString("hex")}`,
    entry_id: entry.id,
    event_type: input.toStatus,
    from_status: prevStatus,
    to_status: input.toStatus,
    actor_id: input.actorId,
    actor_name: input.actorName,
    reason: input.reason || null,
    created_at: nowIso,
  });

  return { ...entry };
}

/**
 * Reassigns a queue entry to another eligible barber with audit logging.
 */
export async function reassignQueueEntry(input: {
  entryId: string;
  newStaffId: string;
  actorId: string;
  actorName: string;
  reason?: string;
}): Promise<WalkinQueueEntry> {
  const entry = memoryQueueEntries.find((e) => e.id === input.entryId);
  if (!entry) {
    throw new Error(`Queue entry "${input.entryId}" not found.`);
  }

  const staff = BASELINE_STAFF.find((s) => s.id === input.newStaffId && s.is_active);
  if (!staff) {
    throw new Error("Target barber not found or inactive.");
  }

  if (!staffHasSkill(staff.id, entry.service_id)) {
    throw new Error(`${getStaffDisplayName(staff)} is not skilled for ${entry.service_name_en}.`);
  }

  const nowIso = new Date().toISOString();
  entry.assigned_staff_id = staff.id;
  entry.preferred_staff_id = staff.id;
  entry.updated_at = nowIso;

  memoryQueueEvents.push({
    id: `qevt_${crypto.randomBytes(6).toString("hex")}`,
    entry_id: entry.id,
    event_type: "reassigned",
    from_status: entry.status,
    to_status: entry.status,
    actor_id: input.actorId,
    actor_name: input.actorName,
    reason: input.reason || `Reassigned to ${getStaffDisplayName(staff)}`,
    created_at: nowIso,
  });

  return { ...entry };
}

/**
 * Calls the next eligible waiting customer for a specific barber,
 * ensuring protected appointment slots are not consumed.
 */
export async function callNextInQueue(input: {
  staffId: string;
  actorId: string;
  actorName: string;
  now?: Date;
}): Promise<WalkinQueueEntry> {
  const now = input.now || new Date();
  const todayStr = getColomboDateStr(now);

  const waiting = memoryQueueEntries.filter(
    (e) =>
      e.queue_date === todayStr &&
      e.status === "waiting" &&
      (e.preferred_staff_id === null || e.preferred_staff_id === input.staffId)
  );

  for (const candidate of waiting) {
    if (!staffHasSkill(input.staffId, candidate.service_id)) continue;

    const svc = BASELINE_SERVICES.find((s) => s.id === candidate.service_id);
    const dur = svc ? svc.duration_minutes : 30;
    const overlap = checkAppointmentOverlapForStaff(
      input.staffId,
      now,
      new Date(now.getTime() + dur * 60_000)
    );
    if (overlap.hasConflict) {
      throw new AppointmentPriorityConflictError(
        `Cannot call next walk-in: barber has protected appointment ${overlap.bookingReference} starting soon.`
      );
    }

    return transitionQueueEntry({
      entryId: candidate.id,
      toStatus: "called",
      assignedStaffId: input.staffId,
      actorId: input.actorId,
      actorName: input.actorName,
      reason: "Called next by reception/barber",
      now,
    });
  }

  throw new Error("No eligible waiting customers in the queue for this barber.");
}
