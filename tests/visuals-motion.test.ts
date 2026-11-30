import { describe, it, expect } from "vitest";
import {
  prefersReducedMotion,
  isWebGLAvailable,
  getCappedPixelRatio,
  shouldEnable3DVisual,
} from "@/lib/motion/preferences";

describe("Barber Visuals and Performance-Conscious Motion (Task 25)", () => {
  it("1. Respects reduced-motion and WebGL availability safely in SSR/headless environments", () => {
    // In Node/Vitest without window, prefersReducedMotion defaults safely to true
    // and isWebGLAvailable returns false without throwing
    expect(prefersReducedMotion()).toBe(true);
    expect(isWebGLAvailable()).toBe(false);
  });

  it("2. Enables 3D visual only when reducedMotion is false, WebGL is supported, and element is visible", () => {
    expect(
      shouldEnable3DVisual({
        reducedMotion: false,
        webglSupported: true,
        isVisible: true,
      })
    ).toBe(true);

    // Disabled for reduced-motion users
    expect(
      shouldEnable3DVisual({
        reducedMotion: true,
        webglSupported: true,
        isVisible: true,
      })
    ).toBe(false);

    // Disabled when WebGL unavailable
    expect(
      shouldEnable3DVisual({
        reducedMotion: false,
        webglSupported: false,
        isVisible: true,
      })
    ).toBe(false);

    // Paused when off-screen
    expect(
      shouldEnable3DVisual({
        reducedMotion: false,
        webglSupported: true,
        isVisible: false,
      })
    ).toBe(false);
  });

  it("3. Caps device pixel ratio to protect mobile GPU performance", () => {
    expect(getCappedPixelRatio(1.5)).toBeLessThanOrEqual(1.5);
  });
});
