import type { SupportedLocale } from "@/lib/constants";

export interface BusinessHourLike {
  day_of_week: number; // 0 = Sun, 1 = Mon, ..., 6 = Sat
  open_time: string;
  close_time: string;
  is_closed: boolean;
}

export interface FormattedHoursGroup {
  label: string;
  timeText: string;
  isClosed: boolean;
}

const DAY_NAMES: Record<number, { en: string; si: string; shortEn: string }> = {
  0: { en: "Sunday", si: "ඉරිදා", shortEn: "Sun" },
  1: { en: "Monday", si: "සඳුදා", shortEn: "Mon" },
  2: { en: "Tuesday", si: "අඟහරුවාදා", shortEn: "Tue" },
  3: { en: "Wednesday", si: "බදාදා", shortEn: "Wed" },
  4: { en: "Thursday", si: "බ්‍රහස්පතින්දා", shortEn: "Thu" },
  5: { en: "Friday", si: "සිකුරාදා", shortEn: "Fri" },
  6: { en: "Saturday", si: "සෙනසුරාදා", shortEn: "Sat" },
};

function trimSeconds(timeStr: string): string {
  const parts = timeStr.split(":");
  if (parts.length >= 2) {
    return `${parts[0]!.padStart(2, "0")}:${parts[1]!.padStart(2, "0")}`;
  }
  return timeStr;
}

function slotSignature(h: BusinessHourLike): string {
  return h.is_closed ? "CLOSED" : `${trimSeconds(h.open_time)}–${trimSeconds(h.close_time)}`;
}

/**
 * Formats authoritative business_hours rows (Mon -> Sun order) into clean contiguous ranges
 * for consistent display across Homepage, Contact, Footer, and Booking information.
 */
export function formatBusinessHoursSummary(
  hours: BusinessHourLike[],
  locale: SupportedLocale,
  options?: { compact?: boolean }
): FormattedHoursGroup[] {
  const compact = options?.compact ?? false;
  // Display Mon (1) .. Sat (6) .. Sun (0)
  const orderedDays = [1, 2, 3, 4, 5, 6, 0];
  const byDay = new Map<number, BusinessHourLike>();
  for (const row of hours) {
    byDay.set(row.day_of_week, row);
  }

  const orderedRows = orderedDays
    .map((d) => byDay.get(d))
    .filter((row): row is BusinessHourLike => Boolean(row));

  if (orderedRows.length === 0) {
    return [
      {
        label: locale === "si" ? "අඟහරුවාදා - ඉරිදා" : "Tue – Sun",
        timeText: "09:00 – 20:00",
        isClosed: false,
      },
      {
        label: locale === "si" ? "සඳුදා" : "Monday",
        timeText: locale === "si" ? "වසා ඇත" : "Closed",
        isClosed: true,
      },
    ];
  }

  // Group contiguous days with identical hours signature
  const rawGroups: Array<{ days: number[]; sig: string; isClosed: boolean }> = [];
  for (const row of orderedRows) {
    const sig = slotSignature(row);
    const prev = rawGroups[rawGroups.length - 1];
    if (prev && prev.sig === sig && prev.isClosed === row.is_closed) {
      prev.days.push(row.day_of_week);
    } else {
      rawGroups.push({ days: [row.day_of_week], sig, isClosed: row.is_closed });
    }
  }

  // Sort open groups before closed groups for readable presentation
  const sortedGroups = [
    ...rawGroups.filter((g) => !g.isClosed),
    ...rawGroups.filter((g) => g.isClosed),
  ];

  return sortedGroups.map((group) => {
    const first = group.days[0]!;
    const last = group.days[group.days.length - 1]!;
    const firstInfo = DAY_NAMES[first]!;
    const lastInfo = DAY_NAMES[last]!;

    let label: string;
    if (group.days.length === 1) {
      label = locale === "si" ? firstInfo.si : firstInfo.en;
    } else {
      label =
        locale === "si"
          ? `${firstInfo.si} - ${lastInfo.si}`
          : compact
            ? `${firstInfo.shortEn} – ${lastInfo.shortEn}`
            : `${firstInfo.en} – ${lastInfo.en}`;
    }

    return {
      label,
      timeText: group.isClosed
        ? locale === "si"
          ? "වසා ඇත"
          : "Closed"
        : group.sig.replace("–", " – "),
      isClosed: group.isClosed,
    };
  });
}

/**
 * Formats WhatsApp URL directly from authoritative SALON_SEO_CONFIG contact number.
 */
export function buildSalonWhatsAppUrl(whatsappNumber: string, text?: string): string {
  const digits = whatsappNumber.replace(/[^0-9]/g, "");
  const query = text ? `?text=${encodeURIComponent(text)}` : "";
  return `https://wa.me/${digits}${query}`;
}
