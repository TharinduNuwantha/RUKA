import type { UserRole } from "@/types/database";

/**
 * Client-safe role hierarchy check.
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
