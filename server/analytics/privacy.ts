import crypto from "crypto";

export interface AnalyticsEventInput {
  eventName: string;
  path: string;
  locale?: string;
  referrer?: string;
  userAgent?: string;
  ipAddress?: string;
  doNotTrack?: boolean;
  metadata?: Record<string, unknown>;
}

export interface SanitizedAnalyticsEvent {
  id: string;
  eventName: string;
  path: string;
  locale: string;
  referrerDomain: string | null;
  anonymizedSessionHash: string | null;
  deviceType: "mobile" | "desktop" | "tablet" | "bot" | "unknown";
  timestamp: string;
  metadata: Record<string, string | number | boolean>;
}

// In-memory ring buffer of events for testing and local analysis (max 500 records)
const IN_MEMORY_EVENTS: SanitizedAnalyticsEvent[] = [];
const MAX_EVENTS_IN_MEMORY = 500;

// Disallowed PII field patterns according to Task 26 specifications
const PII_KEY_PATTERNS = [
  /phone/i,
  /email/i,
  /name/i,
  /note/i,
  /token/i,
  /secret/i,
  /password/i,
  /credit/i,
  /card/i,
  /member(ship)?_?id/i,
  /customer_?id/i,
  /style/i,
  /photo/i,
  /address/i,
  /nic/i,
  /passport/i,
];

/**
 * Returns a daily rotating salt to prevent cross-day tracking of IP addresses.
 */
function getDailySalt(): string {
  const dateStr = new Date().toISOString().slice(0, 10);
  const secret = process.env.ANALYTICS_SALT || "ruka-colombo-privacy-salt";
  return crypto.createHash("sha256").update(`${dateStr}:${secret}`).digest("hex").slice(0, 16);
}

/**
 * Generates a one-way anonymized daily session hash from IP + UserAgent.
 * Cannot be reversed to an IP address and expires at midnight UTC.
 */
export function anonymizeClient(ip?: string, userAgent?: string): string | null {
  if (!ip) return null;
  const salt = getDailySalt();
  return crypto
    .createHash("sha256")
    .update(`${salt}:${ip}:${userAgent || "unknown"}`)
    .digest("hex")
    .slice(0, 16);
}

/**
 * Detects device category purely from User-Agent string without third-party tracking.
 */
export function detectDeviceType(
  userAgent?: string
): "mobile" | "desktop" | "tablet" | "bot" | "unknown" {
  if (!userAgent) return "unknown";
  const ua = userAgent.toLowerCase();
  if (/bot|crawler|spider|crawling/i.test(ua)) return "bot";
  if (/ipad|tablet|(android(?!.*mobile))/i.test(ua)) return "tablet";
  if (/mobile|iphone|ipod|android/i.test(ua)) return "mobile";
  return "desktop";
}

/**
 * Strips PII and query parameters from URL path before storing.
 */
export function sanitizePath(rawPath: string): string {
  try {
    const url = new URL(rawPath, "https://rukabarber.lk");
    // Strip all query parameters to prevent leakage of tokens, customer IDs, or booking references
    return url.pathname;
  } catch {
    const segment = rawPath.split("?")[0] || "";
    return segment.split("#")[0] || "/";
  }
}

/**
 * Deep check: Returns true if any key in the metadata matches PII patterns.
 */
export function containsPii(data: Record<string, unknown>): boolean {
  for (const [key, value] of Object.entries(data)) {
    if (PII_KEY_PATTERNS.some((pattern) => pattern.test(key))) {
      return true;
    }
    if (typeof value === "string") {
      // Check for phone number patterns (e.g. +94... or 07...)
      if (/^(\+94|0)[0-9]{9,10}$/.test(value.replace(/[\s-]/g, ""))) {
        return true;
      }
      // Check for email patterns
      if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        return true;
      }
    }
    if (typeof value === "object" && value !== null) {
      if (containsPii(value as Record<string, unknown>)) {
        return true;
      }
    }
  }
  return false;
}

/**
 * Strips any potential PII keys and primitives from metadata.
 */
export function sanitizeMetadata(
  meta?: Record<string, unknown>
): Record<string, string | number | boolean> {
  if (!meta) return {};
  const cleaned: Record<string, string | number | boolean> = {};

  for (const [key, val] of Object.entries(meta)) {
    if (PII_KEY_PATTERNS.some((pattern) => pattern.test(key))) {
      continue; // Drop PII keys completely
    }
    if (typeof val === "string" || typeof val === "number" || typeof val === "boolean") {
      // Validate that value doesn't look like an email or phone number
      const strVal = String(val);
      if (
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(strVal) ||
        /^(\+94|0)[0-9]{9,10}$/.test(strVal.replace(/[\s-]/g, ""))
      ) {
        continue;
      }
      cleaned[key] = val;
    }
  }
  return cleaned;
}

/**
 * Extracts referrer domain only without search terms or tracking params.
 */
export function sanitizeReferrer(referrer?: string): string | null {
  if (!referrer) return null;
  try {
    const url = new URL(referrer);
    return url.hostname;
  } catch {
    return null;
  }
}

/**
 * Records an analytics event with strict privacy guarantees:
 * - Drops event if DNT or Sec-GPC is active.
 * - Rejects any payload containing PII.
 * - Daily anonymized IP hashes.
 */
export async function recordAnalyticsEvent(
  input: AnalyticsEventInput
): Promise<{ recorded: boolean; reason?: string }> {
  // Respect Do Not Track (DNT: 1 or Sec-GPC)
  if (input.doNotTrack) {
    return { recorded: false, reason: "DNT_HONORED" };
  }

  // Reject payloads with PII
  if (input.metadata && containsPii(input.metadata)) {
    return { recorded: false, reason: "PII_REJECTED" };
  }

  const sanitizedEvent: SanitizedAnalyticsEvent = {
    id: crypto.randomUUID(),
    eventName: input.eventName.slice(0, 50).trim(),
    path: sanitizePath(input.path),
    locale: input.locale === "si" ? "si" : "en",
    referrerDomain: sanitizeReferrer(input.referrer),
    anonymizedSessionHash: anonymizeClient(input.ipAddress, input.userAgent),
    deviceType: detectDeviceType(input.userAgent),
    timestamp: new Date().toISOString(),
    metadata: sanitizeMetadata(input.metadata),
  };

  IN_MEMORY_EVENTS.push(sanitizedEvent);
  if (IN_MEMORY_EVENTS.length > MAX_EVENTS_IN_MEMORY) {
    IN_MEMORY_EVENTS.shift();
  }

  return { recorded: true };
}

/**
 * Retrieves the in-memory sanitized event log for auditing and tests.
 */
export function getSanitizedEvents(): SanitizedAnalyticsEvent[] {
  return [...IN_MEMORY_EVENTS];
}

/**
 * Clears in-memory events (useful for test isolation).
 */
export function clearSanitizedEvents(): void {
  IN_MEMORY_EVENTS.length = 0;
}
