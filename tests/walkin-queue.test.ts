import { describe, it, expect, beforeEach } from "vitest";
import {
  getQueueConfig,
  updateQueueConfig,
  rotateQueueQrToken,
  joinWalkinQueue,
  getPublicQueueBoard,
  getAdminQueueList,
  transitionQueueEntry,
  reassignQueueEntry,
  callNextInQueue,
  resetMemoryQueueForTesting,
  QueueDisabledError,
  QueueFullError,
  InvalidQrTokenError,
  RateLimitExceededError,
  DuplicateQueueJoinError,
  AppointmentPriorityConflictError,
} from "@/server/queue/service";
import { BASELINE_SERVICES } from "@/server/catalog/service";
import { BASELINE_STAFF } from "@/server/staff/service";
import { MOCK_BOOKINGS_STORE } from "@/server/booking/availability";
import type { Booking } from "@/types/database";

describe("Walk-In QR Queue and Reception Workflow (Task 21)", () => {
  // 10:30 AM Asia/Colombo (05:00 UTC) within 09:00-20:00 operating window
  const VALID_BUSINESS_TIME = new Date("2026-12-01T05:00:00.000Z");
  const serviceId = BASELINE_SERVICES[0]!.id;
  const staffId = BASELINE_STAFF[0]!.id;
  const staffId2 = BASELINE_STAFF[1]!.id;

  beforeEach(() => {
    resetMemoryQueueForTesting();
    MOCK_BOOKINGS_STORE.length = 0;
  });

  it("1. Enforces QR token validity and supports token rotation against QR reuse/abuse", async () => {
    const cfg = await getQueueConfig();

    await expect(
      joinWalkinQueue({
        qrToken: "INVALID-TOKEN",
        customerName: "Ruwan Jayasinghe",
        customerPhone: "077 111 2222",
        serviceId,
        now: VALID_BUSINESS_TIME,
      })
    ).rejects.toThrow(InvalidQrTokenError);

    const rotated = await rotateQueueQrToken();
    expect(rotated.qr_token).not.toBe(cfg.qr_token);

    // Old token no longer works
    await expect(
      joinWalkinQueue({
        qrToken: cfg.qr_token,
        customerName: "Ruwan Jayasinghe",
        customerPhone: "077 111 2222",
        serviceId,
        now: VALID_BUSINESS_TIME,
      })
    ).rejects.toThrow(InvalidQrTokenError);

    // New token works
    const entry = await joinWalkinQueue({
      qrToken: rotated.qr_token,
      customerName: "Ruwan Jayasinghe",
      customerPhone: "077 111 2222",
      serviceId,
      now: VALID_BUSINESS_TIME,
    });
    expect(entry.token_number).toBe("Q-001");
  });

  it("2. Enforces queue disabled, paused, and capacity limits server-side", async () => {
    const cfg = await getQueueConfig();

    await updateQueueConfig({ is_paused: true });
    await expect(
      joinWalkinQueue({
        qrToken: cfg.qr_token,
        customerName: "Amal Fernando",
        customerPhone: "077 222 3333",
        serviceId,
        now: VALID_BUSINESS_TIME,
      })
    ).rejects.toThrow(QueueDisabledError);

    await updateQueueConfig({ is_paused: false, max_queue_size: 1 });
    await joinWalkinQueue({
      qrToken: cfg.qr_token,
      customerName: "Amal Fernando",
      customerPhone: "077 222 3333",
      serviceId,
      now: VALID_BUSINESS_TIME,
    });

    // 2nd person blocked when max_queue_size = 1
    await expect(
      joinWalkinQueue({
        qrToken: cfg.qr_token,
        customerName: "Nimal Silva",
        customerPhone: "077 333 4444",
        serviceId,
        now: VALID_BUSINESS_TIME,
      })
    ).rejects.toThrow(QueueFullError);
  });

  it("3. Prevents duplicate active joins for the same mobile phone and enforces rate limiting", async () => {
    const cfg = await getQueueConfig();

    await joinWalkinQueue({
      qrToken: cfg.qr_token,
      customerName: "Kasun Perera",
      customerPhone: "077 444 5555",
      serviceId,
      clientIp: "192.168.1.10",
      now: VALID_BUSINESS_TIME,
    });

    // Same phone in +94 format rejected as duplicate
    await expect(
      joinWalkinQueue({
        qrToken: cfg.qr_token,
        customerName: "Kasun Perera",
        customerPhone: "+94774445555",
        serviceId,
        clientIp: "192.168.1.11",
        now: VALID_BUSINESS_TIME,
      })
    ).rejects.toThrow(DuplicateQueueJoinError);

    // Rate limit test (>5 joins from same IP within 60s)
    for (let i = 0; i < 5; i++) {
      await joinWalkinQueue({
        qrToken: cfg.qr_token,
        customerName: `Guest ${i}`,
        customerPhone: `077100000${i}`,
        serviceId,
        clientIp: "10.0.0.99",
        now: VALID_BUSINESS_TIME,
      });
    }

    await expect(
      joinWalkinQueue({
        qrToken: cfg.qr_token,
        customerName: "Spammer",
        customerPhone: "0771000009",
        serviceId,
        clientIp: "10.0.0.99",
        now: VALID_BUSINESS_TIME,
      })
    ).rejects.toThrow(RateLimitExceededError);
  });

  it("4. Public queue board exposes no phone numbers or private notes", async () => {
    const cfg = await getQueueConfig();
    await joinWalkinQueue({
      qrToken: cfg.qr_token,
      customerName: "Dinesh Kumara",
      customerPhone: "071 987 6543",
      serviceId,
      notes: "Sensitive private note",
      now: VALID_BUSINESS_TIME,
    });

    const publicBoard = await getPublicQueueBoard("2026-12-01");
    expect(publicBoard.items.length).toBe(1);
    const serialized = JSON.stringify(publicBoard);
    expect(serialized).not.toContain("987");
    expect(serialized).not.toContain("+94719876543");
    expect(serialized).not.toContain("Sensitive private note");
    expect(publicBoard.items[0]!.displayLabel).toBe("Dinesh K.");
  });

  it("5. Protects booked appointments from being consumed by walk-in queue and falls back to null estimate", async () => {
    const cfg = await getQueueConfig();

    // Add a confirmed appointment for staffId right now
    const booking: Booking = {
      id: "bk_priority_1",
      booking_reference: "RK-261201-PRIO",
      customer_id: "c1",
      staff_id: staffId,
      status: "confirmed",
      channel: "online_guest",
      start_time: VALID_BUSINESS_TIME.toISOString(),
      end_time: new Date(VALID_BUSINESS_TIME.getTime() + 45 * 60_000).toISOString(),
      total_price_lkr: 2500,
      total_duration_minutes: 45,
      notes: null,
      cancellation_reason: null,
      cancelled_at: null,
      policy_snapshot: {},
      created_at: VALID_BUSINESS_TIME.toISOString(),
      updated_at: VALID_BUSINESS_TIME.toISOString(),
    };
    MOCK_BOOKINGS_STORE.push(booking);

    // Customer joins specifically requesting the booked barber -> estimate unavailable (null)
    const entry = await joinWalkinQueue({
      qrToken: cfg.qr_token,
      customerName: "Saman Wijeratne",
      customerPhone: "077 888 9999",
      serviceId,
      preferredStaffId: staffId,
      now: VALID_BUSINESS_TIME,
    });

    expect(entry.estimated_wait_minutes).toBeNull();

    // Calling next for that barber during their booked slot throws AppointmentPriorityConflictError
    await expect(
      callNextInQueue({
        staffId,
        actorId: "mgr_1",
        actorName: "Manager",
        now: VALID_BUSINESS_TIME,
      })
    ).rejects.toThrow(AppointmentPriorityConflictError);
  });

  it("6. Records timestamped audit events for call, serving, reassignment, and completion", async () => {
    const cfg = await getQueueConfig();
    const entry = await joinWalkinQueue({
      qrToken: cfg.qr_token,
      customerName: "Lakshan Bandara",
      customerPhone: "077 654 3210",
      serviceId,
      now: VALID_BUSINESS_TIME,
    });

    const called = await callNextInQueue({
      staffId,
      actorId: "rec_1",
      actorName: "Receptionist",
      now: VALID_BUSINESS_TIME,
    });
    expect(called.status).toBe("called");
    expect(called.called_at).not.toBeNull();

    await reassignQueueEntry({
      entryId: entry.id,
      newStaffId: staffId2,
      actorId: "rec_1",
      actorName: "Receptionist",
      reason: "Barber swap",
    });

    const serving = await transitionQueueEntry({
      entryId: entry.id,
      toStatus: "serving",
      actorId: "rec_1",
      actorName: "Receptionist",
      now: VALID_BUSINESS_TIME,
    });
    expect(serving.status).toBe("serving");
    expect(serving.serving_at).not.toBeNull();

    const completed = await transitionQueueEntry({
      entryId: entry.id,
      toStatus: "completed",
      actorId: "rec_1",
      actorName: "Receptionist",
      now: VALID_BUSINESS_TIME,
    });
    expect(completed.status).toBe("completed");
    expect(completed.completed_at).not.toBeNull();

    const adminList = await getAdminQueueList("2026-12-01");
    expect(adminList[0]!.events.length).toBe(5); // joined, called, reassigned, serving, completed
  });
});
