"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { prefersReducedMotion } from "@/lib/motion/preferences";

interface TiltCardProps extends React.HTMLAttributes<HTMLDivElement> {
  maxTiltDeg?: number;
  active?: boolean;
}

/**
 * 3D perspective tilt card with specular gold glare following the pointer.
 * Automatically disables tilt on touch devices and when prefers-reduced-motion is set.
 */
export function TiltCard({
  className,
  children,
  maxTiltDeg = 6,
  active = false,
  onMouseMove,
  onMouseLeave,
  ...props
}: TiltCardProps) {
  const [tilt, setTilt] = React.useState({ rx: 0, ry: 0, gx: 50, gy: 50, hovering: false });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    onMouseMove?.(e);
    if (prefersReducedMotion()) return;
    if (typeof window !== "undefined" && !window.matchMedia("(pointer: fine)").matches) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    const ry = (px - 0.5) * maxTiltDeg * 2;
    const rx = (0.5 - py) * maxTiltDeg * 2;

    setTilt({
      rx,
      ry,
      gx: px * 100,
      gy: py * 100,
      hovering: true,
    });
  };

  const handleMouseLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    onMouseLeave?.(e);
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, hovering: false });
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: tilt.hovering
          ? `perspective(900px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) translateY(-3px)`
          : "perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0px)",
      }}
      className={cn(
        "relative overflow-hidden rounded-lg glass-luxe transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform",
        active && "border-[var(--gold)] shadow-[0_0_32px_-8px_rgba(212,162,76,0.45)]",
        className
      )}
      {...props}
    >
      {/* Specular cursor-following glare */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: tilt.hovering ? 1 : 0,
          background: `radial-gradient(280px circle at ${tilt.gx}% ${tilt.gy}%, rgba(233, 199, 123, 0.14), transparent 70%)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}
