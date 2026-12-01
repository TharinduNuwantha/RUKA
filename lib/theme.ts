/**
 * RUKA BARBER — "Ceylon Heritage Luxe" Design Tokens & Motion Constants
 * Single source of truth for palette, elevation, timing, and responsive breakpoints.
 */

export const RUKA_COLORS = {
  ebony: "#0E0B09",
  teak: "#1A130E",
  walnut: "#261B14",
  gold: "#D4A24C",
  goldSoft: "#E9C77B",
  brass: "#A9772F",
  cinnamon: "#8C4A2F",
  tea: "#2F4A3A",
  sapphire: "#1F3A5F",
  ivory: "#F4EBDD",
  sand: "#BFAE96",
} as const;

export const RUKA_MOTION = {
  ease: [0.22, 1, 0.36, 1] as const,
  easeCss: "cubic-bezier(0.22, 1, 0.36, 1)",
  durations: {
    fast: 0.4,
    medium: 0.65,
    slow: 0.9,
  },
  staggerMs: 80,
  staggerSec: 0.08,
  maxDpr: 1.5,
  mobileMaxParticles: 240,
  desktopMaxParticles: 420,
} as const;

export const RUKA_LAYOUT = {
  maxWidth: "1280px",
  navbarHeightPx: 76,
  navbarCondensedHeightPx: 62,
  minTouchTargetPx: 44,
} as const;
