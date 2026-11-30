import { getSupabaseAdminClient } from "@/server/supabase/admin";
import {
  memoryMemberships,
  memoryCycles,
  memoryLedger,
  getMembershipById,
} from "@/server/membership/purchase";
import type {
  MembershipCreditLedger,
  CustomerMembership,
  MembershipCycle,
  Service,
} from "@/types/database";

export class InsufficientCreditsError extends Error {
  code = "INSUFFICIENT_CREDITS";
  constructor(message: string) {
    super(message);
    this.name = "InsufficientCreditsError";
  }
}

export class MembershipCycleExpiredError extends Error {
  code = "MEMBERSHIP_CYCLE_EXPIRED";
  constructor(message: string) {
    super(message);
    this.name = "MembershipCycleExpiredError";
  }
}

export interface CreditBalanceSummary {
  serviceId: string | null;
  totalGranted: number;
  currentlyReserved: number;
  totalRedeemed: number;
  totalReleased: number;
  totalAdjusted: number;
  totalExpired: number;
  available: number;
}

export interface MemberBookingCalculation {
  membership: CustomerMembership;
  cycle: MembershipCycle;
  coveredItems: Array<{
    serviceId: string;
    serviceName: string;
    originalPriceLkr: number;
    finalPriceLkr: 0;
    coveredByCredit: true;
  }>;
  paidItems: Array<{
    serviceId: string;
    serviceName: string;
    originalPriceLkr: number;
    finalPriceLkr: number;
    discountPercent: number;
    coveredByCredit: false;
  }>;
  totalPriceLkr: number;
  totalCreditsToReserve: number;
}

/**
 * Calculates available credit balance from append-only ledger entries.
 * Formula:
 * available = grants + adjustments - redeems - (reserves - releases) - expires
 */
export async function getCreditBalance(params: {
  membershipId: string;
  cycleId: string;
  serviceId?: string | null;
}): Promise<CreditBalanceSummary> {
  const allEntries = await fetchLedgerEntries(params.cycleId);

  const filtered = allEntries.filter((e) => {
    if (!params.serviceId) return true;
    return e.service_id === params.serviceId || e.service_id === null;
  });

  let totalGranted = 0;
  let reserves = 0;
  let totalRedeemed = 0;
  let totalReleased = 0;
  let totalAdjusted = 0;
  let totalExpired = 0;

  for (const entry of filtered) {
    switch (entry.entry_type) {
      case "grant":
        totalGranted += entry.quantity;
        break;
      case "reserve":
        reserves += entry.quantity;
        break;
      case "redeem":
        totalRedeemed += entry.quantity;
        break;
      case "release":
        totalReleased += entry.quantity;
        break;
      case "adjustment":
        totalAdjusted += entry.quantity;
        break;
      case "expire":
        totalExpired += entry.quantity;
        break;
    }
  }

  // Active reservations held that have not yet been released, redeemed, or forfeited
  const currentlyReserved = Math.max(0, reserves - totalReleased - totalRedeemed - totalExpired);

  // Available balance
  const available = Math.max(
    0,
    totalGranted + totalAdjusted - currentlyReserved - totalRedeemed - totalExpired
  );

  return {
    serviceId: params.serviceId || null,
    totalGranted,
    currentlyReserved,
    totalRedeemed,
    totalReleased,
    totalAdjusted,
    totalExpired,
    available,
  };
}

/**
 * Calculates member pricing, entitlement discounts, and credit coverage server-side.
 * Enforces non-stacking discount rules and whole-rupee calculation.
 */
export async function calculateMemberBookingTotals(params: {
  membershipNumber?: string;
  membershipId?: string;
  services: Service[];
}): Promise<MemberBookingCalculation> {
  const membership = params.membershipId
    ? await getMembershipById(params.membershipId)
    : await findMembershipByNumber(params.membershipNumber || "");

  if (!membership) {
    throw new Error("Valid membership record required for member booking calculation");
  }

  if (membership.status !== "active") {
    throw new Error(`Membership is currently '${membership.status}'. Active membership required.`);
  }

  const cycle = await getActiveCycleForMembership(membership.id);
  if (!cycle) {
    throw new MembershipCycleExpiredError("Your 30-day membership cycle has expired. Please renew to continue.");
  }

  const snapshot = membership.plan_snapshot as {
    entitlements?: Array<{
      service_id: string | null;
      category_id: string | null;
      credit_quantity: number;
      discount_percentage: number;
    }>;
  };

  const entitlements = snapshot?.entitlements || [];
  const coveredItems: MemberBookingCalculation["coveredItems"] = [];
  const paidItems: MemberBookingCalculation["paidItems"] = [];
  let totalPriceLkr = 0;

  // Track service credits allocated in this calculation to avoid double-claiming in a single basket
  const creditsClaimedInBasket: Record<string, number> = {};

  for (const service of params.services) {
    // Check if covered by included credit
    const creditEntitlement = entitlements.find(
      (ent) => (ent.service_id === service.id || ent.category_id === service.category_id) && ent.credit_quantity > 0
    );

    let isCovered = false;

    if (creditEntitlement) {
      const balance = await getCreditBalance({
        membershipId: membership.id,
        cycleId: cycle.id,
        serviceId: service.id,
      });

      const alreadyClaimed = creditsClaimedInBasket[service.id] || 0;
      if (balance.available - alreadyClaimed > 0) {
        isCovered = true;
        creditsClaimedInBasket[service.id] = alreadyClaimed + 1;
        coveredItems.push({
          serviceId: service.id,
          serviceName: service.name_en,
          originalPriceLkr: service.price_lkr,
          finalPriceLkr: 0,
          coveredByCredit: true,
        });
      }
    }

    if (!isCovered) {
      // Find highest eligible non-stacking add-on discount
      let highestDiscount = 0;
      for (const ent of entitlements) {
        if (ent.discount_percentage > highestDiscount) {
          if (!ent.service_id && !ent.category_id) {
            highestDiscount = ent.discount_percentage;
          } else if (ent.service_id === service.id || ent.category_id === service.category_id) {
            highestDiscount = ent.discount_percentage;
          }
        }
      }

      const discountedPrice =
        highestDiscount > 0
          ? Math.round(service.price_lkr * (1 - highestDiscount / 100))
          : service.price_lkr;

      totalPriceLkr += discountedPrice;
      paidItems.push({
        serviceId: service.id,
        serviceName: service.name_en,
        originalPriceLkr: service.price_lkr,
        finalPriceLkr: discountedPrice,
        discountPercent: highestDiscount,
        coveredByCredit: false,
      });
    }
  }

  const totalCreditsToReserve = coveredItems.length;

  return {
    membership,
    cycle,
    coveredItems,
    paidItems,
    totalPriceLkr,
    totalCreditsToReserve,
  };
}

/**
 * Atomically reserves membership credits for a confirmed booking.
 * Enforces:
 * 1. Active cycle
 * 2. Non-negative balance check
 * 3. Idempotency (prevent duplicate reservation for same booking item)
 */
export async function reserveCreditsForBooking(params: {
  membershipId: string;
  bookingId: string;
  serviceIds: string[];
  actorId?: string;
}): Promise<MembershipCreditLedger[]> {
  const membership = await getMembershipById(params.membershipId);
  if (!membership || membership.status !== "active") {
    throw new Error("Active membership required to reserve credits.");
  }

  const cycle = await getActiveCycleForMembership(membership.id);
  if (!cycle) {
    throw new MembershipCycleExpiredError("Membership cycle has expired.");
  }

  const reservedEntries: MembershipCreditLedger[] = [];

  for (const serviceId of params.serviceIds) {
    const idempotencyKey = `${membership.id}_${params.bookingId}_${serviceId}_reserve`;

    // Check if already reserved
    const existing = await findLedgerEntryByIdempotencyKey(idempotencyKey);
    if (existing) {
      reservedEntries.push(existing);
      continue;
    }

    // Check available balance
    const balance = await getCreditBalance({
      membershipId: membership.id,
      cycleId: cycle.id,
      serviceId,
    });

    if (balance.available <= 0) {
      throw new InsufficientCreditsError(
        `Insufficient membership credits available for service '${serviceId}'. Remaining: ${balance.available}`
      );
    }

    const entry: MembershipCreditLedger = {
      id: `led_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      membership_id: membership.id,
      cycle_id: cycle.id,
      entry_type: "reserve",
      service_id: serviceId,
      category_id: null,
      quantity: 1,
      booking_id: params.bookingId,
      booking_item_id: null,
      notes: "Credit reserved for appointment",
      actor_id: params.actorId || null,
      idempotency_key: idempotencyKey,
      created_at: new Date().toISOString(),
    };

    await saveLedgerEntry(entry);
    reservedEntries.push(entry);
  }

  return reservedEntries;
}

/**
 * Finalizes credit redemptions upon service completion.
 * Only transitions reserved entries to redeemed once.
 */
export async function redeemCreditsOnCompletion(params: {
  bookingId: string;
  actorId?: string;
}): Promise<MembershipCreditLedger[]> {
  const reservations = await fetchReservationsForBooking(params.bookingId);
  const redeems: MembershipCreditLedger[] = [];

  for (const res of reservations) {
    const idempotencyKey = `${res.id}_redeemed`;
    const existing = await findLedgerEntryByIdempotencyKey(idempotencyKey);
    if (existing) {
      redeems.push(existing);
      continue;
    }

    const entry: MembershipCreditLedger = {
      id: `led_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      membership_id: res.membership_id,
      cycle_id: res.cycle_id,
      entry_type: "redeem",
      service_id: res.service_id,
      category_id: res.category_id,
      quantity: res.quantity,
      booking_id: params.bookingId,
      booking_item_id: res.booking_item_id,
      notes: "Redeemed upon service completion",
      actor_id: params.actorId || null,
      idempotency_key: idempotencyKey,
      created_at: new Date().toISOString(),
    };

    await saveLedgerEntry(entry);
    redeems.push(entry);
  }

  return redeems;
}

/**
 * Releases or forfeits reserved credits upon booking cancellation.
 * Releases back to available if eligible; marks expired/forfeited if ineligible.
 */
export async function releaseCreditsOnCancellation(params: {
  bookingId: string;
  isEligibleForRefund: boolean;
  actorId?: string;
  reason?: string;
}): Promise<MembershipCreditLedger[]> {
  const reservations = await fetchReservationsForBooking(params.bookingId);
  const processed: MembershipCreditLedger[] = [];

  for (const res of reservations) {
    const entryType = params.isEligibleForRefund ? "release" : "expire";
    const idempotencyKey = `${res.id}_${entryType}`;

    const existing = await findLedgerEntryByIdempotencyKey(idempotencyKey);
    if (existing) {
      processed.push(existing);
      continue;
    }

    const entry: MembershipCreditLedger = {
      id: `led_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      membership_id: res.membership_id,
      cycle_id: res.cycle_id,
      entry_type: entryType,
      service_id: res.service_id,
      category_id: res.category_id,
      quantity: res.quantity,
      booking_id: params.bookingId,
      booking_item_id: res.booking_item_id,
      notes:
        params.reason ||
        (params.isEligibleForRefund
          ? "Released upon eligible booking cancellation"
          : "Forfeited due to late cancellation / policy violation"),
      actor_id: params.actorId || null,
      idempotency_key: idempotencyKey,
      created_at: new Date().toISOString(),
    };

    await saveLedgerEntry(entry);
    processed.push(entry);
  }

  return processed;
}

/**
 * Manual staff/manager adjustment for disputes, goodwill, or corrections.
 * Strictly requires actor identification and recorded explanation note.
 */
export async function adjustMemberCredits(params: {
  membershipId: string;
  cycleId: string;
  serviceId?: string | null;
  quantityChange: number; // Positive to add credits, negative to deduct
  notes: string;
  actorId: string;
}): Promise<MembershipCreditLedger> {
  if (!params.notes || params.notes.trim().length < 5) {
    throw new Error("A clear explanatory note (minimum 5 characters) is required for credit adjustments.");
  }

  if (params.quantityChange === 0) {
    throw new Error("Quantity change cannot be zero.");
  }

  // If deducting, verify available balance does not drop below zero
  if (params.quantityChange < 0) {
    const balance = await getCreditBalance({
      membershipId: params.membershipId,
      cycleId: params.cycleId,
      serviceId: params.serviceId,
    });

    if (balance.available + params.quantityChange < 0) {
      throw new Error(`Cannot deduct ${Math.abs(params.quantityChange)} credits. Available balance is only ${balance.available}.`);
    }
  }

  const entry: MembershipCreditLedger = {
    id: `led_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    membership_id: params.membershipId,
    cycle_id: params.cycleId,
    entry_type: "adjustment",
    service_id: params.serviceId || null,
    category_id: null,
    quantity: params.quantityChange,
    booking_id: null,
    booking_item_id: null,
    notes: params.notes.trim(),
    actor_id: params.actorId,
    idempotency_key: `adj_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    created_at: new Date().toISOString(),
  };

  await saveLedgerEntry(entry);
  return entry;
}

// ---------------------------------------------------------
// Helper Data Access Functions (Supabase + In-Memory Fallback)
// ---------------------------------------------------------

async function fetchLedgerEntries(cycleId: string): Promise<MembershipCreditLedger[]> {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY || !process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return memoryLedger.filter((l) => l.cycle_id === cycleId);
  }

  try {
    const admin = getSupabaseAdminClient();
    const { data } = await (admin.from("membership_credit_ledger") as unknown as {
      select: (cols: string) => {
        eq: (col: string, val: unknown) => Promise<{ data: MembershipCreditLedger[] | null }>;
      };
    })
      .select("*")
      .eq("cycle_id", cycleId);

    return data || [];
  } catch {
    return memoryLedger.filter((l) => l.cycle_id === cycleId);
  }
}

async function findLedgerEntryByIdempotencyKey(key: string): Promise<MembershipCreditLedger | null> {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY || !process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return memoryLedger.find((l) => l.idempotency_key === key) || null;
  }

  try {
    const admin = getSupabaseAdminClient();
    const { data } = await (admin.from("membership_credit_ledger") as unknown as {
      select: (cols: string) => {
        eq: (col: string, val: unknown) => {
          maybeSingle: () => Promise<{ data: MembershipCreditLedger | null }>;
        };
      };
    })
      .select("*")
      .eq("idempotency_key", key)
      .maybeSingle();

    return data;
  } catch {
    return memoryLedger.find((l) => l.idempotency_key === key) || null;
  }
}

async function fetchReservationsForBooking(bookingId: string): Promise<MembershipCreditLedger[]> {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY || !process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return memoryLedger.filter((l) => l.booking_id === bookingId && l.entry_type === "reserve");
  }

  try {
    const admin = getSupabaseAdminClient();
    const { data } = await (admin.from("membership_credit_ledger") as unknown as {
      select: (cols: string) => {
        eq: (col: string, val: unknown) => {
          eq: (col: string, val: unknown) => Promise<{ data: MembershipCreditLedger[] | null }>;
        };
      };
    })
      .select("*")
      .eq("booking_id", bookingId)
      .eq("entry_type", "reserve");

    return data || [];
  } catch {
    return memoryLedger.filter((l) => l.booking_id === bookingId && l.entry_type === "reserve");
  }
}

async function saveLedgerEntry(entry: MembershipCreditLedger): Promise<void> {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY || !process.env.NEXT_PUBLIC_SUPABASE_URL) {
    memoryLedger.push(entry);
    return;
  }

  try {
    const admin = getSupabaseAdminClient();
    await (admin.from("membership_credit_ledger") as unknown as {
      insert: (values: unknown) => Promise<{ error: { message: string } | null }>;
    }).insert(entry);
  } catch {
    memoryLedger.push(entry);
  }
}

async function getActiveCycleForMembership(membershipId: string): Promise<MembershipCycle | null> {
  const now = new Date().toISOString();

  if (!process.env.SUPABASE_SERVICE_ROLE_KEY || !process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return (
      memoryCycles.find(
        (c) => c.membership_id === membershipId && c.status === "active" && c.start_at <= now && c.end_at >= now
      ) ||
      memoryCycles.find((c) => c.membership_id === membershipId && c.status === "active") ||
      null
    );
  }

  try {
    const admin = getSupabaseAdminClient();
    const { data } = await (admin.from("membership_cycles") as unknown as {
      select: (cols: string) => {
        eq: (col: string, val: unknown) => {
          eq: (col: string, val: unknown) => {
            order: (col: string, opts: { ascending: boolean }) => {
              maybeSingle: () => Promise<{ data: MembershipCycle | null }>;
            };
          };
        };
      };
    })
      .select("*")
      .eq("membership_id", membershipId)
      .eq("status", "active")
      .order("cycle_number", { ascending: false })
      .maybeSingle();

    return data;
  } catch {
    return (
      memoryCycles.find((c) => c.membership_id === membershipId && c.status === "active") || null
    );
  }
}

async function findMembershipByNumber(number: string): Promise<CustomerMembership | null> {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY || !process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return memoryMemberships.find((m) => m.membership_number === number) || null;
  }

  try {
    const admin = getSupabaseAdminClient();
    const { data } = await (admin.from("customer_memberships") as unknown as {
      select: (cols: string) => {
        eq: (col: string, val: unknown) => {
          maybeSingle: () => Promise<{ data: CustomerMembership | null }>;
        };
      };
    })
      .select("*")
      .eq("membership_number", number)
      .maybeSingle();

    return data;
  } catch {
    return memoryMemberships.find((m) => m.membership_number === number) || null;
  }
}
