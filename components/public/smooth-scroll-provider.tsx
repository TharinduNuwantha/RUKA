"use client";

import * as React from "react";
import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { RUKA_MOTION } from "@/lib/theme";
import { useIsClient, useReducedMotion } from "@/lib/motion/preferences";

export function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isClient = useIsClient();
  const reduced = useReducedMotion();
  const [cursorPos, setCursorPos] = React.useState({ x: -100, y: -100, active: false, visible: false });

  const isFinePointer =
    isClient &&
    !reduced &&
    typeof window !== "undefined" &&
    window.matchMedia("(pointer: fine)").matches;

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  React.useEffect(() => {
    if (!isClient || reduced) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5,
    });

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, [isClient, reduced]);

  React.useEffect(() => {
    if (!isFinePointer) return;

    const handleMove = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const interactive = Boolean(
        target?.closest("a, button, [role='button'], input, select, textarea")
      );
      setCursorPos({
        x: e.clientX,
        y: e.clientY,
        active: interactive,
        visible: true,
      });
    };

    const handleLeave = () => {
      setCursorPos((prev) => ({ ...prev, visible: false }));
    };

    window.addEventListener("mousemove", handleMove, { passive: true });
    document.addEventListener("mouseleave", handleLeave);

    return () => {
      window.removeEventListener("mousemove", handleMove);
      document.removeEventListener("mouseleave", handleLeave);
    };
  }, [isFinePointer]);

  return (
    <>
      {/* Gold Scroll Progress Hairline */}
      {!reduced && (
        <motion.div
          aria-hidden="true"
          style={{ scaleX }}
          className="fixed top-0 left-0 right-0 z-50 h-[2px] origin-left gold-gradient-bg pointer-events-none"
        />
      )}

      {/* Desktop-Only Heritage Gold Ring Cursor */}
      {isFinePointer && cursorPos.visible && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed top-0 left-0 z-[60] -translate-x-1/2 -translate-y-1/2 rounded-full border transition-[width,height,border-color,background-color] duration-200 ease-out"
          style={{
            left: cursorPos.x,
            top: cursorPos.y,
            width: cursorPos.active ? 40 : 22,
            height: cursorPos.active ? 40 : 22,
            borderColor: cursorPos.active ? "rgba(233, 199, 123, 0.85)" : "rgba(212, 162, 76, 0.45)",
            backgroundColor: cursorPos.active ? "rgba(212, 162, 76, 0.08)" : "transparent",
          }}
        />
      )}

      {/* Page Transitions */}
      {reduced ? (
        children
      ) : (
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={pathname}
            initial={{ opacity: 0.92, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: RUKA_MOTION.ease }}
          >
            {children}
          </motion.div>
        </AnimatePresence>
      )}
    </>
  );
}
