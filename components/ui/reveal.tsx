"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { RUKA_MOTION } from "@/lib/theme";
import { useReducedMotion } from "@/lib/motion/preferences";

interface RevealProps {
  children: React.ReactNode;
  delay?: number;
  duration?: number;
  y?: number;
  className?: string;
}

/**
 * Scroll-triggered reveal using Ceylon Heritage Luxe easing.
 */
export function Reveal({
  children,
  delay = 0,
  duration = RUKA_MOTION.durations.medium,
  y = 22,
  className,
}: RevealProps) {
  const reduced = useReducedMotion();

  if (reduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration,
        delay,
        ease: RUKA_MOTION.ease,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
