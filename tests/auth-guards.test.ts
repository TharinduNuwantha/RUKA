import { describe, expect, it } from "vitest";
import { hasRequiredRole } from "@/server/auth/guards";
import type { UserRole } from "@/types/database";

describe("Role-Based Authorization Matrix (Task 09)", () => {
  it("verifies owner has all permissions", () => {
    const role: UserRole = "owner";
    expect(hasRequiredRole(role, "owner")).toBe(true);
    expect(hasRequiredRole(role, "admin")).toBe(true);
    expect(hasRequiredRole(role, "manager")).toBe(true);
    expect(hasRequiredRole(role, "staff")).toBe(true);
  });

  it("verifies admin has admin, manager, and staff permissions but not owner", () => {
    const role: UserRole = "admin";
    expect(hasRequiredRole(role, "owner")).toBe(false);
    expect(hasRequiredRole(role, "admin")).toBe(true);
    expect(hasRequiredRole(role, "manager")).toBe(true);
    expect(hasRequiredRole(role, "staff")).toBe(true);
  });

  it("verifies manager has manager and staff permissions only", () => {
    const role: UserRole = "manager";
    expect(hasRequiredRole(role, "owner")).toBe(false);
    expect(hasRequiredRole(role, "admin")).toBe(false);
    expect(hasRequiredRole(role, "manager")).toBe(true);
    expect(hasRequiredRole(role, "staff")).toBe(true);
  });

  it("verifies barber/receptionist/staff roles have staff access only", () => {
    const barber: UserRole = "barber";
    expect(hasRequiredRole(barber, "manager")).toBe(false);
    expect(hasRequiredRole(barber, "staff")).toBe(true);

    const receptionist: UserRole = "receptionist";
    expect(hasRequiredRole(receptionist, "manager")).toBe(false);
    expect(hasRequiredRole(receptionist, "staff")).toBe(true);
  });

  it("verifies customer is denied all operational/staff permissions", () => {
    const customer: UserRole = "customer";
    expect(hasRequiredRole(customer, "owner")).toBe(false);
    expect(hasRequiredRole(customer, "admin")).toBe(false);
    expect(hasRequiredRole(customer, "manager")).toBe(false);
    expect(hasRequiredRole(customer, "staff")).toBe(false);
  });
});
