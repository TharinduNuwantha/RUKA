import { describe, expect, it, vi, beforeEach } from "vitest";
import {
  getPublicBarbers,
  saveStaffSchedule,
  saveStaffBreak,
  upsertBusinessClosure,
  upsertStaffMember,
  BASELINE_STAFF,
} from "@/server/staff/service";
import * as authGuards from "@/server/auth/guards";

describe("Staff Profiles, Skills & Operating Schedules (Task 8)", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe("Public Barber Directory & Privacy Sanitization", () => {
    it("returns active barbers with strictly approved public fields", async () => {
      const barbers = await getPublicBarbers();

      expect(barbers.length).toBeGreaterThan(0);
      barbers.forEach((barber) => {
        expect(barber.id).toBeTruthy();
        expect(barber.fullName).toBeTruthy();
        expect(Array.isArray(barber.serviceIds)).toBe(true);

        // Strict privacy check: ensure NO personal contact details or auth account properties leak
        const raw = barber as unknown as Record<string, unknown>;
        expect(raw.phone).toBeUndefined();
        expect(raw.email).toBeUndefined();
        expect(raw.profile_id).toBeUndefined();
        expect(raw.user_id).toBeUndefined();
      });
    });

    it("verifies skill mapping ensures barbers only offer assigned services", async () => {
      const barbers = await getPublicBarbers();
      const kasun = barbers.find((b) => b.nickname === "Kasun");

      expect(kasun).toBeDefined();
      expect(kasun!.serviceIds.length).toBeGreaterThan(0);
      // Classic haircut is assigned to Kasun
      expect(kasun!.serviceIds).toContain("s1000000-0000-0000-0000-000000000001");
    });
  });

  describe("Schedule & Shift Validation", () => {
    it("rejects shifts where shift_end precedes or equals shift_start", async () => {
      vi.spyOn(authGuards, "requireAuthUser").mockResolvedValue({
        id: "manager-uuid",
        email: "manager@rukabarber.lk",
        role: "manager",
        displayName: "Manager",
        preferredLocale: "en",
      });

      await expect(
        saveStaffSchedule(BASELINE_STAFF[0]!.id, [
          {
            day_of_week: 2, // Tuesday
            shift_start: "18:00:00",
            shift_end: "09:00:00", // Invalid: ends before start
            is_day_off: false,
          },
        ])
      ).rejects.toThrow(/must be after shift start time/);
    });

    it("rejects shifts with invalid day of week outside 0-6", async () => {
      vi.spyOn(authGuards, "requireAuthUser").mockResolvedValue({
        id: "manager-uuid",
        email: "manager@rukabarber.lk",
        role: "manager",
        displayName: "Manager",
        preferredLocale: "en",
      });

      await expect(
        saveStaffSchedule(BASELINE_STAFF[0]!.id, [
          {
            day_of_week: 7, // Invalid weekday
            shift_start: "09:00:00",
            shift_end: "18:00:00",
            is_day_off: false,
          },
        ])
      ).rejects.toThrow(/Invalid day of week/);
    });
  });

  describe("Staff Breaks & Holiday Closures", () => {
    it("rejects break where end_time is earlier than start_time", async () => {
      vi.spyOn(authGuards, "requireAuthUser").mockResolvedValue({
        id: "manager-uuid",
        email: "manager@rukabarber.lk",
        role: "manager",
        displayName: "Manager",
        preferredLocale: "en",
      });

      await expect(
        saveStaffBreak({
          staff_id: BASELINE_STAFF[0]!.id,
          break_name: "Lunch Break",
          start_time: "14:00:00",
          end_time: "13:00:00",
        })
      ).rejects.toThrow(/Break end time must be after start time/);
    });

    it("rejects empty break name", async () => {
      vi.spyOn(authGuards, "requireAuthUser").mockResolvedValue({
        id: "manager-uuid",
        email: "manager@rukabarber.lk",
        role: "manager",
        displayName: "Manager",
        preferredLocale: "en",
      });

      await expect(
        saveStaffBreak({
          staff_id: BASELINE_STAFF[0]!.id,
          break_name: "",
          start_time: "12:00:00",
          end_time: "13:00:00",
        })
      ).rejects.toThrow(/Break name is required/);
    });

    it("rejects business closures where end_date precedes start_date", async () => {
      vi.spyOn(authGuards, "requireAuthUser").mockResolvedValue({
        id: "manager-uuid",
        email: "manager@rukabarber.lk",
        role: "manager",
        displayName: "Manager",
        preferredLocale: "en",
      });

      await expect(
        upsertBusinessClosure({
          title: "Sinhala & Tamil New Year",
          start_date: "2026-04-14",
          end_date: "2026-04-12", // Invalid: precedes start date
          reason: "National holiday closure",
        })
      ).rejects.toThrow(/Closure end date cannot precede start date/);
    });
  });

  describe("Authorization & Permission Guards", () => {
    it("prevents unauthorized roles from mutating staff records", async () => {
      vi.spyOn(authGuards, "requireAuthUser").mockRejectedValue(
        new Error("Forbidden: Insufficient privileges. Required role: manager or higher.")
      );

      await expect(
        upsertStaffMember({
          full_name: "Unauthorized Staff",
        })
      ).rejects.toThrow(/Insufficient privileges/);
    });
  });
});
