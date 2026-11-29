import { APP_TIMEZONE } from "./constants";

/**
 * Colombo timezone offset in minutes: UTC+05:30 = +330 minutes.
 * Sri Lanka does not observe Daylight Saving Time.
 */
export const COLOMBO_OFFSET_MINUTES = 330;
export const COLOMBO_OFFSET_MS = COLOMBO_OFFSET_MINUTES * 60 * 1000;

/**
 * Returns the current date in Asia/Colombo as 'YYYY-MM-DD'.
 */
export function getColomboTodayDateString(now = new Date()): string {
  // Use Intl.DateTimeFormat to get Colombo year, month, day reliably
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: APP_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  return formatter.format(now); // en-CA outputs YYYY-MM-DD
}

/**
 * Returns current instant in Asia/Colombo as { year, month, day, hours, minutes, seconds }.
 */
export function getColomboParts(date = new Date()): {
  year: number;
  month: number;
  day: number;
  hours: number;
  minutes: number;
  seconds: number;
  dayOfWeek: number;
} {
  const colomboTime = new Date(date.getTime() + COLOMBO_OFFSET_MS);
  return {
    year: colomboTime.getUTCFullYear(),
    month: colomboTime.getUTCMonth() + 1,
    day: colomboTime.getUTCDate(),
    hours: colomboTime.getUTCHours(),
    minutes: colomboTime.getUTCMinutes(),
    seconds: colomboTime.getUTCSeconds(),
    dayOfWeek: colomboTime.getUTCDay(), // 0 = Sun, 1 = Mon, ..., 6 = Sat
  };
}

/**
 * Parses a YYYY-MM-DD date string and returns the day of the week (0 = Sun, 6 = Sat) in Colombo.
 */
export function getDayOfWeekForDateString(dateStr: string): number {
  const parts = dateStr.split("-");
  const year = parseInt(parts[0] || "1970", 10);
  const month = parseInt(parts[1] || "1", 10) - 1;
  const day = parseInt(parts[2] || "1", 10);
  // Construct UTC date for noon to avoid any boundary issues
  const utcDate = new Date(Date.UTC(year, month, day, 12, 0, 0));
  return utcDate.getUTCDay();
}

/**
 * Converts a Colombo calendar date (YYYY-MM-DD) and local time (HH:mm or HH:mm:ss)
 * to an authoritative UTC Date object.
 */
export function colomboTimeToUtcDate(dateStr: string, timeStr: string): Date {
  const dateParts = dateStr.split("-");
  const timeParts = timeStr.split(":");
  const year = parseInt(dateParts[0] || "1970", 10);
  const month = parseInt(dateParts[1] || "1", 10) - 1;
  const day = parseInt(dateParts[2] || "1", 10);
  const hours = parseInt(timeParts[0] || "0", 10);
  const minutes = parseInt(timeParts[1] || "0", 10);
  const seconds = timeParts[2] ? parseInt(timeParts[2], 10) : 0;

  // Colombo is UTC + 5h 30m. So UTC = Colombo - 5h 30m.
  const colomboEpoch = Date.UTC(year, month, day, hours, minutes, seconds);
  const utcEpoch = colomboEpoch - COLOMBO_OFFSET_MS;
  return new Date(utcEpoch);
}

/**
 * Converts a UTC Date to a Colombo time string 'HH:mm'.
 */
export function utcDateToColomboTime(utcDate: Date): string {
  const colomboTime = new Date(utcDate.getTime() + COLOMBO_OFFSET_MS);
  const hours = String(colomboTime.getUTCHours()).padStart(2, "0");
  const minutes = String(colomboTime.getUTCMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
}

/**
 * Converts a time string 'HH:mm' or 'HH:mm:ss' to minutes since start of day (0-1439).
 */
export function timeStringToMinutes(timeStr: string): number {
  const parts = timeStr.split(":");
  const hours = parseInt(parts[0] || "0", 10);
  const minutes = parseInt(parts[1] || "0", 10);
  return hours * 60 + minutes;
}

/**
 * Converts minutes since start of day (0-1439) to 'HH:mm' string.
 */
export function minutesToTimeString(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

/**
 * Checks if two time intervals [startA, endA) and [startB, endB) overlap.
 */
export function intervalsOverlap(
  startA: number,
  endA: number,
  startB: number,
  endB: number
): boolean {
  return startA < endB && endA > startB;
}

/**
 * Formats a Date into standard ISO string with UTC 'Z'.
 */
export function toUtcIsoString(date: Date): string {
  return date.toISOString();
}
