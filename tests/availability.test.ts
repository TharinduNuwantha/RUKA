import { describe, expect, it } from "vitest";
import { getAvailableSlots } from "@/server/booking/availability";
import {
  colomboTimeToUtcDate,
  getDayOfWeekForDateString,
  getColomboParts,
  timeStringToMinutes,
  minutesToTimeString,
  intervalsOverlap,
} from "@/lib/datetime";

describe("Availability Engine & Slot Calculation (Task 11)", () => {
  // Tuesday in future: 2026-12-01 (Kasun is working 09:00 - 18:00, Break 13:00 - 14:00)
  const TUESDAY_DATE = "2026-12-01";
  // Monday in future: 2026-12-07 (Salon is closed on Mondays)
  const MONDAY_DATE = "2026-12-07";

  const KASUN_ID = "b1000000-0000-0000-0000-000000000001";
  const CLASSIC_HAIRCUT_ID = "s1000000-0000-0000-0000-000000000001"; // 30 min, LKR 1,500, 5 min buffer
  const BEARD_TRIM_ID = "s1000000-0000-0000-0000-000000000004"; // 20 min, LKR 600, 5 min buffer
  const SKIN_FADE_ID = "s1000000-0000-0000-0000-000000000002"; // Kasun/Dinuka skill, Nuwan does not have

  describe("Timezone & Date Utilities (Asia/Colombo)", () => {
    it("correctly identifies day of week for Colombo dates", () => {
      expect(getDayOfWeekForDateString("2026-12-01")).toBe(2); // Tuesday
      expect(getDayOfWeekForDateString("2026-12-07")).toBe(1); // Monday
      expect(getDayOfWeekForDateString("2026-12-06")).toBe(0); // Sunday
    });

    it("accurately converts Colombo local time to authoritative UTC Date", () => {
      // 10:00 AM in Colombo (UTC+05:30) is 04:30 AM UTC
      const utcDate = colomboTimeToUtcDate("2026-12-01", "10:00:00");
      expect(utcDate.toISOString()).toBe("2026-12-01T04:30:00.000Z");

      // Check Colombo parts roundtrip
      const parts = getColomboParts(utcDate);
      expect(parts.year).toBe(2026);
      expect(parts.month).toBe(12);
      expect(parts.day).toBe(1);
      expect(parts.hours).toBe(10);
      expect(parts.minutes).toBe(0);
    });

    it("correctly computes interval overlaps", () => {
      // Overlapping: [600, 645) and [630, 660)
      expect(intervalsOverlap(600, 645, 630, 660)).toBe(true);
      // Non-overlapping contiguous: [600, 645) and [645, 690)
      expect(intervalsOverlap(600, 645, 645, 690)).toBe(false);
      // Non-overlapping disjoint: [600, 645) and [700, 730)
      expect(intervalsOverlap(600, 645, 700, 730)).toBe(false);
    });
  });

  describe("Salon Operating Hours & Weekly Holiday", () => {
    it("reports salon closed and returns zero slots on weekly closure (Monday)", async () => {
      const result = await getAvailableSlots({
        date: MONDAY_DATE,
        serviceIds: [CLASSIC_HAIRCUT_ID],
      });

      expect(result.isClosed).toBe(true);
      expect(result.slots.length).toBe(0);
      expect(result.suggestedDates).toBeDefined();
      expect(result.suggestedDates!.length).toBeGreaterThan(0);
    });

    it("generates slots on normal operating days (Tuesday)", async () => {
      const result = await getAvailableSlots({
        date: TUESDAY_DATE,
        serviceIds: [CLASSIC_HAIRCUT_ID],
        staffId: KASUN_ID,
      });

      expect(result.isClosed).toBe(false);
      expect(result.totalDurationMinutes).toBe(30);
      expect(result.totalPriceLkr).toBe(1500);
      expect(result.slots.length).toBeGreaterThan(0);
    });
  });

  describe("Staff Shifts, Working Windows & Breaks", () => {
    it("excludes candidate slots that overlap with staff break periods", async () => {
      // Kasun has lunch break 13:00 - 14:00 (780 - 840 mins)
      const result = await getAvailableSlots({
        date: TUESDAY_DATE,
        serviceIds: [CLASSIC_HAIRCUT_ID],
        staffId: KASUN_ID,
      });

      // No slot should start or run through 13:00 - 14:00 Colombo time
      const breakStartUtc = colomboTimeToUtcDate(TUESDAY_DATE, "13:00:00").getTime();
      const breakEndUtc = colomboTimeToUtcDate(TUESDAY_DATE, "14:00:00").getTime();

      result.slots.forEach((slot) => {
        const slotStart = new Date(slot.startTime).getTime();
        const slotEnd = new Date(slot.endTime).getTime();

        const overlapsLunch = slotStart < breakEndUtc && slotEnd > breakStartUtc;
        expect(overlapsLunch).toBe(false);
      });
    });

    it("ensures slots do not exceed the staff shift end time", async () => {
      // Kasun shift ends at 18:00 (1080 mins)
      const result = await getAvailableSlots({
        date: TUESDAY_DATE,
        serviceIds: [CLASSIC_HAIRCUT_ID],
        staffId: KASUN_ID,
      });

      const shiftEndUtc = colomboTimeToUtcDate(TUESDAY_DATE, "18:00:00").getTime();

      result.slots.forEach((slot) => {
        const slotEnd = new Date(slot.endTime).getTime();
        expect(slotEnd).toBeLessThanOrEqual(shiftEndUtc);
      });
    });
  });

  describe("Multi-Service Summation & Buffer Times", () => {
    it("correctly sums duration and price across multiple bundled services", async () => {
      // Haircut (30m, LKR 1500) + Beard Trim (20m, LKR 600) = 50m, LKR 2100
      const result = await getAvailableSlots({
        date: TUESDAY_DATE,
        serviceIds: [CLASSIC_HAIRCUT_ID, BEARD_TRIM_ID],
        staffId: KASUN_ID,
      });

      expect(result.totalDurationMinutes).toBe(50);
      expect(result.totalPriceLkr).toBe(2100);
      expect(result.bufferMinutes).toBe(5);

      // Each generated slot must span exactly 50 minutes
      result.slots.forEach((slot) => {
        const start = new Date(slot.startTime).getTime();
        const end = new Date(slot.endTime).getTime();
        expect((end - start) / (60 * 1000)).toBe(50);
      });
    });
  });

  describe("Skill Filtering", () => {
    it("rejects barber when barber does not possess all requested skills", async () => {
      // Nuwan does not possess s1000000-0000-0000-0000-000000000002 (Skin fade)
      const NUWAN_ID = "b1000000-0000-0000-0000-000000000003";

      const result = await getAvailableSlots({
        date: TUESDAY_DATE,
        serviceIds: [SKIN_FADE_ID],
        staffId: NUWAN_ID,
      });

      expect(result.slots.length).toBe(0);
      expect(result.closureReason).toContain("Selected barber is not available");
    });
  });
});
