import { getSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabaseAdminClient } from "@/server/supabase/admin";
import type { UserRole, Database } from "@/types/database";
import { hasRequiredRole } from "@/lib/auth/roles";

export { hasRequiredRole };

export interface AuthSessionUser {
  id: string;
  email: string | null;
  role: UserRole;
  displayName: string;
  preferredLocale: "en" | "si";
}

/**
 * Server-side session resolver for authenticated user and role.
 */
export async function getAuthenticatedUser(): Promise<AuthSessionUser | null> {
  try {
    const supabase = await getSupabaseServerClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) return null;

    // Fetch user profile from public.profiles
    const { data } = await supabase
      .from("profiles")
      .select("display_name, preferred_locale, role")
      .eq("id", user.id)
      .single();

    const profile = data as { display_name?: string; preferred_locale?: "en" | "si"; role?: UserRole } | null;
    const role: UserRole = profile?.role ?? "customer";

    return {
      id: user.id,
      email: user.email ?? null,
      role,
      displayName: profile?.display_name ?? user.email?.split("@")[0] ?? "User",
      preferredLocale: profile?.preferred_locale ?? "en",
    };
  } catch {
    return null;
  }
}

/**
 * Permission checks:
 * - isOwner: 'owner'
 * - isAdmin: 'owner' | 'admin'
 * - isManager: 'owner' | 'admin' | 'manager'
 * - isStaff: 'owner' | 'admin' | 'manager' | 'receptionist' | 'barber' | 'staff'
 */
export function hasRequiredRole(
  userRole: UserRole,
  requiredLevel: "owner" | "admin" | "manager" | "staff"
): boolean {
  switch (requiredLevel) {
    case "owner":
      return userRole === "owner";
    case "admin":
      return userRole === "owner" || userRole === "admin";
    case "manager":
      return userRole === "owner" || userRole === "admin" || userRole === "manager";
    case "staff":
      return (
        userRole === "owner" ||
        userRole === "admin" ||
        userRole === "manager" ||
        userRole === "receptionist" ||
        userRole === "barber" ||
        userRole === "staff"
      );
    default:
      return false;
  }
}

/**
 * Strict server guard. Throws or returns 401/403 if unauthorized.
 */
export async function requireAuthUser(
  requiredRole: "owner" | "admin" | "manager" | "staff" = "staff"
) {
  const user = await getAuthenticatedUser();
  if (!user) {
    throw new Error("UNAUTHORIZED: Authentication required");
  }
  if (!hasRequiredRole(user.role, requiredRole)) {
    throw new Error(`FORBIDDEN: Requires ${requiredRole} privileges`);
  }
  return user;
}

/**
 * Admin bootstrap procedure for initial owner provisioning.
 * Can only be executed with server-side service role key, prevents self-escalation via client.
 */
export async function bootstrapOwnerAccount(userId: string, displayName: string, phone?: string) {
  const adminClient = getSupabaseAdminClient();

  type ProfileInsert = Database["public"]["Tables"]["profiles"]["Insert"];
  const profilePayload: ProfileInsert = {
    id: userId,
    display_name: displayName,
    phone: phone ?? null,
    role: "owner",
    preferred_locale: "en",
  };

  const { data, error } = await adminClient
    .from("profiles")
    .upsert(profilePayload)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to bootstrap owner: ${error.message}`);
  }

  return data;
}
