/**
 * RUKA BARBER — WCAG 2.1 AA Accessibility Verification Helpers
 * Validates brand colors, contrast ratios, and keyboard accessibility patterns.
 */

/**
 * Calculates relative luminance according to WCAG 2.1 specifications.
 * Formula: https://www.w3.org/TR/WCAG21/#dfn-relative-luminance
 */
export function getRelativeLuminance(hexColor: string): number {
  const cleanHex = hexColor.replace("#", "").trim();
  const r = parseInt(cleanHex.substring(0, 2), 16) / 255;
  const g = parseInt(cleanHex.substring(2, 4), 16) / 255;
  const b = parseInt(cleanHex.substring(4, 6), 16) / 255;

  const toLinear = (c: number) =>
    c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);

  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

/**
 * Calculates contrast ratio between two colors (1:1 to 21:1).
 * Formula: (L1 + 0.05) / (L2 + 0.05) where L1 is the lighter of the colors.
 */
export function getContrastRatio(hex1: string, hex2: string): number {
  const lum1 = getRelativeLuminance(hex1);
  const lum2 = getRelativeLuminance(hex2);

  const lighter = Math.max(lum1, lum2);
  const darker = Math.min(lum1, lum2);

  const ratio = (lighter + 0.05) / (darker + 0.05);
  return Number(ratio.toFixed(2));
}

export interface WcagComplianceResult {
  ratio: number;
  isNormalTextAA: boolean; // >= 4.5:1
  isLargeTextAA: boolean; // >= 3.0:1
  isNormalTextAAA: boolean; // >= 7.0:1
}

export function evaluateWcagContrast(foregroundHex: string, backgroundHex: string): WcagComplianceResult {
  const ratio = getContrastRatio(foregroundHex, backgroundHex);
  return {
    ratio,
    isNormalTextAA: ratio >= 4.5,
    isLargeTextAA: ratio >= 3.0,
    isNormalTextAAA: ratio >= 7.0,
  };
}

/**
 * Verified brand palette hex codes from docs/04_design_system.md
 */
export const BRAND_PALETTE = {
  obsidian: "#191714", // Background primary
  surface: "#24201C", // Card / modal surface
  warmIvory: "#E7DFD0", // Text primary
  naturalSand: "#C7B89C", // Text muted / secondary
  antiqueBrass: "#B18A58", // Accent / interactive
  ceylonTeak: "#68442E", // Brand tertiary
} as const;
