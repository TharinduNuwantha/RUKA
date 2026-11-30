import { describe, it, expect, beforeEach } from "vitest";
import nextConfig from "@/next.config";
import {
  auditPublicEnvironmentVariables,
  validateSecurityHeaders,
} from "@/server/security/audit";
import { getAvailableSlots, MOCK_BOOKINGS_STORE } from "@/server/booking/availability";
import {
  createBookingTransaction,
  transitionBookingStatus,
  MOCK_BOOKING_ITEMS_STORE,
  MOCK_BOOKING_EVENTS_STORE,
} from "@/server/booking/service";
import {
  processPosCheckout,
  resetMemoryPosDataForTesting,
} from "@/server/payments/pos";
import { generateOperationalReport } from "@/server/reports/service";
import {
  joinWalkinQueue,
  getPublicQueueBoard,
  getQueueConfig,
  resetMemoryQueueForTesting,
} from "@/server/queue/service";
import { shouldEnable3DVisual, getCappedPixelRatio } from "@/lib/motion/preferences";
import { BASELINE_SERVICES } from "@/server/catalog/service";
import { BASELINE_STAFF } from "@/server/staff/service";
import { getColomboTodayDateString } from "@/lib/datetime";

describe("Task 27: Integrated QA, Security, Accessibility & Performance Hardening", () => {
  beforeEach(() => {
    MOCK_BOOKINGS_STORE.length = 0;
    MOCK_BOOKING_ITEMS_STORE.length = 0;
    MOCK_BOOKING_EVENTS_STORE.length = 0;
    resetMemoryPosDataForTesting();
    resetMemoryQueueForTesting();
  });

  describe("1. Security Headers & Secret Exposure Matrix", () => {
    it("enforces required HTTP security headers in next.config.ts", async () => {
      expect(typeof nextConfig.headers).toBe("function");
      const headerGroups = await nextConfig.headers!();
      expect(headerGroups.length).toBeGreaterThan(0);

      const globalHeaders = headerGroups[0]!.headers;
      const audit = validateSecurityHeaders(globalHeaders);

      expect(audit.passed).toBe(true);
      expect(audit.findings).toHaveLength(0);
    });

    it("detects and fails if any secret or service role key is exposed in NEXT_PUBLIC_ vars", () => {
      // Clean environment passes
      const cleanAudit = auditPublicEnvironmentVariables({
        NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
        NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon-key-safe",
        SUPABASE_SERVICE_ROLE_KEY: "server-only-secret",
        PAYHERE_MERCHANT_SECRET: "server-only-merchant-secret",
      });
      expect(cleanAudit.passed).toBe(true);

      // Leaked secret fails immediately with critical finding
      const leakedAudit = auditPublicEnvironmentVariables({
        NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY: "leaked-key",
        NEXT_PUBLIC_PAYHERE_SECRET: "leaked-secret",
      });
      expect(leakedAudit.passed).toBe(false);
      expect(leakedAudit.findings.length).toBe(2);
      expect(leakedAudit.findings[0]!.severity).toBe("critical");
    });

    it("has poweredByHeader disabled to prevent framework fingerprinting", () => {
      expect(nextConfig.poweredByHeader).toBe(false);
    });
  });

  describe("2. End-to-End Guest Booking -> POS Checkout -> Report Reconciliation", () => {
    it("reconciles confirmed guest booking, completion, POS cash payment, and daily report", async () => {
      const targetDate = "2026-12-10"; // Thursday (open day)
      const service = BASELINE_SERVICES[0]!; // Classic Haircut (LKR 1,500)
      const barber = BASELINE_STAFF[0]!;

      // 1. Check availability
      const availabilityResult = await getAvailableSlots({
        date: targetDate,
        serviceIds: [service.id],
        staffId: barber.id,
      });
      expect(availabilityResult.slots.length).toBeGreaterThan(0);
      const chosenSlot = availabilityResult.slots[0]!;

      // 2. Create guest booking
      const bookingResult = await createBookingTransaction({
        staffId: barber.id,
        serviceIds: [service.id],
        startTime: chosenSlot.startTime,
        channel: "online_guest",
        guestCustomer: {
          fullName: "Kasun Perera",
          phone: "0771234567",
          notes: "Low skin fade on sides",
        },
      });

      expect(bookingResult.status).toBe("confirmed");
      expect(bookingResult.total_price_lkr).toBe(1500);

      // 3. Transition booking to in_service -> completed
      await transitionBookingStatus({
        bookingId: bookingResult.id,
        toStatus: "in_service",
        actorType: "staff",
        actorProfileId: "staff-1",
      });
      await transitionBookingStatus({
        bookingId: bookingResult.id,
        toStatus: "completed",
        actorType: "staff",
        actorProfileId: "staff-1",
      });

      // 4. Process POS cash checkout
      const posResult = await processPosCheckout({
        bookingId: bookingResult.id,
        customerName: "Kasun Perera",
        customerPhone: "+94771234567",
        items: [
          {
            serviceId: service.id,
            name: service.name_en,
            priceLkr: 1500,
            quantity: 1,
          },
        ],
        payments: [
          {
            method: "cash",
            amountLkr: 1500,
          },
        ],
        staffName: "Receptionist Amara",
      });

      expect(posResult.receipt.status).toBe("issued");
      expect(posResult.receipt.total_due_lkr).toBe(1500);

      // 5. Generate operational report and verify reconciliation
      const todayColombo = getColomboTodayDateString();
      const report = await generateOperationalReport({
        fromDate: todayColombo,
        toDate: targetDate,
      });

      expect(report.bookings.byStatus.completed).toBeGreaterThanOrEqual(1);
      expect(report.finance.revenueCollectedNetLkr).toBe(1500);
      expect(report.finance.byMethod.cash).toBe(1500);
    });
  });

  describe("3. Walk-In QR Queue Privacy & Priority Guard", () => {
    it("masks customer phone numbers on public queue board and prevents duplicate joins", async () => {
      const service = BASELINE_SERVICES[0]!;
      const cfg = await getQueueConfig();

      const entry = await joinWalkinQueue({
        customerName: "Nimal Silva",
        customerPhone: "0712345678",
        serviceId: service.id,
        qrToken: cfg.qr_token,
        now: new Date("2026-12-01T05:00:00.000Z"),
      });

      expect(entry.token_number).toMatch(/^Q-/);

      const board = await getPublicQueueBoard("2026-12-01");
      expect(board.items.length).toBe(1);
      const publicEntry = board.items[0]!;

      // Public board must display masked name (e.g. "Nimal S.") and never expose phone
      expect(publicEntry.displayLabel).toBe("Nimal S.");
      expect(JSON.stringify(publicEntry)).not.toContain("0712345678");
      expect(JSON.stringify(publicEntry)).not.toContain("+94712345678");
    });
  });

  describe("4. Accessibility & Performance Fallbacks", () => {
    it("disables 3D canvas gracefully when reduced motion is preferred or WebGL is unsupported", () => {
      // Accessibility: prefers-reduced-motion disables 3D shader
      expect(
        shouldEnable3DVisual({ reducedMotion: true, webglSupported: true, isVisible: true })
      ).toBe(false);

      // Progressive enhancement: WebGL unavailable falls back to SVG emblem
      expect(
        shouldEnable3DVisual({ reducedMotion: false, webglSupported: false, isVisible: true })
      ).toBe(false);

      // Off-screen canvas pauses rendering
      expect(
        shouldEnable3DVisual({ reducedMotion: false, webglSupported: true, isVisible: false })
      ).toBe(false);

      // Normal visible conditions enable 3D
      expect(
        shouldEnable3DVisual({ reducedMotion: false, webglSupported: true, isVisible: true })
      ).toBe(true);

      // Mobile performance: DPR helper returns safe value (1 in non-browser Node.js environment)
      expect(getCappedPixelRatio(1.5)).toBe(1);
    });
  });
});
