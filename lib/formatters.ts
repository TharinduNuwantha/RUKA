import { APP_TIMEZONE, type SupportedLocale } from "./constants";

export type { SupportedLocale };

/**
 * Format a number as whole Sri Lankan Rupees (LKR).
 * Never uses floating points for currency.
 */
export function formatLKR(amount: number, locale: SupportedLocale = "en"): string {
  const formattedNumber = new Intl.NumberFormat(locale === "si" ? "si-LK" : "en-LK", {
    maximumFractionDigits: 0,
    minimumFractionDigits: 0,
  }).format(amount);

  return locale === "si" ? `රු. ${formattedNumber}` : `LKR ${formattedNumber}`;
}

/**
 * Format a date or timestamp into Sri Lanka local time (Asia/Colombo).
 */
export function formatDateTime(
  dateOrIso: Date | string,
  options?: {
    locale?: SupportedLocale;
    dateStyle?: "full" | "long" | "medium" | "short";
    timeStyle?: "full" | "long" | "medium" | "short";
  }
): string {
  const date = typeof dateOrIso === "string" ? new Date(dateOrIso) : dateOrIso;
  const locale = options?.locale === "si" ? "si-LK" : "en-US";

  return new Intl.DateTimeFormat(locale, {
    timeZone: APP_TIMEZONE,
    dateStyle: options?.dateStyle ?? "medium",
    timeStyle: options?.timeStyle ?? "short",
  }).format(date);
}

/**
 * Format date only in Asia/Colombo.
 */
export function formatDate(dateOrIso: Date | string, locale: SupportedLocale = "en"): string {
  const date = typeof dateOrIso === "string" ? new Date(dateOrIso) : dateOrIso;
  return new Intl.DateTimeFormat(locale === "si" ? "si-LK" : "en-US", {
    timeZone: APP_TIMEZONE,
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

/**
 * Format time only in Asia/Colombo (e.g. 10:00 AM / පෙ.ව. 10:00).
 */
export function formatTime(dateOrIso: Date | string, locale: SupportedLocale = "en"): string {
  const date = typeof dateOrIso === "string" ? new Date(dateOrIso) : dateOrIso;
  return new Intl.DateTimeFormat(locale === "si" ? "si-LK" : "en-US", {
    timeZone: APP_TIMEZONE,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}

/**
 * Format duration in minutes into locale-appropriate string.
 */
export function formatDuration(minutes: number, locale: SupportedLocale = "en"): string {
  if (minutes < 60) {
    return locale === "si" ? `මිනිත්තු ${minutes}` : `${minutes} mins`;
  }
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  if (remainingMinutes === 0) {
    return locale === "si" ? `පැය ${hours}` : `${hours} hr${hours > 1 ? "s" : ""}`;
  }
  return locale === "si"
    ? `පැය ${hours} මිනිත්තු ${remainingMinutes}`
    : `${hours} hr ${remainingMinutes} mins`;
}

/**
 * Normalize and format a Sri Lankan phone number for display (+94 XX XXX XXXX).
 */
export function formatPhone(phone: string): string {
  let cleaned = phone.replace(/[^0-9]/g, "");
  if (cleaned.startsWith("0")) cleaned = cleaned.substring(1);
  if (cleaned.startsWith("94")) cleaned = cleaned.substring(2);

  if (cleaned.length === 9) {
    return `+94 ${cleaned.slice(0, 2)} ${cleaned.slice(2, 5)} ${cleaned.slice(5)}`;
  }
  return `+94 ${cleaned}`;
}

/**
 * Normalizes Sri Lankan phone number into E.164 (+94XXXXXXXXX) format.
 * Returns null if the phone is invalid.
 */
export function normalizePhoneNumber(phone: string): string | null {
  if (!phone) return null;
  let cleaned = phone.replace(/[^0-9]/g, "");
  if (cleaned.startsWith("0")) cleaned = cleaned.substring(1);
  if (cleaned.startsWith("94")) cleaned = cleaned.substring(2);

  if (cleaned.length === 9) {
    return `+94${cleaned}`;
  }
  return null;
}
