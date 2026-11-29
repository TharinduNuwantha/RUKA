import { getSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabaseAdminClient } from "@/server/supabase/admin";
import { requireAuthUser } from "@/server/auth/guards";
import type { Database } from "@/types/database";

export type ServiceCategory = Database["public"]["Tables"]["service_categories"]["Row"];
export type Service = Database["public"]["Tables"]["services"]["Row"];

export interface ServiceWithCategory extends Service {
  category?: ServiceCategory;
}

// Fallback baseline categories for uninitialized / offline environments
export const BASELINE_CATEGORIES: ServiceCategory[] = [
  {
    id: "c1000000-0000-0000-0000-000000000001",
    code: "haircuts",
    name_en: "Haircuts",
    name_si: "කොණ්ඩ කැපීම",
    description_en: "Precision cuts and fades tailored to your style",
    description_si: "ඔබගේ විලාසිතාවට සරිලන කොණ්ඩ කැපීම්",
    display_order: 1,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "c1000000-0000-0000-0000-000000000002",
    code: "beard",
    name_en: "Beard & Shaving",
    name_si: "රැවුල කැපීම සහ සැකසීම",
    description_en: "Hot towel shaves, beard trimming and contouring",
    description_si: "උණුසුම් තුවා රැවුල කැපීම සහ හැඩගැන්වීම්",
    display_order: 2,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "c1000000-0000-0000-0000-000000000003",
    code: "head_massage",
    name_en: "Head Massage",
    name_si: "හිස සම්බාහනය",
    description_en: "Relaxing scalp and traditional herbal oil massage",
    description_si: "සාම්ප්‍රදායික තෙල් සහ හිස්කබල සම්බාහනය",
    display_order: 3,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "c1000000-0000-0000-0000-000000000004",
    code: "hair_wash",
    name_en: "Hair Wash",
    name_si: "හිසකෙස් සේදීම",
    description_en: "Refreshing hair wash, scalp cleanse and blow-dry",
    description_si: "හිසකෙස් පිරිසිදු කිරීම සහ වියළීම",
    display_order: 4,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "c1000000-0000-0000-0000-000000000005",
    code: "facial_skincare",
    name_en: "Facial & Skincare",
    name_si: "මුහුණ සහ සම රැකවරණය",
    description_en: "Revitalizing herbal scrubs and deep cleansing facials",
    description_si: "ස්වභාවික ඖෂධීය මුහුණ සහ සම සත්කාර",
    display_order: 5,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "c1000000-0000-0000-0000-000000000006",
    code: "hair_coloring",
    name_en: "Hair Coloring",
    name_si: "හිසකෙස් වර්ණ ගැන්වීම",
    description_en: "Natural grey blending, beard coloring and premium shades",
    description_si: "ස්වභාවික පැහැ ගැන්වීම සහ වර්ණ ගැන්වීම්",
    display_order: 6,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "c1000000-0000-0000-0000-000000000007",
    code: "treatments",
    name_en: "Hair Treatments",
    name_si: "හිසකෙස් ප්‍රතිකාර",
    description_en: "Deep conditioning and scalp repair treatments",
    description_si: "හිස්කබල පෝෂණය සහ ප්‍රතිකාර",
    display_order: 7,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "c1000000-0000-0000-0000-000000000008",
    code: "kids_haircuts",
    name_en: "Kids Haircuts",
    name_si: "ළමා කොණ්ඩ කැපීම්",
    description_en: "Patient and gentle haircuts for young gentlemen under 12",
    description_si: "අවුරුදු 12ට අඩු දරුවන් සඳහා කොණ්ඩ කැපීම",
    display_order: 8,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

// Fallback baseline services for uninitialized / offline environments
export const BASELINE_SERVICES: Service[] = [
  {
    id: "s1000000-0000-0000-0000-000000000001",
    category_id: "c1000000-0000-0000-0000-000000000001",
    code: "classic_haircut",
    name_en: "Classic Men's Haircut",
    name_si: "ක්ලැසික් කොණ්ඩ කැපීම",
    description_en: "Standard consultation, cut and precision finish",
    description_si: "සාම්ප්‍රදායික කොණ්ඩ කැපීම සහ නිමාව",
    price_lkr: 1500,
    duration_minutes: 30,
    buffer_minutes: 5,
    is_quote_required: false,
    is_active: true,
    display_order: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "s1000000-0000-0000-0000-000000000002",
    category_id: "c1000000-0000-0000-0000-000000000001",
    code: "skin_fade",
    name_en: "Skin Fade / Taper Fade",
    name_si: "ස්කින් ෆේඩ් / ටේපර් ෆේඩ්",
    description_en: "Seamless fade blending down to the skin",
    description_si: "නිරවද්‍ය ස්කින් ෆේඩ් විලාසිතාව",
    price_lkr: 1800,
    duration_minutes: 45,
    buffer_minutes: 5,
    is_quote_required: false,
    is_active: true,
    display_order: 2,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "s1000000-0000-0000-0000-000000000003",
    category_id: "c1000000-0000-0000-0000-000000000001",
    code: "scissor_cut",
    name_en: "Scissor Cut & Styling",
    name_si: "කතුරු කොණ්ඩ කැපීම සහ මෝස්තරය",
    description_en: "Full shear precision cut for longer or layered styles",
    description_si: "දිගු කෙස් සඳහා පූර්ණ කතුරු කැපීම සහ විලාසිතා",
    price_lkr: 1700,
    duration_minutes: 40,
    buffer_minutes: 5,
    is_quote_required: false,
    is_active: true,
    display_order: 3,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "s1000000-0000-0000-0000-000000000004",
    category_id: "c1000000-0000-0000-0000-000000000002",
    code: "beard_trim",
    name_en: "Beard Trim & Shape",
    name_si: "රැවුල හැඩගැන්වීම",
    description_en: "Beard detailing with hot towel and balm",
    description_si: "රැවුල කපා හැඩගැන්වීම සහ තුවා සත්කාරය",
    price_lkr: 600,
    duration_minutes: 20,
    buffer_minutes: 5,
    is_quote_required: false,
    is_active: true,
    display_order: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "s1000000-0000-0000-0000-000000000005",
    category_id: "c1000000-0000-0000-0000-000000000002",
    code: "clean_shave",
    name_en: "Traditional Clean Shave",
    name_si: "පිරිසිදු රැවුල කැපීම",
    description_en: "Classic straight-razor shave with warm lather",
    description_si: "සාම්ප්‍රදායික පිරිසිදු රේසර් රැවුල කැපීම",
    price_lkr: 800,
    duration_minutes: 25,
    buffer_minutes: 5,
    is_quote_required: false,
    is_active: true,
    display_order: 2,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "s1000000-0000-0000-0000-000000000007",
    category_id: "c1000000-0000-0000-0000-000000000003",
    code: "head_massage",
    name_en: "Herbal Oil Head Massage",
    name_si: "තෙල් හිස සම්බාහනය",
    description_en: "Soothing 20-minute scalp massage with herbal oil",
    description_si: "සුවපහසු ඖෂධීය තෙල් හිස සම්බාහනය",
    price_lkr: 900,
    duration_minutes: 20,
    buffer_minutes: 5,
    is_quote_required: false,
    is_active: true,
    display_order: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "s1000000-0000-0000-0000-000000000013",
    category_id: "c1000000-0000-0000-0000-000000000006",
    code: "custom_color",
    name_en: "Custom Fashion Color / Highlights",
    name_si: "විශේෂිත වර්ණ ගැන්වීම සහ හයිලයිට්ස්",
    description_en: "Custom tone formulation; final quote depends on hair length and condition",
    description_si: "කොණ්ඩයේ දිග සහ තත්ත්වය අනුව මිල තීරණය වේ",
    price_lkr: 4500,
    duration_minutes: 60,
    buffer_minutes: 15,
    is_quote_required: true,
    is_active: true,
    display_order: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "s1000000-0000-0000-0000-000000000015",
    category_id: "c1000000-0000-0000-0000-000000000007",
    code: "keratin_smooth",
    name_en: "Keratin Smooth Therapy",
    name_si: "කෙරටින් සුමුදු ප්‍රතිකාරය",
    description_en: "Professional hair smoothing therapy; quote consultation required",
    description_si: "කොණ්ඩය සිනිඳු කරන ප්‍රතිකාරය; උපදෙස් අනුව මිල තීරණය වේ",
    price_lkr: 6000,
    duration_minutes: 75,
    buffer_minutes: 15,
    is_quote_required: true,
    is_active: true,
    display_order: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "s1000000-0000-0000-0000-000000000016",
    category_id: "c1000000-0000-0000-0000-000000000008",
    code: "junior_cut",
    name_en: "Junior Haircut (Under 12)",
    name_si: "ළමා කොණ්ඩ කැපීම",
    description_en: "Patient and careful haircut tailored for children",
    description_si: "කුඩා දරුවන් සඳහා මනාව කොණ්ඩ කැපීම",
    price_lkr: 1000,
    duration_minutes: 25,
    buffer_minutes: 5,
    is_quote_required: false,
    is_active: true,
    display_order: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

/**
 * Public catalog fetch: Returns all active service categories and active services.
 * Seamlessly falls back to baseline fixtures if database is unconfigured.
 */
export async function getPublicCatalog(): Promise<{
  categories: ServiceCategory[];
  services: Service[];
}> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return {
      categories: BASELINE_CATEGORIES.filter((c) => c.is_active),
      services: BASELINE_SERVICES.filter((s) => s.is_active),
    };
  }

  try {
    const supabase = await getSupabaseServerClient();

    const [{ data: categories, error: catError }, { data: services, error: srvError }] =
      await Promise.all([
        supabase
          .from("service_categories")
          .select("*")
          .eq("is_active", true)
          .order("display_order", { ascending: true }),
        supabase
          .from("services")
          .select("*")
          .eq("is_active", true)
          .order("display_order", { ascending: true }),
      ]);

    if (catError || srvError || !categories || categories.length === 0) {
      return {
        categories: BASELINE_CATEGORIES.filter((c) => c.is_active),
        services: BASELINE_SERVICES.filter((s) => s.is_active),
      };
    }

    return {
      categories: categories as ServiceCategory[],
      services: (services as Service[]) || [],
    };
  } catch {
    return {
      categories: BASELINE_CATEGORIES.filter((c) => c.is_active),
      services: BASELINE_SERVICES.filter((s) => s.is_active),
    };
  }
}

/**
 * Admin: Fetch full catalog including inactive entries.
 * Restricted to manager, admin, or owner.
 */
export async function getAdminCatalog(): Promise<{
  categories: ServiceCategory[];
  services: Service[];
}> {
  await requireAuthUser("manager");

  if (!process.env.SUPABASE_SERVICE_ROLE_KEY || !process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return {
      categories: BASELINE_CATEGORIES,
      services: BASELINE_SERVICES,
    };
  }

  const adminClient = getSupabaseAdminClient();

  const [{ data: categories, error: catError }, { data: services, error: srvError }] =
    await Promise.all([
      adminClient.from("service_categories").select("*").order("display_order", { ascending: true }),
      adminClient.from("services").select("*").order("display_order", { ascending: true }),
    ]);

  if (catError || srvError || !categories) {
    return {
      categories: BASELINE_CATEGORIES,
      services: BASELINE_SERVICES,
    };
  }

  return {
    categories: categories as ServiceCategory[],
    services: (services as Service[]) || [],
  };
}

type SupabaseMutationTable<T> = {
  upsert: (values: unknown) => {
    select: () => {
      single: () => Promise<{ data: T | null; error: { message: string } | null }>;
    };
  };
  update: (values: unknown) => {
    eq: (col: string, val: unknown) => Promise<{ error: { message: string } | null }>;
  };
};

/**
 * Admin: Create or update a service.
 * Enforces business constraints: price_lkr >= 0, duration_minutes > 0.
 */
export async function upsertService(payload: {
  id?: string;
  category_id: string;
  code: string;
  name_en: string;
  name_si: string;
  description_en?: string;
  description_si?: string;
  price_lkr: number;
  duration_minutes: number;
  buffer_minutes?: number;
  is_quote_required?: boolean;
  is_active?: boolean;
  display_order?: number;
}): Promise<Service> {
  await requireAuthUser("manager");

  if (payload.price_lkr < 0) {
    throw new Error("Price in LKR must be non-negative");
  }
  if (payload.duration_minutes <= 0) {
    throw new Error("Service duration must be greater than zero");
  }

  const adminClient = getSupabaseAdminClient();
  const table = adminClient.from("services") as unknown as SupabaseMutationTable<Service>;

  const insertData = {
    ...payload,
    buffer_minutes: payload.buffer_minutes ?? 0,
    is_quote_required: payload.is_quote_required ?? false,
    is_active: payload.is_active ?? true,
    display_order: payload.display_order ?? 0,
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await table.upsert(insertData).select().single();

  if (error || !data) {
    throw new Error(`Failed to save service: ${error?.message || "Unknown database error"}`);
  }

  return data;
}

/**
 * Admin: Create or update a service category.
 */
export async function upsertCategory(payload: {
  id?: string;
  code: string;
  name_en: string;
  name_si: string;
  description_en?: string;
  description_si?: string;
  display_order?: number;
  is_active?: boolean;
}): Promise<ServiceCategory> {
  await requireAuthUser("manager");

  if (!payload.code.trim()) {
    throw new Error("Category code is required");
  }
  if (!payload.name_en.trim() || !payload.name_si.trim()) {
    throw new Error("Bilingual category names are required");
  }

  const adminClient = getSupabaseAdminClient();
  const table = adminClient.from("service_categories") as unknown as SupabaseMutationTable<ServiceCategory>;

  const insertData = {
    ...payload,
    display_order: payload.display_order ?? 0,
    is_active: payload.is_active ?? true,
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await table.upsert(insertData).select().single();

  if (error || !data) {
    throw new Error(`Failed to save category: ${error?.message || "Unknown database error"}`);
  }

  return data;
}

/**
 * Admin: Soft-deactivate a service so historical bookings remain intact.
 */
export async function toggleServiceActive(serviceId: string, isActive: boolean): Promise<void> {
  await requireAuthUser("manager");
  const adminClient = getSupabaseAdminClient();
  const table = adminClient.from("services") as unknown as SupabaseMutationTable<Service>;

  const { error } = await table
    .update({ is_active: isActive, updated_at: new Date().toISOString() })
    .eq("id", serviceId);

  if (error) {
    throw new Error(`Failed to update service status: ${error.message}`);
  }
}

/**
 * Admin: Reorder services.
 */
export async function reorderServices(
  orderUpdates: { id: string; display_order: number }[]
): Promise<void> {
  await requireAuthUser("manager");
  const adminClient = getSupabaseAdminClient();
  const table = adminClient.from("services") as unknown as SupabaseMutationTable<Service>;

  await Promise.all(
    orderUpdates.map(({ id, display_order }) => table.update({ display_order }).eq("id", id))
  );
}
