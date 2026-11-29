import crypto from "crypto";
import { getSupabaseAdminClient } from "@/server/supabase/admin";
import type {
  NotificationOutbox,
  NotificationAttempt,
  NotificationChannel,
  NotificationType,
  NotificationStatus,
  Json,
} from "@/types/database";
import type { BookingWithDetails } from "@/server/booking/service";
import {
  renderNotificationTemplate,
  type NotificationTemplateData,
} from "@/lib/notifications/templates";
import { sendEmailWithProvider } from "./providers/email";
import { sendSMSWithProvider } from "./providers/sms";
import { formatTime, formatDate } from "@/lib/formatters";

export interface EnqueueNotificationInput {
  idempotencyKey: string;
  recipientPhone?: string | null;
  recipientEmail?: string | null;
  recipientName: string;
  channel: NotificationChannel;
  notificationType: NotificationType;
  locale?: "en" | "si";
  isMarketing?: boolean;
  marketingOptIn?: boolean;
  bookingId?: string | null;
  payload?: NotificationTemplateData;
}

export interface DeliveryResult {
  success: boolean;
  status: NotificationStatus;
  outboxId: string;
  attempt?: NotificationAttempt;
  error?: string;
}

// In-memory fallback stores for tests and offline development
export const MOCK_NOTIFICATION_OUTBOX_STORE: NotificationOutbox[] = [];
export const MOCK_NOTIFICATION_ATTEMPTS_STORE: NotificationAttempt[] = [];

/**
 * Enqueues a notification into the durable outbox BEFORE delivery attempts.
 * Prevents duplicates via unique idempotencyKey.
 * Strictly verifies marketing opt-in before allowing promotional messages.
 */
export async function enqueueNotification(
  input: EnqueueNotificationInput
): Promise<NotificationOutbox> {
  const {
    idempotencyKey,
    recipientPhone = null,
    recipientEmail = null,
    recipientName,
    channel,
    notificationType,
    locale = "en",
    isMarketing = false,
    marketingOptIn = false,
    bookingId = null,
    payload = { customerName: recipientName },
  } = input;

  // 1. Idempotency check: Return existing outbox item if already registered
  const existing = await fetchOutboxByIdempotencyKey(idempotencyKey);
  if (existing) {
    return existing;
  }

  // 2. Marketing consent guard: Non-transactional promo messages require explicit opt-in
  let initialStatus: NotificationStatus = "pending";
  if (isMarketing && !marketingOptIn) {
    initialStatus = "opted_out";
  }

  // 3. Render localized subject and body
  const rendered = renderNotificationTemplate(notificationType, payload, locale);
  const outboxId = crypto.randomUUID();
  const nowIso = new Date().toISOString();

  const outboxRecord: NotificationOutbox = {
    id: outboxId,
    idempotency_key: idempotencyKey,
    recipient_phone: recipientPhone,
    recipient_email: recipientEmail,
    recipient_name: recipientName,
    channel,
    notification_type: notificationType,
    locale,
    is_marketing: isMarketing,
    status: initialStatus,
    payload: payload as unknown as Json,
    rendered_subject: rendered.subject,
    rendered_content: rendered.content,
    booking_id: bookingId,
    retry_count: 0,
    max_retries: 3,
    last_error: initialStatus === "opted_out" ? "Blocked: Customer has not opted into marketing messages" : null,
    sent_at: null,
    created_at: nowIso,
    updated_at: nowIso,
  };

  // 4. Persist to Supabase or fallback store
  try {
    const supabase = getSupabaseAdminClient();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const db = supabase as any;
    const { data, error } = await db
      .from("notification_outbox")
      .insert(outboxRecord)
      .select()
      .single();

    if (error || !data) {
      MOCK_NOTIFICATION_OUTBOX_STORE.push(outboxRecord);
      return outboxRecord;
    }
    return data as NotificationOutbox;
  } catch {
    MOCK_NOTIFICATION_OUTBOX_STORE.push(outboxRecord);
    return outboxRecord;
  }
}

/**
 * Delivers an enqueued outbox item using the provider adapter.
 * Idempotent: Does not re-send if already 'sent'.
 * Appends delivery trial to notification_attempts with sanitized redacted logs.
 */
export async function deliverOutboxItem(outboxId: string): Promise<DeliveryResult> {
  const item = await fetchOutboxById(outboxId);
  if (!item) {
    throw new Error(`Notification outbox item with ID '${outboxId}' not found.`);
  }

  // Idempotency: Do not re-send if already delivered
  if (item.status === "sent") {
    return {
      success: true,
      status: "sent",
      outboxId: item.id,
    };
  }

  // Marketing block: Do not send if customer opted out
  if (item.status === "opted_out") {
    return {
      success: false,
      status: "opted_out",
      outboxId: item.id,
      error: "Delivery suppressed: Customer opted out of marketing communications.",
    };
  }

  // Route to channel provider
  let deliveryResult: {
    status: NotificationStatus;
    provider: string;
    responseCode?: string;
    responseSummary: string;
  } = {
    status: "failed",
    provider: "unknown",
    responseCode: "ERR_UNKNOWN_CHANNEL",
    responseSummary: `Unsupported notification channel '${item.channel}'`,
  };

  if (item.channel === "email") {
    if (!item.recipient_email) {
      deliveryResult = {
        status: "failed",
        provider: "email_adapter",
        responseCode: "ERR_MISSING_EMAIL",
        responseSummary: "Recipient email address is missing.",
      };
    } else {
      deliveryResult = await sendEmailWithProvider({
        to: item.recipient_email,
        subject: item.rendered_subject || "RUKA BARBER Notification",
        content: item.rendered_content,
      });
    }
  } else if (item.channel === "sms") {
    if (!item.recipient_phone) {
      deliveryResult = {
        status: "failed",
        provider: "sms_adapter",
        responseCode: "ERR_MISSING_PHONE",
        responseSummary: "Recipient mobile phone number is missing.",
      };
    } else {
      deliveryResult = await sendSMSWithProvider({
        toPhone: item.recipient_phone,
        content: item.rendered_content,
      });
    }
  } else if (item.channel === "whatsapp_link") {
    // WhatsApp link generation is client-assisted and immediately marked as sent/ready
    deliveryResult = {
      status: "sent",
      provider: "whatsapp_click_to_chat",
      responseCode: "200_LINK_GENERATED",
      responseSummary: "WhatsApp concierge click-to-chat link generated.",
    };
  }

  const nowIso = new Date().toISOString();
  const attemptId = crypto.randomUUID();

  // Audit attempt record (Strictly sanitized, no tokens or secrets logged)
  const attemptRecord: NotificationAttempt = {
    id: attemptId,
    outbox_id: item.id,
    provider: deliveryResult.provider,
    status: deliveryResult.status,
    response_code: deliveryResult.responseCode || null,
    response_summary: deliveryResult.responseSummary,
    attempted_at: nowIso,
  };

  // Update outbox state
  const isSent = deliveryResult.status === "sent";
  const updatedStatus = deliveryResult.status;
  const newRetryCount = isSent ? item.retry_count : item.retry_count + 1;
  const lastError = isSent ? null : deliveryResult.responseSummary;

  try {
    const supabase = getSupabaseAdminClient();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const db = supabase as any;

    await db.from("notification_attempts").insert(attemptRecord);
    await db
      .from("notification_outbox")
      .update({
        status: updatedStatus,
        sent_at: isSent ? nowIso : item.sent_at,
        retry_count: newRetryCount,
        last_error: lastError,
        updated_at: nowIso,
      })
      .eq("id", item.id);
  } catch {
    MOCK_NOTIFICATION_ATTEMPTS_STORE.push(attemptRecord);
    const mockIdx = MOCK_NOTIFICATION_OUTBOX_STORE.findIndex((x) => x.id === item.id);
    if (mockIdx !== -1 && MOCK_NOTIFICATION_OUTBOX_STORE[mockIdx]) {
      const target = MOCK_NOTIFICATION_OUTBOX_STORE[mockIdx]!;
      target.status = updatedStatus;
      target.sent_at = isSent ? nowIso : target.sent_at;
      target.retry_count = newRetryCount;
      target.last_error = lastError;
      target.updated_at = nowIso;
    }
  }

  return {
    success: isSent,
    status: updatedStatus,
    outboxId: item.id,
    attempt: attemptRecord,
    error: isSent ? undefined : deliveryResult.responseSummary,
  };
}

/**
 * Retries delivery of a failed or unconfigured outbox item.
 * Strictly respects max_retries boundary.
 */
export async function retryNotification(outboxId: string): Promise<DeliveryResult> {
  const item = await fetchOutboxById(outboxId);
  if (!item) {
    throw new Error(`Notification outbox item '${outboxId}' not found.`);
  }

  if (item.status === "sent") {
    return { success: true, status: "sent", outboxId };
  }

  if (item.retry_count >= item.max_retries) {
    throw new Error(
      `Maximum retry attempts (${item.max_retries}) reached for outbox item '${outboxId}'. Manual intervention required.`
    );
  }

  return deliverOutboxItem(outboxId);
}

/**
 * Triggers full booking confirmation notifications:
 * 1. Email notification (if email present)
 * 2. SMS notification (to normalized phone)
 * 3. WhatsApp click-to-chat inquiry reference in payload
 */
export async function triggerBookingConfirmedNotification(
  booking: BookingWithDetails,
  locale: "en" | "si" = "en"
): Promise<{ emailOutbox?: NotificationOutbox; smsOutbox: NotificationOutbox }> {
  const { customer, staff, items, booking_reference } = booking;
  const colomboTimeFormatted = `${formatDate(booking.start_time, locale)} ${formatTime(booking.start_time, locale)}`;
  const serviceNames = items.map((i) => (locale === "si" ? i.service_name_si : i.service_name_en));

  const payload: NotificationTemplateData = {
    customerName: customer.full_name,
    reference: booking_reference,
    barberName: staff.full_name,
    dateTime: colomboTimeFormatted,
    serviceNames,
    totalPriceLkr: booking.total_price_lkr,
  };

  // Enqueue SMS notification
  const smsOutbox = await enqueueNotification({
    idempotencyKey: `confirmed:sms:${booking.id}`,
    recipientPhone: customer.phone,
    recipientName: customer.full_name,
    channel: "sms",
    notificationType: "booking_confirmed",
    locale,
    bookingId: booking.id,
    payload,
  });

  // Enqueue Email notification (if email provided)
  let emailOutbox: NotificationOutbox | undefined;
  if (customer.email) {
    emailOutbox = await enqueueNotification({
      idempotencyKey: `confirmed:email:${booking.id}`,
      recipientEmail: customer.email,
      recipientName: customer.full_name,
      channel: "email",
      notificationType: "booking_confirmed",
      locale,
      bookingId: booking.id,
      payload,
    });
  }

  return { emailOutbox, smsOutbox };
}

/**
 * Triggers appointment cancellation notifications.
 */
export async function triggerBookingCancelledNotification(
  booking: BookingWithDetails,
  reason?: string,
  locale: "en" | "si" = "en"
): Promise<{ emailOutbox?: NotificationOutbox; smsOutbox: NotificationOutbox }> {
  const { customer, booking_reference } = booking;

  const payload: NotificationTemplateData = {
    customerName: customer.full_name,
    reference: booking_reference,
    reason: reason || booking.cancellation_reason || undefined,
  };

  const smsOutbox = await enqueueNotification({
    idempotencyKey: `cancelled:sms:${booking.id}`,
    recipientPhone: customer.phone,
    recipientName: customer.full_name,
    channel: "sms",
    notificationType: "booking_cancelled",
    locale,
    bookingId: booking.id,
    payload,
  });

  let emailOutbox: NotificationOutbox | undefined;
  if (customer.email) {
    emailOutbox = await enqueueNotification({
      idempotencyKey: `cancelled:email:${booking.id}`,
      recipientEmail: customer.email,
      recipientName: customer.full_name,
      channel: "email",
      notificationType: "booking_cancelled",
      locale,
      bookingId: booking.id,
      payload,
    });
  }

  return { emailOutbox, smsOutbox };
}

/**
 * Fetches all outbox notifications for administrative review.
 */
export async function fetchNotificationOutbox(params: {
  status?: NotificationStatus | "all";
  channel?: NotificationChannel | "all";
  limit?: number;
} = {}): Promise<NotificationOutbox[]> {
  const { status = "all", channel = "all", limit = 50 } = params;

  try {
    const supabase = getSupabaseAdminClient();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const db = supabase as any;
    let query = db
      .from("notification_outbox")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(limit);

    if (status !== "all") query = query.eq("status", status);
    if (channel !== "all") query = query.eq("channel", channel);

    const { data, error } = await query;
    if (error || !data || data.length === 0) {
      return fetchMockNotificationOutbox(params);
    }
    return data as NotificationOutbox[];
  } catch {
    return fetchMockNotificationOutbox(params);
  }
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

async function fetchOutboxById(id: string): Promise<NotificationOutbox | null> {
  try {
    const supabase = getSupabaseAdminClient();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const db = supabase as any;
    const { data, error } = await db
      .from("notification_outbox")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error || !data) {
      return MOCK_NOTIFICATION_OUTBOX_STORE.find((x) => x.id === id) || null;
    }
    return data as NotificationOutbox;
  } catch {
    return MOCK_NOTIFICATION_OUTBOX_STORE.find((x) => x.id === id) || null;
  }
}

async function fetchOutboxByIdempotencyKey(key: string): Promise<NotificationOutbox | null> {
  try {
    const supabase = getSupabaseAdminClient();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const db = supabase as any;
    const { data, error } = await db
      .from("notification_outbox")
      .select("*")
      .eq("idempotency_key", key)
      .maybeSingle();
    if (error || !data) {
      return MOCK_NOTIFICATION_OUTBOX_STORE.find((x) => x.idempotency_key === key) || null;
    }
    return data as NotificationOutbox;
  } catch {
    return MOCK_NOTIFICATION_OUTBOX_STORE.find((x) => x.idempotency_key === key) || null;
  }
}

function fetchMockNotificationOutbox(params: {
  status?: NotificationStatus | "all";
  channel?: NotificationChannel | "all";
  limit?: number;
}): NotificationOutbox[] {
  let list = [...MOCK_NOTIFICATION_OUTBOX_STORE];
  if (params.status && params.status !== "all") {
    list = list.filter((i) => i.status === params.status);
  }
  if (params.channel && params.channel !== "all") {
    list = list.filter((i) => i.channel === params.channel);
  }
  list.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  return list.slice(0, params.limit || 50);
}
