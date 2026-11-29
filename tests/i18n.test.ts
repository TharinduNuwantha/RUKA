import { describe, expect, it } from "vitest";
import {
  formatLKR,
  formatDateTime,
  formatDate,
  formatTime,
  formatDuration,
  formatPhone,
} from "@/lib/formatters";
import { getDictionary } from "@/lib/i18n/dictionary";

describe("Bilingual Formatters & Dictionary (Task 05)", () => {
  it("formats LKR currency as whole rupees in English and Sinhala", () => {
    expect(formatLKR(1500, "en")).toBe("LKR 1,500");
    expect(formatLKR(1500, "si")).toBe("රු. 1,500");
    expect(formatLKR(3290, "en")).toBe("LKR 3,290");
    expect(formatLKR(3290, "si")).toBe("රු. 3,290");
  });

  it("formats timestamps consistently in Asia/Colombo timezone", () => {
    // 2026-11-29T10:00:00Z is 15:30 (3:30 PM) in Asia/Colombo (UTC+5:30)
    const testDate = "2026-11-29T10:00:00.000Z";
    const formattedEn = formatDateTime(testDate, { locale: "en" });
    expect(formattedEn).toContain("3:30");
    expect(formattedEn).toContain("PM");

    const timeEn = formatTime(testDate, "en");
    expect(timeEn).toBe("3:30 PM");

    const dateEn = formatDate(testDate, "en");
    expect(dateEn).toContain("2026");
  });

  it("formats durations accurately in minutes and hours", () => {
    expect(formatDuration(30, "en")).toBe("30 mins");
    expect(formatDuration(30, "si")).toBe("මිනිත්තු 30");
    expect(formatDuration(60, "en")).toBe("1 hr");
    expect(formatDuration(60, "si")).toBe("පැය 1");
    expect(formatDuration(90, "en")).toBe("1 hr 30 mins");
    expect(formatDuration(90, "si")).toBe("පැය 1 මිනිත්තු 30");
  });

  it("normalizes and formats phone numbers for display", () => {
    expect(formatPhone("0771234567")).toBe("+94 77 123 4567");
    expect(formatPhone("+94771234567")).toBe("+94 77 123 4567");
    expect(formatPhone("712345678")).toBe("+94 71 234 5678");
  });

  it("returns fallback strings and localized dictionary values correctly", () => {
    const enDict = getDictionary("en");
    const siDict = getDictionary("si");

    expect(enDict.t("common", "brandName")).toBe("RUKA BARBER");
    expect(siDict.t("common", "brandName")).toBe("රුකා බාබර්");
    expect(enDict.t("common", "bookNow")).toBe("Book Appointment");
    expect(siDict.t("common", "bookNow")).toBe("වේලාවක් වෙන්කරවා ගන්න");
  });
});
