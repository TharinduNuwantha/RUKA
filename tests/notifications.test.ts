import { describe, expect, it, beforeEach } from "vitest";
import {
  enqueueNotification,
  deliverOutboxItem,
  triggerBookingConfirmedNotification,
  triggerBookingCancelledNotification,
  fetchNotificationOutbox,
  MOCK_NOTIFICATION_OUTBOX_STORE,
  MOCK_NOTIFICATION_ATTEMPTS_STORE,
} from "@/server/notifications/service";
import {
  renderNotificationTemplate,
} from "@/lib/notifications/templates";
import {
  buildWhatsAppClickToChatLink,
  SALON_WHATSAPP_NORMALIZED,
  WHATSAPP_DISCLAIMER_EN,
  WHATSAPP_DISCLAIMER_SI,
} from "@/lib/notifications/whatsapp";
import { sendEmailWithProvider } from "@/server/notifications/providers/email";
import { sendSMSWithProvider } from "@/server/notifications/providers/sms";
import { GET as notificationsGetHandler } from "@/app/api/admin/notifications/route";
import { POST as retryPostHandler } from "@/app/api/admin/notifications/retry/route";
import type { BookingWithDetails } from "@/server/booking/service";

const MOCK_BOOKING: BookingWithDetails = {
  id: "b0000000-0000-0000-0000-000000000001",
  booking_reference: "RK-261208-8A1C",
  customer_id: "c1000000-0000-0000-0000-000000000001",
  staff_id: "b1000000-0000-0000-0000-000000000001",
  status: "confirmed",
  channel: "online_guest",
  start_time: "2026-12-08T04:30:00.000Z", // 10:00 AM Colombo
  end_time: "2026-12-08T05:00:00.000Z",
  total_price_lkr: 1500,
  total_duration_minutes: 30,
  notes: null,
  cancellation_reason: null,
  cancelled_at: null,
  policy_snapshot: {},
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
  customer: {
    id: "c1000000-0000-0000-0000-000000000001",
    profile_id: null,
    full_name: "Kamal Perera",
    phone: "+94771234567",
    email: "kamal@example.lk",
    notes: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  staff: {
    id: "b1000000-0000-0000-0000-000000000001",
    profile_id: null,
    full_name: "Kasun Perera",
    nickname: "Kasun",
    bio_en: "Master Barber",
    bio_si: "ප්‍රධාන බාබර්",
    avatar_url: "/images/barbers/kasun.jpg",
    is_active: true,
    display_order: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  items: [
    {
      id: "bi-001",
      booking_id: "b0000000-0000-0000-0000-000000000001",
      service_id: "11000000-0000-4000-8000-000000000001",
      service_name_en: "Classic Haircut",
      service_name_si: "සාම්ප්‍රදායික කොණ්ඩ කැපීම",
      service_price_lkr: 1500,
      service_duration_minutes: 30,
      created_at: new Date().toISOString(),
    },
  ],
  events: [],
};

describe("Notification Outbox and Customer Contact Actions (Task 14)", () => {
  beforeEach(() => {
    MOCK_NOTIFICATION_OUTBOX_STORE.length = 0;
    MOCK_NOTIFICATION_ATTEMPTS_STORE.length = 0;
  });

  describe("1. Outbox Persistence and Idempotency", () => {
    it("persists notification to outbox before any delivery trial", async () => {
      const outbox = await enqueueNotification({
        idempotencyKey: "test:confirmed:1",
        recipientName: "Kamal Perera",
        recipientPhone: "+94771234567",
        recipientEmail: "kamal@example.lk",
        channel: "email",
        notificationType: "booking_confirmed",
        locale: "en",
        payload: {
          customerName: "Kamal Perera",
          reference: "RK-261208-8A1C",
          barberName: "Kasun Perera",
        },
      });

      expect(outbox.id).toBeTruthy();
      expect(outbox.status).toBe("pending");
      expect(outbox.rendered_subject).toContain("Appointment Confirmed");
      expect(outbox.rendered_content).toContain("RK-261208-8A1C");

      // Verify stored in outbox
      const stored = await fetchNotificationOutbox({ status: "pending" });
      expect(stored.some((i) => i.id === outbox.id)).toBe(true);
    });

    it("prevents duplicate outbox entries when called with identical idempotencyKey", async () => {
      const first = await enqueueNotification({
        idempotencyKey: "unique-key-100",
        recipientName: "Kamal Perera",
        channel: "sms",
        notificationType: "booking_reminder",
      });

      const second = await enqueueNotification({
        idempotencyKey: "unique-key-100",
        recipientName: "Kamal Perera",
        channel: "sms",
        notificationType: "booking_reminder",
      });

      expect(first.id).toBe(second.id);
      expect(MOCK_NOTIFICATION_OUTBOX_STORE.filter((x) => x.idempotency_key === "unique-key-100")).toHaveLength(1);
    });
  });

  describe("2. Provider Adapters & Missing Credentials Guard", () => {
    it("returns 'not_configured' status when email provider credentials are not set in environment", async () => {
      const result = await sendEmailWithProvider({
        to: "customer@example.lk",
        subject: "Test",
        content: "Test Content",
      });

      // Without SMTP/Resend env variables set in tests, it must never claim false success
      expect(result.status).toBe("not_configured");
      expect(result.responseCode).toBe("ERR_CREDENTIALS_MISSING");
      expect(result.responseSummary).toContain("credentials not configured");
    });

    it("returns 'not_configured' status when SMS gateway credentials are not set", async () => {
      const result = await sendSMSWithProvider({
        toPhone: "+94771234567",
        content: "Test SMS Content",
      });

      expect(result.status).toBe("not_configured");
      expect(result.responseCode).toBe("ERR_SMS_VENDOR_PENDING");
      expect(result.responseSummary).toContain("pending owner approval");
    });

    it("records delivery attempts in notification_attempts without logging sensitive secrets", async () => {
      const outbox = await enqueueNotification({
        idempotencyKey: "attempt-test-1",
        recipientName: "Nimal Silva",
        recipientEmail: "nimal@example.lk",
        channel: "email",
        notificationType: "booking_confirmed",
      });

      const delivery = await deliverOutboxItem(outbox.id);
      expect(delivery.outboxId).toBe(outbox.id);
      expect(delivery.attempt).toBeTruthy();
      expect(delivery.attempt?.outbox_id).toBe(outbox.id);
      expect(delivery.attempt?.status).toBe("not_configured");

      // Verify no passwords or tokens in response summary
      expect(delivery.attempt?.response_summary).not.toContain("password");
      expect(delivery.attempt?.response_summary).not.toContain("secret");
      expect(delivery.attempt?.response_summary).not.toContain("Bearer");
    });

    it("prevents duplicate delivery dispatch if outbox item is already marked sent", async () => {
      const outbox = await enqueueNotification({
        idempotencyKey: "whatsapp-sent-test",
        recipientName: "Sunil Shantha",
        channel: "whatsapp_link",
        notificationType: "booking_confirmed",
      });

      // WhatsApp link sets to sent
      const first = await deliverOutboxItem(outbox.id);
      expect(first.status).toBe("sent");

      // Second delivery attempt must be idempotent
      const second = await deliverOutboxItem(outbox.id);
      expect(second.status).toBe("sent");
    });
  });

  describe("3. WhatsApp Click-to-Chat Link Generator", () => {
    it("generates safe wa.me link with confirmed salon phone number and URL-encoded text", () => {
      const result = buildWhatsAppClickToChatLink({
        reference: "RK-261208-8A1C",
        customerName: "Kasun",
        inquiryType: "booking_inquiry",
        locale: "en",
      });

      expect(result.url).toContain(`https://wa.me/${SALON_WHATSAPP_NORMALIZED}?text=`);
      expect(result.prefilledText).toContain("RK-261208-8A1C");
      expect(result.prefilledText).toContain("Kasun");
      expect(result.url).toContain(encodeURIComponent("RK-261208-8A1C"));

      // Must include mandatory customer-initiated disclaimer
      expect(result.disclaimerEn).toBe(WHATSAPP_DISCLAIMER_EN);
      expect(result.disclaimerSi).toBe(WHATSAPP_DISCLAIMER_SI);
    });

    it("supports Sinhala inquiries with proper localization", () => {
      const result = buildWhatsAppClickToChatLink({
        reference: "RK-261208-8A1C",
        inquiryType: "reschedule",
        locale: "si",
      });

      expect(result.prefilledText).toContain("වෙනත් දිනයකට මාරු කිරීමට අවශ්‍යයි");
      expect(result.url).toContain(encodeURIComponent("RK-261208-8A1C"));
    });
  });

  describe("4. Marketing Opt-In Compliance & Consent Protection", () => {
    it("strictly blocks promotional marketing message if customer has NOT opted in", async () => {
      const blocked = await enqueueNotification({
        idempotencyKey: "promo:spring-2026:unconsented",
        recipientName: "Guest User",
        recipientPhone: "+94779876543",
        channel: "sms",
        notificationType: "marketing_promo",
        isMarketing: true,
        marketingOptIn: false, // NOT opted in
        payload: {
          customerName: "Guest User",
          promoTitle: "50% Off Shave",
          promoBody: "Special season promotion",
        },
      });

      expect(blocked.status).toBe("opted_out");
      expect(blocked.last_error).toContain("Customer has not opted into marketing");

      // Attempting to deliver must be suppressed
      const delivery = await deliverOutboxItem(blocked.id);
      expect(delivery.success).toBe(false);
      expect(delivery.status).toBe("opted_out");
    });

    it("allows promotional marketing message when customer HAS recorded opt-in", async () => {
      const allowed = await enqueueNotification({
        idempotencyKey: "promo:spring-2026:consented",
        recipientName: "Loyal Member",
        recipientPhone: "+94771122334",
        channel: "sms",
        notificationType: "marketing_promo",
        isMarketing: true,
        marketingOptIn: true, // EXPLICIT opt-in
        payload: {
          customerName: "Loyal Member",
          promoTitle: "Signature Shave Gift",
          promoBody: "Enjoy your member-exclusive hot towel treatment",
        },
      });

      expect(allowed.status).toBe("pending");
      expect(allowed.rendered_content).toContain("opted into RUKA promotions");
    });
  });

  describe("5. Localized Bilingual Templates", () => {
    it("renders booking confirmation in Sinhala with Colombo instructions", () => {
      const template = renderNotificationTemplate(
        "booking_confirmed",
        {
          customerName: "තරිඳු",
          reference: "RK-261208-8A1C",
          barberName: "කසුන් පෙරේරා",
          dateTime: "දෙසැ 08, 2026 පෙ.ව. 10:00",
          serviceNames: ["සාම්ප්‍රදායික කොණ්ඩ කැපීම"],
        },
        "si"
      );

      expect(template.subject).toContain("වෙන්කිරීම තහවුරුයි");
      expect(template.content).toContain("ආයුබෝවන් තරිඳු");
      expect(template.content).toContain("කසුන් පෙරේරා");
      expect(template.content).toContain("විනාඩි 15ක සහන කාලයක්");
    });

    it("renders cancellation notification with reason", () => {
      const template = renderNotificationTemplate(
        "booking_cancelled",
        {
          customerName: "Kamal",
          reference: "RK-261208-8A1C",
          reason: "Customer schedule conflict",
        },
        "en"
      );

      expect(template.subject).toContain("Appointment Cancelled");
      expect(template.content).toContain("Customer schedule conflict");
      expect(template.content).toContain("+94 77 123 4567");
    });
  });

  describe("6. Booking Lifecycle Integration Helpers", () => {
    it("enqueues both SMS and email notifications upon booking confirmation", async () => {
      const result = await triggerBookingConfirmedNotification(MOCK_BOOKING, "en");

      expect(result.smsOutbox).toBeTruthy();
      expect(result.smsOutbox.channel).toBe("sms");
      expect(result.smsOutbox.notification_type).toBe("booking_confirmed");

      expect(result.emailOutbox).toBeTruthy();
      expect(result.emailOutbox?.channel).toBe("email");
      expect(result.emailOutbox?.recipient_email).toBe("kamal@example.lk");
    });

    it("enqueues cancellation notifications with reason", async () => {
      const result = await triggerBookingCancelledNotification(
        MOCK_BOOKING,
        "Customer requested cancellation",
        "en"
      );

      expect(result.smsOutbox.notification_type).toBe("booking_cancelled");
      expect(result.smsOutbox.rendered_content).toContain("Customer requested cancellation");
    });
  });

  describe("7. Admin Notifications API & Role Authorization", () => {
    it("denies access to non-managers with 403 status", async () => {
      const req = new Request("http://localhost:3000/api/admin/notifications", {
        method: "GET",
        headers: { "x-staff-role": "customer" },
      });

      const response = await notificationsGetHandler(req);
      expect(response.status).toBe(403);
    });

    it("allows managers to view and filter notification outbox via GET /api/admin/notifications", async () => {
      await enqueueNotification({
        idempotencyKey: "api-test-item",
        recipientName: "Test User",
        channel: "sms",
        notificationType: "booking_reminder",
      });

      const req = new Request("http://localhost:3000/api/admin/notifications?channel=sms", {
        method: "GET",
        headers: { "x-staff-role": "manager" },
      });

      const response = await notificationsGetHandler(req);
      expect(response.status).toBe(200);
      const data = await response.json();
      expect(data.success).toBe(true);
      expect(Array.isArray(data.items)).toBe(true);
    });

    it("handles notification retry via POST /api/admin/notifications/retry", async () => {
      const item = await enqueueNotification({
        idempotencyKey: "retry-api-test",
        recipientName: "Retry User",
        recipientPhone: "+94771234567",
        channel: "sms",
        notificationType: "booking_reminder",
      });

      const req = new Request("http://localhost:3000/api/admin/notifications/retry", {
        method: "POST",
        headers: { "x-staff-role": "manager", "Content-Type": "application/json" },
        body: JSON.stringify({ outboxId: item.id }),
      });

      const response = await retryPostHandler(req);
      expect(response.status).toBe(200);
      const data = await response.json();
      expect(data.success).toBe(false); // Unconfigured in test environment
      expect(data.status).toBe("not_configured");
    });
  });
});
