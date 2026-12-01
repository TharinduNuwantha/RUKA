import { getSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabaseAdminClient } from "@/server/supabase/admin";
import { requireAuthUser } from "@/server/auth/guards";
import type { Database } from "@/types/database";

export type Staff = Database["public"]["Tables"]["staff"]["Row"];
export type StaffSchedule = Database["public"]["Tables"]["staff_schedules"]["Row"];
export type StaffBreak = Database["public"]["Tables"]["staff_breaks"]["Row"];
export type BusinessHour = Database["public"]["Tables"]["business_hours"]["Row"];
export type BusinessClosure = Database["public"]["Tables"]["business_closures"]["Row"];

/**
 * Publicly sanitized Barber record.
 * Strictly omits personal phone, email, internal profile IDs, or compensation.
 */
export interface PublicBarber {
  id: string;
  fullName: string;
  nickname: string | null;
  bioEn: string | null;
  bioSi: string | null;
  avatarUrl: string | null;
  serviceIds: string[];
}

export interface AdminStaffDetails extends Staff {
  serviceIds: string[];
  schedules?: StaffSchedule[];
}

export interface StaffScheduleInput {
  day_of_week: number;
  shift_start: string;
  shift_end: string;
  is_day_off: boolean;
}

// Fallback baseline staff for offline / unconfigured database environments
export const BASELINE_STAFF: Staff[] = [
  {
    id: "b1000000-0000-0000-0000-000000000001",
    profile_id: null,
    full_name: "Kasun Perera",
    nickname: "Kasun",
    bio_en:
      "Senior Master Barber with over 10 years of precision cutting experience in Colombo. Specialist in skin fades, classic pompadours, and straight razor beard detailing.",
    bio_si:
      "වසර 10කට වැඩි පළපුරුද්දක් සහිත ප්‍රධාන බාබර් ශිල්පී. ස්කින් ෆේඩ්, සාම්ප්‍රදායික කොණ්ඩ මෝස්තර සහ රේසර් රැවුල කැපීම පිළිබඳ විශේෂඥයෙකි.",
    avatar_url: "/images/barbers/kasun.jpg",
    is_active: true,
    display_order: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "b1000000-0000-0000-0000-000000000002",
    profile_id: null,
    full_name: "Dinuka Silva",
    nickname: "Dinuka",
    bio_en:
      "Precision stylist and modern hair texture specialist. Trained in advanced shear techniques and contemporary men's styling.",
    bio_si: "නවීන කොණ්ඩ මෝස්තර සහ කතුරු කැපීම් පිළිබඳ විශේෂඥ බාබර් ශිල්පී.",
    avatar_url: "/images/barbers/dinuka.jpg",
    is_active: true,
    display_order: 2,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "b1000000-0000-0000-0000-000000000003",
    profile_id: null,
    full_name: "Nuwan Fernando",
    nickname: "Nuwan",
    bio_en:
      "Craftsman dedicated to classic gentleman grooming, hot towel treatments, and traditional Ceylon herbal oil therapy.",
    bio_si: "උණුසුම් තුවා සත්කාර සහ සාම්ප්‍රදායික තෙල් සත්කාර පිළිබඳ නිපුන ශිල්පී.",
    avatar_url: "/images/barbers/nuwan.jpg",
    is_active: true,
    display_order: 3,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

export const BASELINE_STAFF_SERVICES: Record<string, string[]> = {
  "b1000000-0000-0000-0000-000000000001": [
    "11000000-0000-4000-8000-000000000001",
    "11000000-0000-4000-8000-000000000002",
    "11000000-0000-4000-8000-000000000003",
    "11000000-0000-4000-8000-000000000004",
    "11000000-0000-4000-8000-000000000005",
    "11000000-0000-4000-8000-000000000007",
  ],
  "b1000000-0000-0000-0000-000000000002": [
    "11000000-0000-4000-8000-000000000001",
    "11000000-0000-4000-8000-000000000002",
    "11000000-0000-4000-8000-000000000003",
    "11000000-0000-4000-8000-000000000012",
    "11000000-0000-4000-8000-000000000013",
  ],
  "b1000000-0000-0000-0000-000000000003": [
    "11000000-0000-4000-8000-000000000001",
    "11000000-0000-4000-8000-000000000004",
    "11000000-0000-4000-8000-000000000005",
    "11000000-0000-4000-8000-000000000007",
    "11000000-0000-4000-8000-000000000010",
  ],
};

export const BASELINE_BUSINESS_HOURS: BusinessHour[] = [
  { id: "bh-0", day_of_week: 0, open_time: "09:00:00", close_time: "20:00:00", is_closed: false, created_at: "" },
  { id: "bh-1", day_of_week: 1, open_time: "09:00:00", close_time: "20:00:00", is_closed: true, created_at: "" },
  { id: "bh-2", day_of_week: 2, open_time: "09:00:00", close_time: "20:00:00", is_closed: false, created_at: "" },
  { id: "bh-3", day_of_week: 3, open_time: "09:00:00", close_time: "20:00:00", is_closed: false, created_at: "" },
  { id: "bh-4", day_of_week: 4, open_time: "09:00:00", close_time: "20:00:00", is_closed: false, created_at: "" },
  { id: "bh-5", day_of_week: 5, open_time: "09:00:00", close_time: "20:00:00", is_closed: false, created_at: "" },
  { id: "bh-6", day_of_week: 6, open_time: "09:00:00", close_time: "20:00:00", is_closed: false, created_at: "" },
];

type PostgrestMutationTable<T> = {
  upsert: (values: unknown) => {
    select: () => {
      single: () => Promise<{ data: T | null; error: { message: string } | null }>;
    };
  };
  insert: (values: unknown) => Promise<{ error: { message: string } | null }>;
  delete: () => {
    eq: (col: string, val: unknown) => Promise<{ error: { message: string } | null }>;
  };
  update: (values: unknown) => {
    eq: (col: string, val: unknown) => Promise<{ error: { message: string } | null }>;
  };
};

/**
 * Public: Retrieve active barbers with strictly public data.
 */
export async function getPublicBarbers(): Promise<PublicBarber[]> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return BASELINE_STAFF.filter((s) => s.is_active).map((s) => ({
      id: s.id,
      fullName: s.full_name,
      nickname: s.nickname,
      bioEn: s.bio_en,
      bioSi: s.bio_si,
      avatarUrl: s.avatar_url,
      serviceIds: BASELINE_STAFF_SERVICES[s.id] || [],
    }));
  }

  try {
    const supabase = await getSupabaseServerClient();
    const [{ data: staffList }, { data: staffServices }] = await Promise.all([
      supabase.from("staff").select("*").eq("is_active", true).order("display_order", { ascending: true }),
      supabase.from("staff_services").select("staff_id, service_id"),
    ]);

    const typedStaff = (staffList as Staff[] | null) || [];
    const typedSkills = (staffServices as { staff_id: string; service_id: string }[] | null) || [];

    if (typedStaff.length === 0) {
      return BASELINE_STAFF.filter((s) => s.is_active).map((s) => ({
        id: s.id,
        fullName: s.full_name,
        nickname: s.nickname,
        bioEn: s.bio_en,
        bioSi: s.bio_si,
        avatarUrl: s.avatar_url,
        serviceIds: BASELINE_STAFF_SERVICES[s.id] || [],
      }));
    }

    return typedStaff.map((s) => {
      const skills = typedSkills
        .filter((ss) => ss.staff_id === s.id)
        .map((ss) => ss.service_id);

      return {
        id: s.id,
        fullName: s.full_name,
        nickname: s.nickname,
        bioEn: s.bio_en,
        bioSi: s.bio_si,
        avatarUrl: s.avatar_url,
        serviceIds: skills,
      };
    });
  } catch {
    return BASELINE_STAFF.filter((s) => s.is_active).map((s) => ({
      id: s.id,
      fullName: s.full_name,
      nickname: s.nickname,
      bioEn: s.bio_en,
      bioSi: s.bio_si,
      avatarUrl: s.avatar_url,
      serviceIds: BASELINE_STAFF_SERVICES[s.id] || [],
    }));
  }
}

/**
 * Admin: Retrieve all staff records with skills and schedule overview.
 * Requires manager or higher.
 */
export async function getAdminStaffList(): Promise<AdminStaffDetails[]> {
  await requireAuthUser("manager");

  if (!process.env.SUPABASE_SERVICE_ROLE_KEY || !process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return BASELINE_STAFF.map((s) => ({
      ...s,
      serviceIds: BASELINE_STAFF_SERVICES[s.id] || [],
    }));
  }

  const adminClient = getSupabaseAdminClient();
  const [{ data: staffList }, { data: staffServices }, { data: schedules }] = await Promise.all([
    adminClient.from("staff").select("*").order("display_order", { ascending: true }),
    adminClient.from("staff_services").select("staff_id, service_id"),
    adminClient.from("staff_schedules").select("*").order("day_of_week", { ascending: true }),
  ]);

  const typedStaff = (staffList as Staff[] | null) || [];
  const typedSkills = (staffServices as { staff_id: string; service_id: string }[] | null) || [];
  const typedSchedules = (schedules as StaffSchedule[] | null) || [];

  if (typedStaff.length === 0) {
    return BASELINE_STAFF.map((s) => ({
      ...s,
      serviceIds: BASELINE_STAFF_SERVICES[s.id] || [],
    }));
  }

  return typedStaff.map((s) => ({
    ...s,
    serviceIds: typedSkills
      .filter((ss) => ss.staff_id === s.id)
      .map((ss) => ss.service_id),
    schedules: typedSchedules.filter((sch) => sch.staff_id === s.id),
  }));
}

/**
 * Admin: Create or update a staff member.
 */
export async function upsertStaffMember(payload: {
  id?: string;
  profile_id?: string | null;
  full_name: string;
  nickname?: string | null;
  bio_en?: string | null;
  bio_si?: string | null;
  avatar_url?: string | null;
  is_active?: boolean;
  display_order?: number;
}): Promise<Staff> {
  await requireAuthUser("manager");

  if (!payload.full_name.trim()) {
    throw new Error("Staff member full name is required");
  }

  const adminClient = getSupabaseAdminClient();
  const table = adminClient.from("staff") as unknown as PostgrestMutationTable<Staff>;

  const insertData = {
    ...payload,
    is_active: payload.is_active ?? true,
    display_order: payload.display_order ?? 0,
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await table.upsert(insertData).select().single();

  if (error || !data) {
    throw new Error(`Failed to save staff member: ${error?.message || "Unknown database error"}`);
  }

  return data;
}

/**
 * Admin: Assign qualified services to a staff member.
 */
export async function setStaffServices(staffId: string, serviceIds: string[]): Promise<void> {
  await requireAuthUser("manager");
  const adminClient = getSupabaseAdminClient();

  const servicesTable = adminClient.from("staff_services") as unknown as PostgrestMutationTable<unknown>;

  // Remove existing skills
  await servicesTable.delete().eq("staff_id", staffId);

  // Insert new skills if any
  if (serviceIds.length > 0) {
    const rows = serviceIds.map((serviceId) => ({
      staff_id: staffId,
      service_id: serviceId,
    }));
    const { error } = await servicesTable.insert(rows);
    if (error) {
      throw new Error(`Failed to assign services to staff: ${error.message}`);
    }
  }
}

/**
 * Admin: Soft-deactivate a staff member.
 */
export async function toggleStaffActive(staffId: string, isActive: boolean): Promise<void> {
  await requireAuthUser("manager");
  const adminClient = getSupabaseAdminClient();
  const table = adminClient.from("staff") as unknown as PostgrestMutationTable<Staff>;

  const { error } = await table
    .update({ is_active: isActive, updated_at: new Date().toISOString() })
    .eq("id", staffId);

  if (error) {
    throw new Error(`Failed to toggle staff status: ${error.message}`);
  }
}

/**
 * Admin: Save weekly shifts for a staff member.
 * Validates: shift_end > shift_start, day_of_week between 0 and 6.
 */
export async function saveStaffSchedule(
  staffId: string,
  schedules: StaffScheduleInput[]
): Promise<void> {
  await requireAuthUser("manager");

  for (const s of schedules) {
    if (s.day_of_week < 0 || s.day_of_week > 6) {
      throw new Error("Invalid day of week. Must be between 0 (Sunday) and 6 (Saturday).");
    }

    if (!s.is_day_off) {
      if (!s.shift_start || !s.shift_end) {
        throw new Error("Shift start and end times are required for scheduled working days.");
      }
      if (s.shift_end <= s.shift_start) {
        throw new Error(`Shift end time (${s.shift_end}) must be after shift start time (${s.shift_start}).`);
      }
    }
  }

  const adminClient = getSupabaseAdminClient();
  const table = adminClient.from("staff_schedules") as unknown as PostgrestMutationTable<unknown>;

  await table.delete().eq("staff_id", staffId);

  const rows = schedules.map((s) => ({
    staff_id: staffId,
    day_of_week: s.day_of_week,
    shift_start: s.shift_start,
    shift_end: s.shift_end,
    is_day_off: s.is_day_off,
  }));

  const { error } = await table.insert(rows);
  if (error) {
    throw new Error(`Failed to save staff schedule: ${error.message}`);
  }
}

/**
 * Admin: Save a staff break period.
 * Validates: end_time > start_time.
 */
export async function saveStaffBreak(payload: {
  staff_id: string;
  break_name: string;
  start_time: string;
  end_time: string;
  day_of_week?: number;
  specific_date?: string;
}): Promise<void> {
  await requireAuthUser("manager");

  if (!payload.break_name.trim()) {
    throw new Error("Break name is required (e.g. Lunch Break, Tea Break).");
  }
  if (payload.end_time <= payload.start_time) {
    throw new Error("Break end time must be after start time.");
  }

  const adminClient = getSupabaseAdminClient();
  const table = adminClient.from("staff_breaks") as unknown as PostgrestMutationTable<unknown>;

  const { error } = await table.insert(payload);
  if (error) {
    throw new Error(`Failed to save staff break: ${error.message}`);
  }
}

/**
 * Retrieve salon business hours.
 */
export async function getBusinessHours(): Promise<BusinessHour[]> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return BASELINE_BUSINESS_HOURS;
  }

  try {
    const supabase = await getSupabaseServerClient();
    const { data } = await supabase.from("business_hours").select("*").order("day_of_week", { ascending: true });
    return (data as BusinessHour[]) || BASELINE_BUSINESS_HOURS;
  } catch {
    return BASELINE_BUSINESS_HOURS;
  }
}

/**
 * Admin: Save or update salon business closures (holidays, special closures).
 * Validates: end_date >= start_date.
 */
export async function upsertBusinessClosure(payload: {
  id?: string;
  title: string;
  start_date: string;
  end_date: string;
  reason?: string;
}): Promise<void> {
  await requireAuthUser("manager");

  if (!payload.title.trim()) {
    throw new Error("Closure title is required.");
  }
  if (payload.end_date < payload.start_date) {
    throw new Error("Closure end date cannot precede start date.");
  }

  const adminClient = getSupabaseAdminClient();
  const table = adminClient.from("business_closures") as unknown as PostgrestMutationTable<unknown>;

  const { error } = await table.upsert(payload).select().single();
  if (error) {
    throw new Error(`Failed to save business closure: ${error.message}`);
  }
}
