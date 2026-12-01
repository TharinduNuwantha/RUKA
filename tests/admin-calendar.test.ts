import { describe, expect, it, beforeEach } from "vitest";
import {
  fetchAdminCalendarBookings,
  createAdminWalkInBooking,
  reassignBookingStaff,
  detectScheduleConflicts,
  parseBookingNotes,
  encodeBookingNotes,
} from "@/server/booking/admin";
import {
  createBookingTransaction,
  transitionBookingStatus,
  lookupGuestBooking,
  SlotUnavailableError,
  InvalidStateTransitionError,
  MOCK_BOOKINGS_STORE,
  MOCK_BOOKING_ITEMS_STORE,
  MOCK_BOOKING_EVENTS_STORE,
} from "@/server/booking/service";
import { GET as calendarGetHandler } from "@/app/api/admin/bookings/route";

const KASUN_STAFF_ID = "b1000000-0000-0000-0000-000000000001";
const DINUKA_STAFF_ID = "b1000000-0000-0000-0000-000000000002";

// Base Haircut (30m) & Royal Shave (30m)
const HAIRCUT_SERVICE_ID = "11000000-0000-4000-8000-000000000001";
const BEARD_TRIM_SERVICE_ID = "11000000-0000-4000-8000-000000000003";

// Target Tuesday date
const TARGET_DATE = "2026-12-08";
const TARGET_START_ISO = "2026-12-08T04:30:00.000Z"; // 10:00 AM Colombo

describe("Admin Booking Calendar & Operations (Task 13)", () => {
  beforeEach(() => {
    MOCK_BOOKINGS_STORE.length = 0;
    MOCK_BOOKING_ITEMS_STORE.length = 0;
    MOCK_BOOKING_EVENTS_STORE.length = 0;
  });

  describe("1. Notes Separation & Customer Privacy", () => {
    it("encodes and parses separated customer and internal notes", () => {
      const encoded = encodeBookingNotes(
        "Low skin fade requested",
        "VIP customer, offer Ceylon spiced tea"
      );
      expect(encoded).toBeTruthy();

      const parsed = parseBookingNotes(encoded);
      expect(parsed.customerNotes).toBe("Low skin fade requested");
      expect(parsed.internalNotes).toBe("VIP customer, offer Ceylon spiced tea");
    });

    it("ensures public guest lookup never leaks internal staff notes", async () => {
      const encodedNotes = encodeBookingNotes(
        "Special styling note",
        "Secret internal note: client has scalp sensitivity"
      );

      const booking = await createBookingTransaction({
        staffId: KASUN_STAFF_ID,
        serviceIds: [HAIRCUT_SERVICE_ID],
        startTime: TARGET_START_ISO,
        guestCustomer: {
          fullName: "Nuwan Pradeep",
          phone: "+94772345678",
        },
        notes: encodedNotes || undefined,
      });

      // Public lookup
      const guestView = await lookupGuestBooking({
        reference: booking.booking_reference,
        phone: "+94772345678",
      });

      expect(guestView.notes).toBe("Special styling note");
      expect(guestView.notes).not.toContain("Secret internal note");
    });
  });

  describe("2. Walk-In & Admin Appointment Creation", () => {
    it("creates a walk-in booking using the same transactional rules and exclusion protection", async () => {
      const walkIn = await createAdminWalkInBooking({
        staffId: KASUN_STAFF_ID,
        serviceIds: [HAIRCUT_SERVICE_ID],
        startTime: TARGET_START_ISO,
        channel: "walkin",
        guestCustomer: {
          fullName: "Walkin Client",
          phone: "+94719998877",
        },
        customerNotes: "Walk-in styling",
        internalNotes: "Walk-in cash settlement expected",
        actorType: "staff",
      });

      expect(walkIn.id).toBeTruthy();
      expect(walkIn.booking_reference).toMatch(/^RK-\d{6}-[0-9A-F]{4}$/);
      expect(walkIn.channel).toBe("walkin");
      expect(walkIn.status).toBe("confirmed");

      // Verify audit event
      expect(walkIn.events.length).toBeGreaterThan(0);
      expect(walkIn.events[0]?.actor_type).toBe("staff");

      // Attempting to book the same slot should fail
      await expect(
        createAdminWalkInBooking({
          staffId: KASUN_STAFF_ID,
          serviceIds: [HAIRCUT_SERVICE_ID],
          startTime: TARGET_START_ISO,
          channel: "walkin",
          guestCustomer: {
            fullName: "Another Client",
            phone: "+94712223344",
          },
        })
      ).rejects.toThrow(SlotUnavailableError);
    });
  });

  describe("3. Calendar Queries and Filters", () => {
    it("filters bookings by date, barber, and status correctly", async () => {
      // 1. Kasun booking on TARGET_DATE at 10:00 AM
      await createBookingTransaction({
        staffId: KASUN_STAFF_ID,
        serviceIds: [HAIRCUT_SERVICE_ID],
        startTime: TARGET_START_ISO,
        guestCustomer: { fullName: "Client A", phone: "+94771111111" },
      });

      // 2. Dinuka booking on TARGET_DATE at 11:00 AM
      const dinukaStart = "2026-12-08T05:30:00.000Z";
      const dinukaBooking = await createBookingTransaction({
        staffId: DINUKA_STAFF_ID,
        serviceIds: [BEARD_TRIM_SERVICE_ID],
        startTime: dinukaStart,
        guestCustomer: { fullName: "Client B", phone: "+94772222222" },
      });

      // Transition Dinuka booking to completed
      await transitionBookingStatus({
        bookingId: dinukaBooking.id,
        toStatus: "in_service",
        actorType: "staff",
      });
      await transitionBookingStatus({
        bookingId: dinukaBooking.id,
        toStatus: "completed",
        actorType: "staff",
      });

      // Query all for TARGET_DATE
      const allToday = await fetchAdminCalendarBookings({ date: TARGET_DATE });
      expect(allToday).toHaveLength(2);

      // Filter by barber = Kasun
      const kasunOnly = await fetchAdminCalendarBookings({
        date: TARGET_DATE,
        staffId: KASUN_STAFF_ID,
      });
      expect(kasunOnly).toHaveLength(1);
      expect(kasunOnly[0]?.staff_id).toBe(KASUN_STAFF_ID);

      // Filter by status = completed
      const completedOnly = await fetchAdminCalendarBookings({
        date: TARGET_DATE,
        status: "completed",
      });
      expect(completedOnly).toHaveLength(1);
      expect(completedOnly[0]?.customer.full_name).toBe("Client B");

      // Search by customer name
      const searchResult = await fetchAdminCalendarBookings({
        date: TARGET_DATE,
        search: "Client A",
      });
      expect(searchResult).toHaveLength(1);
      expect(searchResult[0]?.customer.full_name).toBe("Client A");
    });
  });

  describe("4. State Transitions with Reason Capture & Audit Trail", () => {
    it("transitions confirmed -> in_service -> completed with staff attribution", async () => {
      const booking = await createBookingTransaction({
        staffId: KASUN_STAFF_ID,
        serviceIds: [HAIRCUT_SERVICE_ID],
        startTime: TARGET_START_ISO,
        guestCustomer: { fullName: "Dilshan Silva", phone: "+94773333333" },
      });

      const inService = await transitionBookingStatus({
        bookingId: booking.id,
        toStatus: "in_service",
        actorType: "staff",
        reason: "Customer seated in Chair 1",
      });
      expect(inService.status).toBe("in_service");

      const completed = await transitionBookingStatus({
        bookingId: booking.id,
        toStatus: "completed",
        actorType: "staff",
        reason: "Service finished and styled",
      });
      expect(completed.status).toBe("completed");
    });

    it("records no_show with required reason and actor", async () => {
      const booking = await createBookingTransaction({
        staffId: KASUN_STAFF_ID,
        serviceIds: [HAIRCUT_SERVICE_ID],
        startTime: TARGET_START_ISO,
        guestCustomer: { fullName: "Late Client", phone: "+94774444444" },
      });

      const noShow = await transitionBookingStatus({
        bookingId: booking.id,
        toStatus: "no_show",
        actorType: "staff",
        reason: "Client 20 minutes late, phone not answering",
      });

      expect(noShow.status).toBe("no_show");
      const event = noShow.events.find((e) => e.to_status === "no_show");
      expect(event).toBeTruthy();
      expect(event?.reason).toBe("Client 20 minutes late, phone not answering");
    });

    it("rejects illegal transitions such as completed -> in_service", async () => {
      const booking = await createBookingTransaction({
        staffId: KASUN_STAFF_ID,
        serviceIds: [HAIRCUT_SERVICE_ID],
        startTime: TARGET_START_ISO,
        guestCustomer: { fullName: "Finished Client", phone: "+94775555555" },
      });

      await transitionBookingStatus({
        bookingId: booking.id,
        toStatus: "in_service",
        actorType: "staff",
      });
      await transitionBookingStatus({
        bookingId: booking.id,
        toStatus: "completed",
        actorType: "staff",
      });

      await expect(
        transitionBookingStatus({
          bookingId: booking.id,
          toStatus: "in_service",
          actorType: "staff",
        })
      ).rejects.toThrow(InvalidStateTransitionError);
    });
  });

  describe("5. Staff Reassignment Validation", () => {
    // 12:00 PM Colombo (06:30 UTC) is within both Kasun (09:00-18:00) and Dinuka (11:00-20:00) working shifts
    const NOON_START_ISO = "2026-12-08T06:30:00.000Z";

    it("successfully reassigns booking when target barber is skilled, on schedule, and free", async () => {
      const booking = await createBookingTransaction({
        staffId: KASUN_STAFF_ID,
        serviceIds: [HAIRCUT_SERVICE_ID],
        startTime: NOON_START_ISO,
        guestCustomer: { fullName: "Reassign Client", phone: "+94776666666" },
      });

      // Reassign from Kasun to Dinuka (Dinuka has haircut skill and is on shift at 12:00 PM)
      const reassigned = await reassignBookingStaff({
        bookingId: booking.id,
        newStaffId: DINUKA_STAFF_ID,
        actorType: "staff",
        reason: "Customer requested Dinuka",
      });

      expect(reassigned.staff_id).toBe(DINUKA_STAFF_ID);
      expect(reassigned.staff.full_name).toBe("Dinuka Silva");

      // Verify audit event
      const reassignEvent = reassigned.events.find(
        (e) => (e.metadata as Record<string, unknown>)?.event_type === "staff_reassigned"
      );
      expect(reassignEvent).toBeTruthy();
      expect((reassignEvent?.metadata as Record<string, unknown>)?.new_staff_id).toBe(DINUKA_STAFF_ID);
    });

    it("rejects reassignment if target barber already has an overlapping appointment", async () => {
      // 1. Kasun has booking at 12:00 PM
      const kasunBooking = await createBookingTransaction({
        staffId: KASUN_STAFF_ID,
        serviceIds: [HAIRCUT_SERVICE_ID],
        startTime: NOON_START_ISO,
        guestCustomer: { fullName: "Kasun Client", phone: "+94777777777" },
      });

      // 2. Dinuka ALSO has booking at 12:00 PM
      await createBookingTransaction({
        staffId: DINUKA_STAFF_ID,
        serviceIds: [HAIRCUT_SERVICE_ID],
        startTime: NOON_START_ISO,
        guestCustomer: { fullName: "Dinuka Client", phone: "+94778888888" },
      });

      // Attempting to reassign Kasun's booking to Dinuka should fail due to conflict
      await expect(
        reassignBookingStaff({
          bookingId: kasunBooking.id,
          newStaffId: DINUKA_STAFF_ID,
          actorType: "staff",
        })
      ).rejects.toThrow(SlotUnavailableError);
    });
  });

  describe("6. Schedule Conflict Detection", () => {
    it("detects and flags all active bookings when a staff member is marked day off", async () => {
      // Create active booking for Kasun on TARGET_DATE
      await createBookingTransaction({
        staffId: KASUN_STAFF_ID,
        serviceIds: [HAIRCUT_SERVICE_ID],
        startTime: TARGET_START_ISO,
        guestCustomer: { fullName: "Conflict Client", phone: "+94779999999" },
      });

      const report = await detectScheduleConflicts({
        staffId: KASUN_STAFF_ID,
        date: TARGET_DATE,
        isDayOff: true,
      });

      expect(report.hasConflicts).toBe(true);
      expect(report.conflictCount).toBe(1);
      expect(report.conflicts[0]?.conflictReason).toContain("day-off");
      expect(report.conflicts[0]?.customerName).toBe("Conflict Client");
    });

    it("detects conflict when new shift hours exclude existing booking", async () => {
      // 10:00 AM Colombo = 04:30 UTC
      await createBookingTransaction({
        staffId: KASUN_STAFF_ID,
        serviceIds: [HAIRCUT_SERVICE_ID],
        startTime: TARGET_START_ISO,
        guestCustomer: { fullName: "Early Client", phone: "+94771010101" },
      });

      // Propose new shift hours starting at 11:00 AM (after the 10:00 AM booking)
      const report = await detectScheduleConflicts({
        staffId: KASUN_STAFF_ID,
        date: TARGET_DATE,
        shiftStart: "11:00",
        shiftEnd: "19:00",
      });

      expect(report.hasConflicts).toBe(true);
      expect(report.conflicts[0]?.conflictReason).toContain("Falls outside new shift hours");
    });
  });

  describe("7. Admin API Routes Authorization", () => {
    it("denies unauthenticated or customer requests with 403 status", async () => {
      // Request with customer role header
      const req = new Request("http://localhost:3000/api/admin/bookings", {
        method: "GET",
        headers: { "x-staff-role": "customer" },
      });

      const response = await calendarGetHandler(req);
      expect(response.status).toBe(403);
      const data = await response.json();
      expect(data.error).toContain("Forbidden");
    });

    it("allows staff role to query calendar bookings via GET /api/admin/bookings", async () => {
      const req = new Request(`http://localhost:3000/api/admin/bookings?date=${TARGET_DATE}`, {
        method: "GET",
        headers: { "x-staff-role": "barber", "x-staff-id": KASUN_STAFF_ID },
      });

      const response = await calendarGetHandler(req);
      expect(response.status).toBe(200);
      const data = await response.json();
      expect(data.success).toBe(true);
      expect(Array.isArray(data.bookings)).toBe(true);
    });
  });
});
