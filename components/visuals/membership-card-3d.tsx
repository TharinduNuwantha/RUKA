"use client";

import * as React from "react";
import { prefersReducedMotion } from "@/lib/motion/preferences";

interface MembershipCard3DProps {
  brandLabel: string;
  subtitleLabel: string;
}

/**
 * Interactive 3D-tilting gold-embossed membership teaser card with Sandakada Pahana emblem.
 */
export function MembershipCard3D({ brandLabel, subtitleLabel }: MembershipCard3DProps) {
  const [tilt, setTilt] = React.useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion()) return;
    if (typeof window !== "undefined" && !window.matchMedia("(pointer: fine)").matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 16,
      ry: (px - 0.5) * 18,
      gx: px * 100,
      gy: py * 100,
      active: true,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  };

  return (
    <div className="py-4 flex justify-center">
      <div
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          transform: tilt.active
            ? `perspective(1100px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) scale(1.02)`
            : "perspective(1100px) rotateX(4deg) rotateY(-6deg)",
        }}
        className="relative w-full max-w-[400px] aspect-[1.586/1] rounded-2xl border border-[rgba(233,199,123,0.45)] bg-gradient-to-br from-[#2A1D14] via-[#17110C] to-[#0E0B09] p-6 sm:p-7 shadow-[0_28px_60px_-18px_rgba(0,0,0,0.9),0_0_40px_-12px_rgba(212,162,76,0.3)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] overflow-hidden select-none"
      >
        {/* Subtle Dumbara weave texture */}
        <div aria-hidden="true" className="absolute inset-0 dumbara-pattern opacity-70" />

        {/* Dynamic gold specular sheen */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: tilt.active ? 1 : 0.45,
            background: `radial-gradient(320px circle at ${tilt.gx}% ${tilt.gy}%, rgba(233,199,123,0.22), transparent 68%)`,
          }}
        />

        {/* Card Content */}
        <div className="relative z-10 flex h-full flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <p className="font-heading text-lg sm:text-xl font-semibold tracking-wider gold-gradient-text">
                {brandLabel}
              </p>
              <p className="text-[11px] text-[var(--sand)] mt-0.5">{subtitleLabel}</p>
            </div>

            {/* Wordless Moonstone Emblem */}
            <svg
              aria-hidden="true"
              width="44"
              height="44"
              viewBox="0 0 44 44"
              fill="none"
              className="shrink-0"
            >
              <circle cx="22" cy="22" r="19" stroke="#D4A24C" strokeOpacity="0.65" strokeWidth="1.2" />
              <circle cx="22" cy="22" r="13" stroke="#E9C77B" strokeOpacity="0.8" strokeWidth="1" strokeDasharray="3 3" />
              <circle cx="22" cy="22" r="6" fill="#D4A24C" fillOpacity="0.85" />
            </svg>
          </div>

          {/* Decorative Gold Chip & Liyawel Line */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="h-7 w-10 rounded-md border border-[rgba(233,199,123,0.5)] bg-gradient-to-br from-[#D4A24C]/40 to-[#A9772F]/20" />
              <div className="gold-hairline flex-1 opacity-60" />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex gap-1.5" aria-hidden="true">
                <span className="h-1.5 w-8 rounded-full bg-[var(--gold)]/60" />
                <span className="h-1.5 w-4 rounded-full bg-[var(--gold)]/35" />
                <span className="h-1.5 w-4 rounded-full bg-[var(--gold)]/20" />
              </div>
              <span className="h-2.5 w-2.5 rounded-full gold-gradient-bg" aria-hidden="true" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
