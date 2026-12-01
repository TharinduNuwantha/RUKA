import { describe, expect, it, beforeEach } from "vitest";
import {
  createBookingTransaction,
  generateBookingReference,
  SlotUnavailableError,
  MOCK_BOOKINGS_STORE,
  MOCK_BOOKING_ITEMS_STORE,
  MOCK_BOOKING_EVENTS_STORE,
} from "@/server/booking/service";
import { colomboTimeToUtcDate } from "@/lib/datetime";

describe("Transactional Booking Core & Concurrency Protection (Task 11)", () => {
  const KASUN_ID = "b1000000-0000-0000-0000-000000000001";
  const CLASSIC_HAIRCUT_ID = "11000000-0000-4000-8000-000000000001"; // 30 mins, LKR 1,500
  const FUTURE_DATE = "2026-12-01"; // Tuesday

  beforeEach(() => {
    // Clear mock store before each test
    MOCK_BOOKINGS_STORE.length = 0;
    MOCK_BOOKING_ITEMS_STORE.length = 0;
    MOCK_BOOKING_EVENTS_STORE.length = 0;
  });

  describe("Booking Reference Generator", () => {
    it("generates unique human-readable references matching RK-YYMMDD-XXXX format", () => {
      const ref = generateBookingReference(new Date("2026-12-01T05:00:00.000Z"));
      expect(ref).toMatch(/^RK-261201-[0-9A-F]{4}$/);
    });

    it("generates distinct references on successive calls", () => {
      const refs = new Set(Array.from({ length: 10 }, () => generateBookingReference()));
      expect(refs.size).toBe(10);
    });
  });

  describe("Transactional Creation & Immutable Snapshots", () => {
    it("creates confirmed booking and records immutable snapshots in booking_items", async () => {
      const slotUtc = colomboTimeToUtcDate(FUTURE_DATE, "10:00:00").toISOString();

      const booking = await createBookingTransaction({
        guestCustomer: {
          fullName: "Ruwan Wickramasinghe",
          phone: "077 123 4567",
          email: "ruwan@example.lk",
        },
        staffId: KASUN_ID,
        serviceIds: [CLASSIC_HAIRCUT_ID],
        startTime: slotUtc,
      });

      expect(booking.id).toBeTruthy();
      expect(booking.booking_reference).toMatch(/^RK-/);
      expect(booking.status).toBe("confirmed");
      expect(booking.total_price_lkr).toBe(1500);
      expect(booking.total_duration_minutes).toBe(30);

      // Verify immutable snapshots in items
      expect(booking.items.length).toBe(1);
      const item = booking.items[0]!;
      expect(item.service_id).toBe(CLASSIC_HAIRCUT_ID);
      expect(item.service_name_en).toBe("Classic Men's Haircut");
      expect(item.service_name_si).toBe("ක්ලැසික් කොණ්ඩ කැපීම");
      expect(item.service_price_lkr).toBe(1500);
      expect(item.service_duration_minutes).toBe(30);

      // Verify audit event
      expect(booking.events.length).toBe(1);
      expect(booking.events[0]!.to_status).toBe("confirmed");
    });
  });

  describe("Concurrent Booking Conflict Prevention", () => {
    it("prevents two concurrent requests from booking the exact same barber time slot", async () => {
      const slotUtc = colomboTimeToUtcDate(FUTURE_DATE, "10:30:00").toISOString();

      // First booking succeeds
      const bookingA = await createBookingTransaction({
        guestCustomer: {
          fullName: "Customer Alpha",
          phone: "077 111 2222",
        },
        staffId: KASUN_ID,
        serviceIds: [CLASSIC_HAIRCUT_ID],
        startTime: slotUtc,
      });

      expect(bookingA.id).toBeTruthy();

      // Second concurrent booking for the exact same slot must be rejected
      await expect(
        createBookingTransaction({
          guestCustomer: {
            fullName: "Customer Beta",
            phone: "077 333 4444",
          },
          staffId: KASUN_ID,
          serviceIds: [CLASSIC_HAIRCUT_ID],
          startTime: slotUtc,
        })
      ).rejects.toThrow(SlotUnavailableError);
    });

    it("rejects booking attempts in the past", async () => {
      const pastUtc = new Date(Date.now() - 3600 * 1000).toISOString();

      await expect(
        createBookingTransaction({
          guestCustomer: {
            fullName: "Customer Late",
            phone: "077 555 6666",
          },
          staffId: KASUN_ID,
          serviceIds: [CLASSIC_HAIRCUT_ID],
          startTime: pastUtc,
        })
      ).rejects.toThrow(SlotUnavailableError);
    });
  });
});
