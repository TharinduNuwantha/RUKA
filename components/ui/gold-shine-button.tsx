"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { prefersReducedMotion } from "@/lib/motion/preferences";

export interface GoldShineButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  size?: "sm" | "md" | "lg";
  variant?: "gold" | "outline";
  magnetic?: boolean;
}

/**
 * Luxury CTA button with subtle magnetic hover pull and diagonal gold shine sweep.
 */
export const GoldShineButton = React.forwardRef<HTMLButtonElement, GoldShineButtonProps>(
  (
    {
      className,
      size = "md",
      variant = "gold",
      magnetic = true,
      children,
      disabled,
      onMouseMove,
      onMouseLeave,
      ...props
    },
    ref
  ) => {
    const [offset, setOffset] = React.useState({ x: 0, y: 0 });

    const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
      onMouseMove?.(e);
      if (!magnetic || disabled || prefersReducedMotion()) return;
      if (typeof window !== "undefined" && !window.matchMedia("(pointer: fine)").matches) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.14;
      const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.18;
      setOffset({ x: Math.max(-6, Math.min(6, dx)), y: Math.max(-5, Math.min(5, dy)) });
    };

    const handleMouseLeave = (e: React.MouseEvent<HTMLButtonElement>) => {
      onMouseLeave?.(e);
      if (offset.x !== 0 || offset.y !== 0) {
        setOffset({ x: 0, y: 0 });
      }
    };

    const sizeStyles = {
      sm: "min-h-[40px] px-4 text-xs",
      md: "min-h-[44px] px-6 text-sm",
      lg: "min-h-[50px] px-8 text-sm sm:text-base",
    };

    return (
      <button
        ref={ref}
        disabled={disabled}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
        }}
        className={cn(
          "group relative inline-flex items-center justify-center overflow-hidden rounded-sm font-semibold tracking-wide transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gold)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--ebony)]",
          variant === "gold"
            ? "gold-gradient-bg text-[#120D09] shadow-[0_10px_28px_-8px_rgba(212,162,76,0.5)] hover:shadow-[0_14px_36px_-6px_rgba(233,199,123,0.65)]"
            : "border border-[var(--border-strong)] bg-[rgba(26,19,14,0.6)] text-[var(--ivory)] backdrop-blur-md hover:border-[var(--gold)] hover:text-[var(--gold-soft)]",
          sizeStyles[size],
          className
        )}
        {...props}
      >
        {/* Diagonal shine sweep */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/35 to-transparent transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-full"
        />
        <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
      </button>
    );
  }
);
GoldShineButton.displayName = "GoldShineButton";
