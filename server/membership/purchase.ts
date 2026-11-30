import { getSupabaseAdminClient } from "@/server/supabase/admin";
import { getMembershipPlanById, createPlanSnapshot } from "@/server/membership/plans";
import { createPaymentIntent, type PaymentIntentResult } from "@/server/payments/intents";
import { registerPaymentActivationHandler } from "@/server/payments/webhook";
import { normalizePhoneNumber } from "@/lib/formatters";
import { enqueueNotification } from "@/server/notifications/service";
import type {
  CustomerMembership,
  MembershipCycle,
  MembershipCreditLedger,
  Customer,
  Json,
  Payment,
} from "@/types/database";

export interface InitiatePurchaseInput {
  planId: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  paymentMethod: "online" | "pay_at_salon";
  isAdminOverride?: boolean;
}

export interface PurchaseResult {
  membership: CustomerMembership;
  paymentIntentResult?: PaymentIntentResult;
  instructions?: string;
  isActivated: boolean;
}

export interface MemberPortalData {
  customer: Customer;
  membership: CustomerMembership | null;
  currentCycle: MembershipCycle | null;
  entitlements: Array<{
    serviceId: string | null;
    categoryId: string | null;
    serviceName: string;
    totalGranted: number;
    remaining: number;
    reserved: number;
    discountPercent: number;
  }>;
  cycleHistory: MembershipCycle[];
}

// In-memory fallbacks for unit tests & offline environments
export const memoryMemberships: CustomerMembership[] = [];
export const memoryCycles: MembershipCycle[] = [];
export const memoryLedger: MembershipCreditLedger[] = [];
export const memoryCustomers: Customer[] = [];

export function resetMemoryMembershipDataForTesting() {
  memoryMemberships.length = 0;
  memoryCycles.length = 0;
  memoryLedger.length = 0;
  memoryCustomers.length = 0;
}

function generateMembershipNumber(): string {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const randomPart = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `RK-MEM-${yy}${mm}-${randomPart}`;
}

/**
 * Initiates membership purchase flow.
 * Creates an unactivated/pending membership record.
 * Online purchases return PayHere checkout payload.
 * Offline purchases return pending salon instructions.
 */
export async function initiateMembershipPurchase(input: InitiatePurchaseInput): Promise<PurchaseResult> {
  const plan = await getMembershipPlanById(input.planId);
  if (!plan) {
    throw new Error(`Membership plan ${input.planId} not found`);
  }

  if (!plan.is_published && !input.isAdminOverride) {
    throw new Error("This membership plan is in draft mode and not available for public purchase.");
  }

  const phone = normalizePhoneNumber(input.customerPhone);
  if (!phone) {
    throw new Error("Please enter a valid Sri Lankan mobile phone number (e.g. 077 123 4567)");
  }

  // Find or create customer record
  const customer = await findOrCreateCustomer({
    fullName: input.customerName.trim(),
    phone,
    email: input.customerEmail?.trim() || null,
  });

  const snapshot = createPlanSnapshot(plan, plan.entitlements || []);
  const membershipNumber = generateMembershipNumber();

  const membership: CustomerMembership = {
    id: `mem_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    customer_id: customer.id,
    plan_id: plan.id,
    membership_number: membershipNumber,
    status: "pending", // ALWAYS pending until verified settlement
    plan_snapshot: snapshot as unknown as Json,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  await saveMembershipRecord(membership);

  if (input.paymentMethod === "online") {
    // Generate authoritative payment intent and PayHere checkout payload
    const paymentIntentResult = await createPaymentIntent({
      purpose: "membership_purchase",
      plan_id: plan.id,
      customer_id: customer.id,
      customer_name: customer.full_name,
      customer_phone: customer.phone,
      customer_email: customer.email || undefined,
      is_admin_override: input.isAdminOverride,
    });

    // Tag order_id into membership snapshot for downstream webhook lookup
    membership.plan_snapshot = {
      ...(snapshot as unknown as Record<string, unknown>),
      order_id: paymentIntentResult.intent.order_id,
    } as unknown as Json;
    await updateMembershipRecord(membership);

    return {
      membership,
      paymentIntentResult,
      isActivated: false,
    };
  } else {
    // Pay at salon (offline pending)
    return {
      membership,
      isActivated: false,
      instructions:
        "Your membership request has been registered. Please visit RUKA BARBER to complete payment and activate your benefits.",
    };
  }
}

/**
 * Authoritatively activates a membership upon verified online settlement or authorized staff verification.
 * Enforces:
 * 1. Exactly one active cycle created per verification
 * 2. 30-day duration calculation
 * 3. Initial entitlement credits granted to ledger
 * 4. Activation notification dispatched
 */
export async function activateMembership(params: {
  membershipId: string;
  paymentMethod: "payhere" | "cash" | "card_pos" | "bank_transfer" | "lanka_qr";
  paymentId?: string;
  actorId?: string;
  actorType: "system" | "staff" | "admin";
}): Promise<{
  membership: CustomerMembership;
  cycle: MembershipCycle;
  grantedCredits: number;
}> {
  const membership = await getMembershipById(params.membershipId);
  if (!membership) {
    throw new Error(`Membership not found: ${params.membershipId}`);
  }

  const snapshot = membership.plan_snapshot as {
    price_lkr?: number;
    cycle_days?: number;
    entitlements?: Array<{
      service_id: string | null;
      category_id: string | null;
      credit_quantity: number;
    }>;
    name_en?: string;
    name_si?: string;
  };

  const cycleDays = snapshot?.cycle_days || 30;
  const now = new Date();
  const startsAt = now.toISOString();
  const endsAt = new Date(now.getTime() + cycleDays * 24 * 60 * 60 * 1000).toISOString();

  // Create Cycle
  const cycle: MembershipCycle = {
    id: `cyc_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    membership_id: membership.id,
    cycle_number: 1,
    start_at: startsAt,
    end_at: endsAt,
    status: "active",
    created_at: new Date().toISOString(),
  };

  await saveCycleRecord(cycle);

  // Grant Initial Entitlement Quotas in Ledger
  let grantedCredits = 0;
  const entitlements = snapshot?.entitlements || [];

  for (const ent of entitlements) {
    if (ent.credit_quantity > 0) {
      const entry: MembershipCreditLedger = {
        id: `led_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        membership_id: membership.id,
        cycle_id: cycle.id,
        entry_type: "grant",
        service_id: ent.service_id,
        category_id: ent.category_id,
        quantity: ent.credit_quantity,
        booking_id: null,
        booking_item_id: null,
        notes: `Initial ${cycleDays}-day cycle credit grant`,
        actor_id: params.actorId || null,
        idempotency_key: `${membership.id}_${cycle.id}_${ent.service_id || "all"}_grant`,
        created_at: new Date().toISOString(),
      };

      await saveLedgerRecord(entry);
      grantedCredits += ent.credit_quantity;
    }
  }

  // Update membership status to active
  membership.status = "active";
  membership.updated_at = new Date().toISOString();
  await updateMembershipRecord(membership);

  // Enqueue notification
  const customer = await getCustomerById(membership.customer_id);
  if (customer) {
    await enqueueNotification({
      recipientName: customer.full_name,
      recipientPhone: customer.phone,
      recipientEmail: customer.email || undefined,
      channel: customer.phone ? "sms" : "email",
      notificationType: "membership_activated",
      idempotencyKey: `notif_mem_act_${membership.id}_${cycle.id}`,
      payload: {
        customerName: customer.full_name,
        reference: membership.membership_number,
        planName: snapshot?.name_en || "Membership",
        validUntil: endsAt,
      },
    }).catch((err) => console.error("Failed to enqueue membership activation notification:", err));
  }

  return {
    membership,
    cycle,
    grantedCredits,
  };
}

/**
 * Activates membership by payment order reference.
 * Triggered automatically by verified PayHere webhook.
 */
export async function activateMembershipByOrderId(
  orderId: string,
  payment: Payment
): Promise<void> {
  const membership = await findMembershipByOrderId(orderId);
  if (!membership) {
    console.warn(`No pending membership found matching order reference ${orderId}`);
    return;
  }

  if (membership.status === "active") {
    // Already activated, do nothing (idempotent)
    return;
  }

  await activateMembership({
    membershipId: membership.id,
    paymentMethod: "payhere",
    paymentId: payment.id,
    actorType: "system",
  });
}

// Register the activation handler with the webhook engine
registerPaymentActivationHandler("membership_purchase", async (orderId: string, payment: Payment) => {
  await activateMembershipByOrderId(orderId, payment);
});

/**
 * Initiates manual renewal of a membership.
 * Never silently auto-renews. Requires explicit customer confirmation.
 */
export async function initiateMembershipRenewal(membershipId: string): Promise<PurchaseResult> {
  const membership = await getMembershipById(membershipId);
  if (!membership) {
    throw new Error(`Membership not found: ${membershipId}`);
  }

  const customer = await getCustomerById(membership.customer_id);
  if (!customer) {
    throw new Error("Customer profile not found for membership");
  }

  return initiateMembershipPurchase({
    planId: membership.plan_id,
    customerName: customer.full_name,
    customerPhone: customer.phone,
    customerEmail: customer.email || undefined,
    paymentMethod: "online",
  });
}

/**
 * Retrieves comprehensive data for the Member Portal.
 */
export async function getMemberPortalData(query: {
  phone?: string;
  membershipNumber?: string;
}): Promise<MemberPortalData | null> {
  let customer: Customer | null = null;
  let membership: CustomerMembership | null = null;

  if (query.phone) {
    const normalized = normalizePhoneNumber(query.phone);
    if (normalized) {
      customer = await findCustomerByPhone(normalized);
    }
  }

  if (query.membershipNumber) {
    membership = await findMembershipByNumber(query.membershipNumber);
    if (membership && !customer) {
      customer = await getCustomerById(membership.customer_id);
    }
  } else if (customer) {
    membership = await findActiveMembershipByCustomerId(customer.id);
  }

  if (!customer && !membership) {
    return null;
  }

  if (!customer && membership) {
    customer = await getCustomerById(membership.customer_id);
  }

  if (!customer) return null;

  let currentCycle: MembershipCycle | null = null;
  let cycleHistory: MembershipCycle[] = [];
  const entitlementBalances: MemberPortalData["entitlements"] = [];

  if (membership) {
    const cycles = await getCyclesForMembership(membership.id);
    cycleHistory = cycles;
    currentCycle = cycles.find((c) => c.status === "active") || null;

    if (currentCycle) {
      const ledgerEntries = await getLedgerForCycle(currentCycle.id);
      const snapshot = membership.plan_snapshot as {
        entitlements?: Array<{
          service_id: string | null;
          category_id: string | null;
          credit_quantity: number;
          discount_percentage: number;
        }>;
      };

      for (const ent of snapshot?.entitlements || []) {
        const grants = ledgerEntries
          .filter((e) => e.service_id === ent.service_id && e.entry_type === "grant")
          .reduce((sum, e) => sum + e.quantity, 0);

        const reserves = ledgerEntries
          .filter((e) => e.service_id === ent.service_id && e.entry_type === "reserve")
          .reduce((sum, e) => sum + e.quantity, 0);

        const redeems = ledgerEntries
          .filter((e) => e.service_id === ent.service_id && e.entry_type === "redeem")
          .reduce((sum, e) => sum + e.quantity, 0);

        const releases = ledgerEntries
          .filter((e) => e.service_id === ent.service_id && e.entry_type === "release")
          .reduce((sum, e) => sum + e.quantity, 0);

        const netConsumed = redeems + reserves - releases;
        const remaining = Math.max(0, grants - netConsumed);

        entitlementBalances.push({
          serviceId: ent.service_id,
          categoryId: ent.category_id,
          serviceName: ent.service_id ? "Included Service" : "All Eligible Services",
          totalGranted: grants || ent.credit_quantity,
          remaining,
          reserved: Math.max(0, reserves - releases),
          discountPercent: ent.discount_percentage || 0,
        });
      }
    }
  }

  return {
    customer,
    membership,
    currentCycle,
    entitlements: entitlementBalances,
    cycleHistory,
  };
}

// ---------------------------------------------------------
// Helper Data Access Functions (Supabase + In-Memory Fallback)
// ---------------------------------------------------------

async function findOrCreateCustomer(params: {
  fullName: string;
  phone: string;
  email: string | null;
}): Promise<Customer> {
  const existing = await findCustomerByPhone(params.phone);
  if (existing) return existing;

  const customer: Customer = {
    id: `cust_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    profile_id: null,
    full_name: params.fullName,
    phone: params.phone,
    email: params.email,
    notes: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  if (!process.env.SUPABASE_SERVICE_ROLE_KEY || !process.env.NEXT_PUBLIC_SUPABASE_URL) {
    memoryCustomers.push(customer);
    return customer;
  }

  try {
    const admin = getSupabaseAdminClient();
    await (admin.from("customers") as unknown as {
      insert: (values: unknown) => Promise<{ error: { message: string } | null }>;
    }).insert(customer);
    return customer;
  } catch {
    memoryCustomers.push(customer);
    return customer;
  }
}

async function findCustomerByPhone(phone: string): Promise<Customer | null> {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY || !process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return memoryCustomers.find((c) => c.phone === phone) || null;
  }

  try {
    const admin = getSupabaseAdminClient();
    const { data } = await (admin.from("customers") as unknown as {
      select: (cols: string) => {
        eq: (col: string, val: unknown) => {
          maybeSingle: () => Promise<{ data: Customer | null }>;
        };
      };
    })
      .select("*")
      .eq("phone", phone)
      .maybeSingle();

    return data;
  } catch {
    return memoryCustomers.find((c) => c.phone === phone) || null;
  }
}

async function getCustomerById(id: string): Promise<Customer | null> {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY || !process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return memoryCustomers.find((c) => c.id === id) || null;
  }

  try {
    const admin = getSupabaseAdminClient();
    const { data } = await (admin.from("customers") as unknown as {
      select: (cols: string) => {
        eq: (col: string, val: unknown) => {
          maybeSingle: () => Promise<{ data: Customer | null }>;
        };
      };
    })
      .select("*")
      .eq("id", id)
      .maybeSingle();

    return data;
  } catch {
    return memoryCustomers.find((c) => c.id === id) || null;
  }
}

async function saveMembershipRecord(membership: CustomerMembership): Promise<void> {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY || !process.env.NEXT_PUBLIC_SUPABASE_URL) {
    memoryMemberships.push(membership);
    return;
  }

  try {
    const admin = getSupabaseAdminClient();
    await (admin.from("customer_memberships") as unknown as {
      insert: (values: unknown) => Promise<{ error: { message: string } | null }>;
    }).insert(membership);
  } catch {
    memoryMemberships.push(membership);
  }
}

async function updateMembershipRecord(membership: CustomerMembership): Promise<void> {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY || !process.env.NEXT_PUBLIC_SUPABASE_URL) {
    const idx = memoryMemberships.findIndex((m) => m.id === membership.id);
    if (idx >= 0) memoryMemberships[idx] = membership;
    return;
  }

  try {
    const admin = getSupabaseAdminClient();
    await (admin.from("customer_memberships") as unknown as {
      update: (values: unknown) => {
        eq: (col: string, val: unknown) => Promise<{ error: { message: string } | null }>;
      };
    })
      .update(membership)
      .eq("id", membership.id);
  } catch {
    const idx = memoryMemberships.findIndex((m) => m.id === membership.id);
    if (idx >= 0) memoryMemberships[idx] = membership;
  }
}

export async function getMembershipById(id: string): Promise<CustomerMembership | null> {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY || !process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return memoryMemberships.find((m) => m.id === id) || null;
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
      .eq("id", id)
      .maybeSingle();

    return data;
  } catch {
    return memoryMemberships.find((m) => m.id === id) || null;
  }
}

async function findMembershipByOrderId(orderId: string): Promise<CustomerMembership | null> {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY || !process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return (
      memoryMemberships.find((m) => {
        const snap = m.plan_snapshot as Record<string, unknown>;
        return snap?.order_id === orderId;
      }) || null
    );
  }

  try {
    const admin = getSupabaseAdminClient();
    const { data } = await (admin.from("customer_memberships") as unknown as {
      select: (cols: string) => Promise<{ data: CustomerMembership[] | null }>;
    }).select("*");

    return (
      (data || []).find((m) => {
        const snap = m.plan_snapshot as Record<string, unknown>;
        return snap?.order_id === orderId;
      }) || null
    );
  } catch {
    return (
      memoryMemberships.find((m) => {
        const snap = m.plan_snapshot as Record<string, unknown>;
        return snap?.order_id === orderId;
      }) || null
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

async function findActiveMembershipByCustomerId(customerId: string): Promise<CustomerMembership | null> {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY || !process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return (
      memoryMemberships.find((m) => m.customer_id === customerId && m.status === "active") ||
      memoryMemberships.find((m) => m.customer_id === customerId) ||
      null
    );
  }

  try {
    const admin = getSupabaseAdminClient();
    const { data } = await (admin.from("customer_memberships") as unknown as {
      select: (cols: string) => {
        eq: (col: string, val: unknown) => {
          order: (col: string, opts: { ascending: boolean }) => {
            maybeSingle: () => Promise<{ data: CustomerMembership | null }>;
          };
        };
      };
    })
      .select("*")
      .eq("customer_id", customerId)
      .order("created_at", { ascending: false })
      .maybeSingle();

    return data;
  } catch {
    return (
      memoryMemberships.find((m) => m.customer_id === customerId && m.status === "active") ||
      memoryMemberships.find((m) => m.customer_id === customerId) ||
      null
    );
  }
}

async function saveCycleRecord(cycle: MembershipCycle): Promise<void> {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY || !process.env.NEXT_PUBLIC_SUPABASE_URL) {
    memoryCycles.push(cycle);
    return;
  }

  try {
    const admin = getSupabaseAdminClient();
    await (admin.from("membership_cycles") as unknown as {
      insert: (values: unknown) => Promise<{ error: { message: string } | null }>;
    }).insert(cycle);
  } catch {
    memoryCycles.push(cycle);
  }
}

async function getCyclesForMembership(membershipId: string): Promise<MembershipCycle[]> {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY || !process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return memoryCycles.filter((c) => c.membership_id === membershipId);
  }

  try {
    const admin = getSupabaseAdminClient();
    const { data } = await (admin.from("membership_cycles") as unknown as {
      select: (cols: string) => {
        eq: (col: string, val: unknown) => {
          order: (col: string, opts: { ascending: boolean }) => Promise<{ data: MembershipCycle[] | null }>;
        };
      };
    })
      .select("*")
      .eq("membership_id", membershipId)
      .order("cycle_number", { ascending: false });

    return data || [];
  } catch {
    return memoryCycles.filter((c) => c.membership_id === membershipId);
  }
}

async function saveLedgerRecord(entry: MembershipCreditLedger): Promise<void> {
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

async function getLedgerForCycle(cycleId: string): Promise<MembershipCreditLedger[]> {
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
