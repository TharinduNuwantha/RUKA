import { getSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabaseAdminClient } from "@/server/supabase/admin";
import { requireAuthUser } from "@/server/auth/guards";
import type { MembershipPlan, MembershipEntitlement } from "@/types/database";
export type { MembershipPlan, MembershipEntitlement };

export interface MembershipPlanWithEntitlements extends MembershipPlan {
  entitlements: MembershipEntitlement[];
}

export interface UpsertPlanInput {
  id?: string;
  code: string;
  name_en: string;
  name_si: string;
  description_en?: string | null;
  description_si?: string | null;
  price_lkr: number;
  currency?: "LKR";
  cycle_days?: number;
  is_active?: boolean;
  is_published?: boolean;
  display_order?: number;
  terms_en?: string | null;
  terms_si?: string | null;
}

export interface EntitlementInput {
  id?: string;
  service_id?: string | null;
  category_id?: string | null;
  title_en: string;
  title_si: string;
  credit_quantity: number;
  discount_percentage?: number;
  is_discount_eligible?: boolean;
  preferred_barber_access?: boolean;
  early_booking_access?: boolean;
}

export interface PlanSnapshot {
  plan_id: string;
  code: string;
  name_en: string;
  name_si: string;
  description_en: string | null;
  description_si: string | null;
  price_lkr: number;
  currency: "LKR";
  cycle_days: number;
  terms_en: string | null;
  terms_si: string | null;
  snapshotted_at: string;
  entitlements: {
    id: string;
    service_id: string | null;
    category_id: string | null;
    title_en: string;
    title_si: string;
    credit_quantity: number;
    discount_percentage: number;
    is_discount_eligible: boolean;
    preferred_barber_access: boolean;
    early_booking_access: boolean;
  }[];
}

// Fallback baseline fixtures (Proposed Draft Packages until owner confirms price and margin)
export const BASELINE_MEMBERSHIP_PLANS: MembershipPlan[] = [
  {
    id: "p1000000-0000-0000-0000-000000000001",
    code: "essential",
    name_en: "RUKA Essential",
    name_si: "රුකා එසෙන්ෂල්",
    description_en: "Essential monthly grooming for the modern gentleman. Includes 1 haircut and 1 hair wash.",
    description_si: "නවීන මහත්වරුන් සඳහා අත්‍යවශ්‍ය මාසික සත්කාරය. කොණ්ඩ කැපීමක් සහ හිසකෙස් සේදීමක් ඇතුළත් වේ.",
    price_lkr: 1690,
    currency: "LKR",
    cycle_days: 30,
    is_active: true,
    is_published: false, // Draft proposal until owner approval
    display_order: 1,
    terms_en: "Valid for 30 days from activation. Unused credits expire at end of cycle. Non-transferable.",
    terms_si: "ක්‍රියාත්මක කළ දින සිට දින 30ක් වලංගු වේ. භාවිත නොකළ වාර අවසානයේදී කල් ඉකුත් වේ. වෙනත් අයෙකුට පැවරිය නොහැක.",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "p1000000-0000-0000-0000-000000000002",
    code: "regular",
    name_en: "RUKA Regular",
    name_si: "රුකා රෙගියුලර්",
    description_en: "Complete bi-weekly styling with beard care and member privileges. Includes 2 haircuts, 1 beard trim, and 5% add-on discount.",
    description_si: "සති දෙකකට වරක් සම්පූර්ණ මෝස්තර සහ රැවුල සත්කාර. කොණ්ඩ කැපීම් 2ක්, රැවුල කැපීමක් සහ 5%ක අමතර වට්ටමක් ඇතුළත් වේ.",
    price_lkr: 3290,
    currency: "LKR",
    cycle_days: 30,
    is_active: true,
    is_published: false, // Draft proposal until owner approval
    display_order: 2,
    terms_en: "Valid for 30 days from activation. 5% discount applies to eligible single add-on services. Non-transferable.",
    terms_si: "ක්‍රියාත්මක කළ දින සිට දින 30ක් වලංගු වේ. අමතර සේවාවන් සඳහා 5%ක වට්ටමක් හිමිවේ. වෙනත් අයෙකුට පැවරිය නොහැක.",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "p1000000-0000-0000-0000-000000000003",
    code: "signature",
    name_en: "RUKA Signature",
    name_si: "රුකා සිග්නේචර්",
    description_en: "The ultimate grooming ritual. Includes 2 haircuts, 2 beard trims, 1 head massage, 1 hair wash, preferred barber access, and 10% add-on discount.",
    description_si: "උසස්ම මට්ටමේ පෞද්ගලික සත්කාරය. කොණ්ඩ කැපීම් 2ක්, රැවුල කැපීම් 2ක්, හිස සම්බාහනයක්, හිසකෙස් සේදීමක් සහ 10%ක වට්ටමක් ඇතුළත් වේ.",
    price_lkr: 4790,
    currency: "LKR",
    cycle_days: 30,
    is_active: true,
    is_published: false, // Draft proposal until owner approval
    display_order: 3,
    terms_en: "Valid for 30 days from activation. Priority booking and preferred barber booking included. 10% add-on discount applies.",
    terms_si: "ක්‍රියාත්මක කළ දින සිට දින 30ක් වලංගු වේ. ප්‍රමුඛතා වෙන්කිරීම් සහ කැමති බාබර්වරයෙකු තෝරාගැනීමේ හැකියාව. 10%ක අමතර වට්ටමක් හිමිවේ.",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

export const BASELINE_ENTITLEMENTS: MembershipEntitlement[] = [
  // Essential
  {
    id: "e1000000-0000-0000-0000-000000000001",
    plan_id: "p1000000-0000-0000-0000-000000000001",
    service_id: "s1000000-0000-0000-0000-000000000001",
    category_id: null,
    title_en: "1 Classic Men's Haircut",
    title_si: "ක්ලැසික් කොණ්ඩ කැපීම 1ක්",
    credit_quantity: 1,
    discount_percentage: 0,
    is_discount_eligible: false,
    preferred_barber_access: false,
    early_booking_access: false,
    created_at: new Date().toISOString(),
  },
  {
    id: "e1000000-0000-0000-0000-000000000002",
    plan_id: "p1000000-0000-0000-0000-000000000001",
    service_id: null,
    category_id: "c1000000-0000-0000-0000-000000000004",
    title_en: "1 Refreshing Hair Wash",
    title_si: "හිසකෙස් සේදීම 1ක්",
    credit_quantity: 1,
    discount_percentage: 0,
    is_discount_eligible: false,
    preferred_barber_access: false,
    early_booking_access: false,
    created_at: new Date().toISOString(),
  },
  // Regular
  {
    id: "e1000000-0000-0000-0000-000000000003",
    plan_id: "p1000000-0000-0000-0000-000000000002",
    service_id: "s1000000-0000-0000-0000-000000000001",
    category_id: null,
    title_en: "2 Classic Men's Haircuts",
    title_si: "ක්ලැසික් කොණ්ඩ කැපීම් 2ක්",
    credit_quantity: 2,
    discount_percentage: 0,
    is_discount_eligible: false,
    preferred_barber_access: false,
    early_booking_access: false,
    created_at: new Date().toISOString(),
  },
  {
    id: "e1000000-0000-0000-0000-000000000004",
    plan_id: "p1000000-0000-0000-0000-000000000002",
    service_id: "s1000000-0000-0000-0000-000000000004",
    category_id: null,
    title_en: "1 Beard Trim & Shape",
    title_si: "රැවුල හැඩගැන්වීම 1ක්",
    credit_quantity: 1,
    discount_percentage: 0,
    is_discount_eligible: false,
    preferred_barber_access: false,
    early_booking_access: false,
    created_at: new Date().toISOString(),
  },
  {
    id: "e1000000-0000-0000-0000-000000000005",
    plan_id: "p1000000-0000-0000-0000-000000000002",
    service_id: null,
    category_id: null,
    title_en: "5% Off Eligible Add-ons & Early Booking",
    title_si: "අමතර සේවාවන් සඳහා 5%ක වට්ටමක් සහ කල්තියා වෙන්කිරීම්",
    credit_quantity: 0,
    discount_percentage: 5,
    is_discount_eligible: true,
    preferred_barber_access: false,
    early_booking_access: true,
    created_at: new Date().toISOString(),
  },
  // Signature
  {
    id: "e1000000-0000-0000-0000-000000000006",
    plan_id: "p1000000-0000-0000-0000-000000000003",
    service_id: "s1000000-0000-0000-0000-000000000001",
    category_id: null,
    title_en: "2 Classic Men's Haircuts",
    title_si: "ක්ලැසික් කොණ්ඩ කැපීම් 2ක්",
    credit_quantity: 2,
    discount_percentage: 0,
    is_discount_eligible: false,
    preferred_barber_access: false,
    early_booking_access: false,
    created_at: new Date().toISOString(),
  },
  {
    id: "e1000000-0000-0000-0000-000000000007",
    plan_id: "p1000000-0000-0000-0000-000000000003",
    service_id: "s1000000-0000-0000-0000-000000000004",
    category_id: null,
    title_en: "2 Beard Trims & Shaping",
    title_si: "රැවුල හැඩගැන්වීම් 2ක්",
    credit_quantity: 2,
    discount_percentage: 0,
    is_discount_eligible: false,
    preferred_barber_access: false,
    early_booking_access: false,
    created_at: new Date().toISOString(),
  },
  {
    id: "e1000000-0000-0000-0000-000000000008",
    plan_id: "p1000000-0000-0000-0000-000000000003",
    service_id: "s1000000-0000-0000-0000-000000000007",
    category_id: null,
    title_en: "1 Herbal Oil Head Massage",
    title_si: "තෙල් හිස සම්බාහනය 1ක්",
    credit_quantity: 1,
    discount_percentage: 0,
    is_discount_eligible: false,
    preferred_barber_access: false,
    early_booking_access: false,
    created_at: new Date().toISOString(),
  },
  {
    id: "e1000000-0000-0000-0000-000000000009",
    plan_id: "p1000000-0000-0000-0000-000000000003",
    service_id: null,
    category_id: "c1000000-0000-0000-0000-000000000004",
    title_en: "1 Refreshing Hair Wash",
    title_si: "හිසකෙස් සේදීම 1ක්",
    credit_quantity: 1,
    discount_percentage: 0,
    is_discount_eligible: false,
    preferred_barber_access: false,
    early_booking_access: false,
    created_at: new Date().toISOString(),
  },
  {
    id: "e1000000-0000-0000-0000-000000000010",
    plan_id: "p1000000-0000-0000-0000-000000000003",
    service_id: null,
    category_id: null,
    title_en: "10% Off Add-ons, Preferred Barber & Early Access",
    title_si: "10%ක වට්ටමක්, කැමති බාබර්වරයා තෝරාගැනීම සහ කල්තියා වෙන්කිරීම්",
    credit_quantity: 0,
    discount_percentage: 10,
    is_discount_eligible: true,
    preferred_barber_access: true,
    early_booking_access: true,
    created_at: new Date().toISOString(),
  },
];

// In-memory store for fallback/tests
let memoryPlans: MembershipPlan[] = [...BASELINE_MEMBERSHIP_PLANS];
let memoryEntitlements: MembershipEntitlement[] = [...BASELINE_ENTITLEMENTS];

export function resetMemoryPlansForTesting(): void {
  memoryPlans = JSON.parse(JSON.stringify(BASELINE_MEMBERSHIP_PLANS));
  memoryEntitlements = JSON.parse(JSON.stringify(BASELINE_ENTITLEMENTS));
}

interface SupabaseQueryFilter<T> {
  eq: (col: string, val: unknown) => SupabaseQueryFilter<T>;
  in: (col: string, vals: string[]) => SupabaseQueryFilter<T>;
  order: (col: string, opts: { ascending: boolean }) => Promise<{ data: T[] | null; error: { message: string } | null }>;
  select: (cols?: string) => SupabaseQueryFilter<T>;
  single: () => Promise<{ data: T | null; error: { message: string } | null }>;
  then: Promise<{ data: T[] | null; error: { message: string } | null }>["then"];
}

interface SupabaseQueryTable<T> {
  select: (cols?: string) => SupabaseQueryFilter<T>;
  insert: (values: unknown) => {
    select: () => {
      single: () => Promise<{ data: T | null; error: { message: string } | null }>;
    } & Promise<{ data: T[] | null; error: { message: string } | null }>;
  };
  update: (values: unknown) => {
    eq: (col: string, val: unknown) => {
      select: () => {
        single: () => Promise<{ data: T | null; error: { message: string } | null }>;
      };
    };
  };
  delete: () => {
    eq: (col: string, val: unknown) => Promise<{ error: { message: string } | null }>;
  };
}

/**
 * Public discovery: Fetch active and published membership plans.
 * Draft or unapproved packages are strictly excluded from public view.
 */
export async function getPublicMembershipPlans(): Promise<MembershipPlanWithEntitlements[]> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    const published = memoryPlans.filter((p) => p.is_active && p.is_published);
    return published.map((plan) => ({
      ...plan,
      entitlements: memoryEntitlements.filter((e) => e.plan_id === plan.id),
    }));
  }

  try {
    const supabase = await getSupabaseServerClient();
    const plansTable = supabase.from("membership_plans") as unknown as SupabaseQueryTable<MembershipPlan>;
    const { data: plans, error: planError } = await plansTable
      .select("*")
      .eq("is_active", true)
      .eq("is_published", true)
      .order("display_order", { ascending: true });

    if (planError || !plans) {
      const published = memoryPlans.filter((p) => p.is_active && p.is_published);
      return published.map((plan) => ({
        ...plan,
        entitlements: memoryEntitlements.filter((e) => e.plan_id === plan.id),
      }));
    }

    const typedPlans = plans;
    const planIds = typedPlans.map((p) => p.id);
    if (planIds.length === 0) return [];

    const entitlementsTable = supabase.from("membership_entitlements") as unknown as SupabaseQueryTable<MembershipEntitlement>;
    const { data: entitlements } = await entitlementsTable
      .select("*")
      .in("plan_id", planIds);

    const safeEntitlements = entitlements || [];

    return typedPlans.map((plan) => ({
      ...plan,
      entitlements: safeEntitlements.filter((e) => e.plan_id === plan.id),
    }));
  } catch {
    const published = memoryPlans.filter((p) => p.is_active && p.is_published);
    return published.map((plan) => ({
      ...plan,
      entitlements: memoryEntitlements.filter((e) => e.plan_id === plan.id),
    }));
  }
}

/**
 * Admin: Fetch all membership plans including draft, inactive, and unapproved packages.
 * Restricted to manager, admin, or owner.
 */
export async function getAdminMembershipPlans(): Promise<MembershipPlanWithEntitlements[]> {
  await requireAuthUser("manager");

  if (!process.env.SUPABASE_SERVICE_ROLE_KEY || !process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return memoryPlans.map((plan) => ({
      ...plan,
      entitlements: memoryEntitlements.filter((e) => e.plan_id === plan.id),
    }));
  }

  try {
    const admin = getSupabaseAdminClient();
    const plansTable = admin.from("membership_plans") as unknown as SupabaseQueryTable<MembershipPlan>;
    const { data: plans, error: planError } = await plansTable
      .select("*")
      .order("display_order", { ascending: true });

    if (planError || !plans) {
      return memoryPlans.map((plan) => ({
        ...plan,
        entitlements: memoryEntitlements.filter((e) => e.plan_id === plan.id),
      }));
    }

    const typedPlans = plans;
    const planIds = typedPlans.map((p) => p.id);
    const entitlementsTable = admin.from("membership_entitlements") as unknown as SupabaseQueryTable<MembershipEntitlement>;
    const { data: entitlements } = await entitlementsTable
      .select("*")
      .in("plan_id", planIds);

    const safeEntitlements = entitlements || [];

    return typedPlans.map((plan) => ({
      ...plan,
      entitlements: safeEntitlements.filter((e) => e.plan_id === plan.id),
    }));
  } catch {
    return memoryPlans.map((plan) => ({
      ...plan,
      entitlements: memoryEntitlements.filter((e) => e.plan_id === plan.id),
    }));
  }
}

/**
 * Admin: Fetch a single plan by ID.
 */
export async function getMembershipPlanById(id: string): Promise<MembershipPlanWithEntitlements | null> {
  const plans = await getAdminMembershipPlans();
  return plans.find((p) => p.id === id) || null;
}

/**
 * Admin: Create or update a membership plan.
 * Validates whole rupee price, positive cycle days, and bilingual fields.
 */
export async function upsertMembershipPlan(input: UpsertPlanInput): Promise<MembershipPlan> {
  await requireAuthUser("manager");

  if (!input.name_en?.trim() || !input.name_si?.trim()) {
    throw new Error("Bilingual plan names (English and Sinhala) are required.");
  }

  if (typeof input.price_lkr !== "number" || input.price_lkr < 0 || !Number.isInteger(input.price_lkr)) {
    throw new Error("Plan price must be a non-negative whole rupee integer.");
  }

  const cycleDays = input.cycle_days ?? 30;
  if (cycleDays <= 0 || !Number.isInteger(cycleDays)) {
    throw new Error("Cycle days must be a positive integer.");
  }

  const normalizedCode = input.code.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "_");

  if (!process.env.SUPABASE_SERVICE_ROLE_KEY || !process.env.NEXT_PUBLIC_SUPABASE_URL) {
    const existingIndex = memoryPlans.findIndex((p) => (input.id && p.id === input.id) || p.code === normalizedCode);
    const now = new Date().toISOString();

    if (existingIndex >= 0 && memoryPlans[existingIndex]) {
      const existing = memoryPlans[existingIndex]!;
      const updated: MembershipPlan = {
        id: existing.id,
        code: normalizedCode,
        name_en: input.name_en.trim(),
        name_si: input.name_si.trim(),
        description_en: input.description_en !== undefined ? input.description_en : existing.description_en,
        description_si: input.description_si !== undefined ? input.description_si : existing.description_si,
        price_lkr: input.price_lkr,
        cycle_days: cycleDays,
        currency: "LKR",
        is_active: input.is_active !== undefined ? input.is_active : existing.is_active,
        is_published: input.is_published !== undefined ? input.is_published : existing.is_published,
        display_order: input.display_order !== undefined ? input.display_order : existing.display_order,
        terms_en: input.terms_en !== undefined ? input.terms_en : existing.terms_en,
        terms_si: input.terms_si !== undefined ? input.terms_si : existing.terms_si,
        created_at: existing.created_at,
        updated_at: now,
      };
      memoryPlans[existingIndex] = updated;
      return updated;
    } else {
      const created: MembershipPlan = {
        id: input.id || `p_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        code: normalizedCode,
        name_en: input.name_en.trim(),
        name_si: input.name_si.trim(),
        description_en: input.description_en ?? null,
        description_si: input.description_si ?? null,
        price_lkr: input.price_lkr,
        currency: "LKR",
        cycle_days: cycleDays,
        is_active: input.is_active ?? true,
        is_published: input.is_published ?? false,
        display_order: input.display_order ?? memoryPlans.length + 1,
        terms_en: input.terms_en ?? null,
        terms_si: input.terms_si ?? null,
        created_at: now,
        updated_at: now,
      };
      memoryPlans.push(created);
      return created;
    }
  }

  const admin = getSupabaseAdminClient();
  const payload = {
    code: normalizedCode,
    name_en: input.name_en.trim(),
    name_si: input.name_si.trim(),
    description_en: input.description_en ?? null,
    description_si: input.description_si ?? null,
    price_lkr: input.price_lkr,
    currency: "LKR",
    cycle_days: cycleDays,
    is_active: input.is_active ?? true,
    is_published: input.is_published ?? false,
    display_order: input.display_order ?? 0,
    terms_en: input.terms_en ?? null,
    terms_si: input.terms_si ?? null,
    updated_at: new Date().toISOString(),
  };

  const table = admin.from("membership_plans") as unknown as SupabaseQueryTable<MembershipPlan>;

  if (input.id) {
    const { data, error } = await table
      .update(payload)
      .eq("id", input.id)
      .select()
      .single();
    if (error || !data) throw new Error(error?.message || "Failed to update membership plan.");
    return data;
  } else {
    const { data, error } = await table
      .insert(payload)
      .select()
      .single();
    if (error || !data) throw new Error(error?.message || "Failed to create membership plan.");
    return data;
  }
}

/**
 * Admin: Configure entitlements for a plan.
 * Replaces existing entitlements for the given plan.
 * Guardrails: No unlimited entitlements (credit_quantity >= 0), discount 0-100%.
 */
export async function setPlanEntitlements(
  planId: string,
  entitlements: EntitlementInput[]
): Promise<MembershipEntitlement[]> {
  await requireAuthUser("manager");

  for (const ent of entitlements) {
    if (!ent.title_en?.trim() || !ent.title_si?.trim()) {
      throw new Error("Entitlement bilingual titles (English and Sinhala) are required.");
    }
    if (typeof ent.credit_quantity !== "number" || ent.credit_quantity < 0 || !Number.isInteger(ent.credit_quantity)) {
      throw new Error("Entitlement credit quantity must be a non-negative integer. Unlimited credits are prohibited.");
    }
    const discount = ent.discount_percentage ?? 0;
    if (discount < 0 || discount > 100 || !Number.isInteger(discount)) {
      throw new Error("Discount percentage must be an integer between 0 and 100.");
    }
  }

  if (!process.env.SUPABASE_SERVICE_ROLE_KEY || !process.env.NEXT_PUBLIC_SUPABASE_URL) {
    // Remove existing
    memoryEntitlements = memoryEntitlements.filter((e) => e.plan_id !== planId);
    const createdList: MembershipEntitlement[] = entitlements.map((ent, i) => ({
      id: ent.id || `e_${Date.now()}_${i}`,
      plan_id: planId,
      service_id: ent.service_id ?? null,
      category_id: ent.category_id ?? null,
      title_en: ent.title_en.trim(),
      title_si: ent.title_si.trim(),
      credit_quantity: ent.credit_quantity,
      discount_percentage: ent.discount_percentage ?? 0,
      is_discount_eligible: ent.is_discount_eligible ?? false,
      preferred_barber_access: ent.preferred_barber_access ?? false,
      early_booking_access: ent.early_booking_access ?? false,
      created_at: new Date().toISOString(),
    }));
    memoryEntitlements.push(...createdList);
    return createdList;
  }

  const admin = getSupabaseAdminClient();
  const table = admin.from("membership_entitlements") as unknown as SupabaseQueryTable<MembershipEntitlement>;

  // Delete existing entitlements for this plan
  await table.delete().eq("plan_id", planId);

  if (entitlements.length === 0) return [];

  const records = entitlements.map((ent) => ({
    plan_id: planId,
    service_id: ent.service_id ?? null,
    category_id: ent.category_id ?? null,
    title_en: ent.title_en.trim(),
    title_si: ent.title_si.trim(),
    credit_quantity: ent.credit_quantity,
    discount_percentage: ent.discount_percentage ?? 0,
    is_discount_eligible: ent.is_discount_eligible ?? false,
    preferred_barber_access: ent.preferred_barber_access ?? false,
    early_booking_access: ent.early_booking_access ?? false,
  }));

  const { data, error } = await table.insert(records).select();

  if (error || !data) throw new Error(error?.message || "Failed to set plan entitlements.");
  return data;
}

/**
 * Admin: Toggle publication state of a plan.
 * Unapproved or draft prices cannot be made public without explicit owner/manager approval.
 */
export async function togglePlanPublished(planId: string, isPublished: boolean): Promise<MembershipPlan> {
  await requireAuthUser("manager");

  if (!process.env.SUPABASE_SERVICE_ROLE_KEY || !process.env.NEXT_PUBLIC_SUPABASE_URL) {
    const plan = memoryPlans.find((p) => p.id === planId);
    if (!plan) throw new Error("Plan not found.");
    plan.is_published = isPublished;
    plan.updated_at = new Date().toISOString();
    return plan;
  }

  const admin = getSupabaseAdminClient();
  const table = admin.from("membership_plans") as unknown as SupabaseQueryTable<MembershipPlan>;
  const { data, error } = await table
    .update({ is_published: isPublished, updated_at: new Date().toISOString() })
    .eq("id", planId)
    .select()
    .single();

  if (error || !data) throw new Error(error?.message || "Failed to toggle plan publication.");
  return data;
}

/**
 * Server-side discount calculation for add-on services under membership entitlements.
 * Non-stacking rule: Evaluates all applicable discount rules and applies the single highest
 * percentage, preventing unexpected discount stacking.
 */
export function calculateEntitlementDiscount(
  entitlements: MembershipEntitlement[],
  servicePriceLkr: number,
  isAddOn: boolean = false
): {
  discountPercentage: number;
  discountLkr: number;
  finalPriceLkr: number;
} {
  if (servicePriceLkr <= 0 || !isAddOn || entitlements.length === 0) {
    return { discountPercentage: 0, discountLkr: 0, finalPriceLkr: servicePriceLkr };
  }

  // Find all discount-eligible entitlement rules
  const eligibleRules = entitlements.filter(
    (e) => e.is_discount_eligible && e.discount_percentage > 0
  );

  if (eligibleRules.length === 0) {
    return { discountPercentage: 0, discountLkr: 0, finalPriceLkr: servicePriceLkr };
  }

  // Non-stacking: take the maximum discount percentage among eligible rules
  const maxDiscountPercentage = Math.min(
    100,
    Math.max(...eligibleRules.map((r) => r.discount_percentage))
  );

  const discountLkr = Math.round((servicePriceLkr * maxDiscountPercentage) / 100);
  const finalPriceLkr = Math.max(0, servicePriceLkr - discountLkr);

  return {
    discountPercentage: maxDiscountPercentage,
    discountLkr,
    finalPriceLkr,
  };
}

/**
 * Generates an immutable snapshot of a plan and its entitlements at the time of purchase.
 * Guarantees that future plan edits do not alter existing members' terms or credit balances.
 */
export function createPlanSnapshot(
  plan: MembershipPlan,
  entitlements?: MembershipEntitlement[]
): PlanSnapshot {
  const safeEntitlements =
    entitlements ||
    (plan as { entitlements?: MembershipEntitlement[] }).entitlements ||
    [];

  return {
    plan_id: plan.id,
    code: plan.code,
    name_en: plan.name_en,
    name_si: plan.name_si,
    description_en: plan.description_en,
    description_si: plan.description_si,
    price_lkr: plan.price_lkr,
    currency: "LKR",
    cycle_days: plan.cycle_days,
    terms_en: plan.terms_en,
    terms_si: plan.terms_si,
    snapshotted_at: new Date().toISOString(),
    entitlements: safeEntitlements.map((e) => ({
      id: e.id,
      service_id: e.service_id,
      category_id: e.category_id,
      title_en: e.title_en,
      title_si: e.title_si,
      credit_quantity: e.credit_quantity,
      discount_percentage: e.discount_percentage,
      is_discount_eligible: e.is_discount_eligible,
      preferred_barber_access: e.preferred_barber_access,
      early_booking_access: e.early_booking_access,
    })),
  };
}
