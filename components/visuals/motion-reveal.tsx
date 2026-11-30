"use client";

import React, { useEffect, useState } from "react";
import { prefersReducedMotion } from "@/lib/motion/preferences";

interface MotionRevealProps {
  children: React.ReactNode;
  className?: string;
}

export function MotionReveal({ children, className = "" }: MotionRevealProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      setVisible(true);
    });
    return () => cancelAnimationFrame(id);
  }, []);

  const isReduced = typeof window !== "undefined" && prefersReducedMotion();
  if (isReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div
      className={`transition-all duration-500 ease-out ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"
      } ${className}`}
    >
      {children}
    </div>
  );
}
