/**
 * Pure performance-conscious motion & WebGL capability helpers for Task 25.
 */

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return true;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function isWebGLAvailable(): boolean {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return false;
  }
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl") || canvas.getContext("experimental-webgl"))
    );
  } catch {
    return false;
  }
}

export function getCappedPixelRatio(maxRatio = 1.5): number {
  if (typeof window === "undefined") return 1;
  return Math.min(window.devicePixelRatio || 1, maxRatio);
}

export function shouldEnable3DVisual(options: {
  reducedMotion: boolean;
  webglSupported: boolean;
  isVisible: boolean;
}): boolean {
  return !options.reducedMotion && options.webglSupported && options.isVisible;
}
