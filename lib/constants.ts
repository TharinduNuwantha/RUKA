export const APP_TIMEZONE = "Asia/Colombo" as const;
export const APP_CURRENCY = "LKR" as const;
export const SUPPORTED_LOCALES = ["en", "si"] as const;
export type SupportedLocale = (typeof SUPPORTED_LOCALES)[number];
