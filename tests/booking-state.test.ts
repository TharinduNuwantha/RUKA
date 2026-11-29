import { describe, expect, it, beforeEach } from "vitest";
import {
  createBookingTransaction,
  transitionBookingStatus,
  isValidTransition,
  InvalidStateTransitionError,
  CancellationPolicyError,
  MOCK_BOOKINGS_STORE,
  MOCK_BOOKING_ITEMS_STORE,
  MOCK_BOOKING_EVENTS_STORE,
} from "@/server/booking/service";
import { colomboTimeToUtcDate } from "@/lib/datetime";

describe("Booking State Transitions & Cancellation Policy (Task 11)", () => {
  const KASUN_ID = "b1000000-0000-0000-0000-000000000001";
  const CLASSIC_HAIRCUT_ID = "s1000000-0000-0000-0000-000000000001";
  const FUTURE_DATE = "2026-12-01"; // Tuesday

  beforeEach(() => {
    MOCK_BOOKINGS_STORE.length = 0;
    MOCK_BOOKING_ITEMS_STORE.length = 0;
    MOCK_BOOKING_EVENTS_STORE.length = 0;
  });

  describe("State Transition Graph Validation", () => {
    it("permits legal lifecycle transitions", () => {
      expect(isValidTransition("confirmed", "in_service")).toBe(true);
      expect(isValidTransition("in_service", "completed")).toBe(true);
      expect(isValidTransition("confirmed", "cancelled")).toBe(true);
      expect(isValidTransition("confirmed", "no_show")).toBe(true);
      expect(isValidTransition("pending", "confirmed")).toBe(true);
    });

    it("rejects illegal transitions from terminal or prior states", () => {
      expect(isValidTransition("completed", "confirmed")).toBe(false);
      expect(isValidTransition("cancelled", "in_service")).toBe(false);
      expect(isValidTransition("no_show", "completed")).toBe(false);
      expect(isValidTransition("completed", "in_service")).toBe(false);
    });
  });

  describe("Service Completion Lifecycle", () => {
    it("transitions confirmed booking to in_service and then completed", async () => {
      const slotUtc = colomboTimeToUtcDate(FUTURE_DATE, "11:00:00").toISOString();

      const booking = await createBookingTransaction({
        guestCustomer: {
          fullName: "Nuwan Chathuranga",
          phone: "077 999 8888",
        },
        staffId: KASUN_ID,
        serviceIds: [CLASSIC_HAIRCUT_ID],
        startTime: slotUtc,
      });

      // 1. Move to in_service
      const inService = await transitionBookingStatus({
        bookingId: booking.id,
        toStatus: "in_service",
        actorType: "staff",
        reason: "Customer seated in chair",
      });
      expect(inService.status).toBe("in_service");

      // 2. Move to completed
      const completed = await transitionBookingStatus({
        bookingId: booking.id,
        toStatus: "completed",
        actorType: "staff",
        reason: "Service completed successfully",
      });
      expect(completed.status).toBe("completed");

      // 3. Attempting illegal transition from completed must throw
      await expect(
        transitionBookingStatus({
          bookingId: booking.id,
          toStatus: "confirmed",
          actorType: "staff",
        })
      ).rejects.toThrow(InvalidStateTransitionError);
    });
  });

  describe("Cancellation Policy Enforcement", () => {
    it("allows customer cancellation when more than 2 hours before appointment", async () => {
      // 48 hours in the future
      const slotUtc = colomboTimeToUtcDate(FUTURE_DATE, "14:00:00").toISOString();

      const booking = await createBookingTransaction({
        guestCustomer: {
          fullName: "Saman Kumara",
          phone: "077 444 5555",
        },
        staffId: KASUN_ID,
        serviceIds: [CLASSIC_HAIRCUT_ID],
        startTime: slotUtc,
      });

      const cancelled = await transitionBookingStatus({
        bookingId: booking.id,
        toStatus: "cancelled",
        actorType: "customer",
        reason: "Customer change of plans",
      });

      expect(cancelled.status).toBe("cancelled");
      expect(cancelled.cancellation_reason).toBe("Customer change of plans");
      expect(cancelled.cancelled_at).toBeTruthy();
    });

    it("allows staff override even if inside 2 hours cutoff", async () => {
      const slotUtc = colomboTimeToUtcDate(FUTURE_DATE, "14:30:00").toISOString();

      const booking = await createBookingTransaction({
        guestCustomer: {
          fullName: "Sunil Gamage",
          phone: "077 888 7777",
        },
        staffId: KASUN_ID,
        serviceIds: [CLASSIC_HAIRCUT_ID],
        startTime: slotUtc,
      });

      // Staff override allowed
      const cancelled = await transitionBookingStatus({
        bookingId: booking.id,
        toStatus: "cancelled",
        actorType: "staff",
        isStaffOverride: true,
        reason: "Staff emergency override",
      });

      expect(cancelled.status).toBe("cancelled");
      expect(cancelled.cancellation_reason).toBe("Staff emergency override");
    });
  });
});
