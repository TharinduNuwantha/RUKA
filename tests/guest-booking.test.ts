import { describe, expect, it, beforeEach } from "vitest";
import {
  createBookingTransaction,
  lookupGuestBooking,
  transitionBookingStatus,
  SlotUnavailableError,
  MOCK_BOOKINGS_STORE,
  MOCK_BOOKING_ITEMS_STORE,
  MOCK_BOOKING_EVENTS_STORE,
} from "@/server/booking/service";
import { colomboTimeToUtcDate } from "@/lib/datetime";

describe("Guest Booking Journey (Task 12)", () => {
  const KASUN_ID = "b1000000-0000-0000-0000-000000000001";
  const CLASSIC_HAIRCUT_ID = "s1000000-0000-0000-0000-000000000001"; // 30 mins, LKR 1500
  const BEARD_TRIM_ID = "s1000000-0000-0000-0000-000000000004"; // 20 mins, LKR 600
  const FUTURE_DATE = "2026-12-01"; // Tuesday

  beforeEach(() => {
    MOCK_BOOKINGS_STORE.length = 0;
    MOCK_BOOKING_ITEMS_STORE.length = 0;
    MOCK_BOOKING_EVENTS_STORE.length = 0;
  });

  describe("Guest Booking Creation without Mandatory Account", () => {
    it("successfully creates a confirmed booking with guest name and normalized mobile phone", async () => {
      const slotUtc = colomboTimeToUtcDate(FUTURE_DATE, "10:00:00").toISOString();

      const booking = await createBookingTransaction({
        guestCustomer: {
          fullName: "Chathura Wickramasinghe",
          phone: "077 345 6789", // Local un-normalized format
          email: "chathura@example.lk",
        },
        staffId: KASUN_ID,
        serviceIds: [CLASSIC_HAIRCUT_ID, BEARD_TRIM_ID],
        startTime: slotUtc,
        notes: "Skin fade on sides, please keep length on top",
      });

      expect(booking.id).toBeTruthy();
      expect(booking.booking_reference).toMatch(/^RK-/);
      expect(booking.status).toBe("confirmed");
      expect(booking.channel).toBe("online_guest");
      expect(booking.total_price_lkr).toBe(2100);
      expect(booking.total_duration_minutes).toBe(50);

      // Customer phone must be normalized to +94 representation
      expect(booking.customer.phone).toBe("+94773456789");
      expect(booking.customer.full_name).toBe("Chathura Wickramasinghe");

      // Items snapshot check
      expect(booking.items.length).toBe(2);
      expect(booking.items[0]!.service_price_lkr).toBe(1500);
      expect(booking.items[1]!.service_price_lkr).toBe(600);
    });

    it("rejects guest booking if full name is missing", async () => {
      const slotUtc = colomboTimeToUtcDate(FUTURE_DATE, "11:00:00").toISOString();

      await expect(
        createBookingTransaction({
          guestCustomer: {
            fullName: "   ",
            phone: "077 123 4567",
          },
          staffId: KASUN_ID,
          serviceIds: [CLASSIC_HAIRCUT_ID],
          startTime: slotUtc,
        })
      ).rejects.toThrow("Customer full name is required");
    });

    it("rejects guest booking if mobile phone number is missing", async () => {
      const slotUtc = colomboTimeToUtcDate(FUTURE_DATE, "11:00:00").toISOString();

      await expect(
        createBookingTransaction({
          guestCustomer: {
            fullName: "Lakshan Silva",
            phone: "",
          },
          staffId: KASUN_ID,
          serviceIds: [CLASSIC_HAIRCUT_ID],
          startTime: slotUtc,
        })
      ).rejects.toThrow("Customer phone number is required");
    });
  });

  describe("Secure Booking Lookup & Privacy Protection", () => {
    it("retrieves booking details when reference and phone match", async () => {
      const slotUtc = colomboTimeToUtcDate(FUTURE_DATE, "11:30:00").toISOString();

      const created = await createBookingTransaction({
        guestCustomer: {
          fullName: "Dinesh Bandara",
          phone: "071 987 6543",
        },
        staffId: KASUN_ID,
        serviceIds: [CLASSIC_HAIRCUT_ID],
        startTime: slotUtc,
      });

      const lookedUp = await lookupGuestBooking({
        reference: created.booking_reference,
        phone: "0719876543", // Matching phone
      });

      expect(lookedUp.id).toBe(created.id);
      expect(lookedUp.booking_reference).toBe(created.booking_reference);
      expect(lookedUp.customer.full_name).toBe("Dinesh Bandara");
    });

    it("rejects lookup attempt if phone does not match booking record (preventing reference scanning)", async () => {
      const slotUtc = colomboTimeToUtcDate(FUTURE_DATE, "12:00:00").toISOString();

      const created = await createBookingTransaction({
        guestCustomer: {
          fullName: "Private Customer",
          phone: "077 555 4444",
        },
        staffId: KASUN_ID,
        serviceIds: [CLASSIC_HAIRCUT_ID],
        startTime: slotUtc,
      });

      // Wrong phone number supplied
      await expect(
        lookupGuestBooking({
          reference: created.booking_reference,
          phone: "077 999 9999",
        })
      ).rejects.toThrow("Phone number verification failed");
    });

    it("rejects lookup for non-existent booking reference", async () => {
      await expect(
        lookupGuestBooking({
          reference: "RK-999999-XXXX",
          phone: "077 123 4567",
        })
      ).rejects.toThrow("Booking reference not found");
    });
  });

  describe("Guest Self-Service Cancellation", () => {
    it("allows guest customer to cancel their appointment when more than 2 hours in advance", async () => {
      const slotUtc = colomboTimeToUtcDate(FUTURE_DATE, "15:00:00").toISOString();

      const created = await createBookingTransaction({
        guestCustomer: {
          fullName: "Asanka Perera",
          phone: "077 888 1111",
        },
        staffId: KASUN_ID,
        serviceIds: [CLASSIC_HAIRCUT_ID],
        startTime: slotUtc,
      });

      const cancelled = await transitionBookingStatus({
        bookingId: created.id,
        toStatus: "cancelled",
        actorType: "customer",
        reason: "Customer schedule changed",
      });

      expect(cancelled.status).toBe("cancelled");
      expect(cancelled.cancellation_reason).toBe("Customer schedule changed");
      expect(cancelled.cancelled_at).toBeTruthy();
    });
  });
});
