"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useReducedMotion } from "@/lib/motion/preferences";

interface RukaLogoProps {
  variant?: "full" | "compact" | "monochrome";
  brandName?: string;
  locationLabel?: string;
  isSinhala?: boolean;
  size?: number;
  animateDraw?: boolean;
  className?: string;
}

/**
 * RUKA BARBER Geometric Monogram:
 * Bold "R" built from a straight-razor spine & comb-teeth negative space,
 * framed by a Kandyan lotus/arch crest.
 */
export function RukaLogo({
  variant = "full",
  brandName = "RUKA BARBER",
  locationLabel = "Colombo, Sri Lanka",
  isSinhala = false,
  size = 38,
  animateDraw = true,
  className,
}: RukaLogoProps) {
  const reduced = useReducedMotion();
  const shouldAnimate = animateDraw && !reduced;
  const uid = React.useId();
  const gradId = `ruka-gold-${uid}`;
  const isMono = variant === "monochrome";

  const parts = brandName.split(" ");
  const firstWord = parts[0] || brandName;
  const restWords = parts.slice(1).join(" ");

  return (
    <div className={cn("group inline-flex items-center gap-3 select-none", className)}>
      <div className="relative shrink-0 overflow-hidden rounded-lg" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="h-full w-full"
        >
          <defs>
            <linearGradient id={gradId} x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#A9772F" />
              <stop offset="50%" stopColor="#D4A24C" />
              <stop offset="100%" stopColor="#E9C77B" />
            </linearGradient>
          </defs>

          {/* Kandyan Lotus / Arch Crest */}
          <motion.path
            d="M32 4C22 10 12 18 12 32V52L32 60L52 52V32C52 18 42 10 32 4Z"
            stroke={isMono ? "currentColor" : `url(#${gradId})`}
            strokeWidth="1.8"
            strokeLinejoin="round"
            initial={shouldAnimate ? { pathLength: 0, opacity: 0.4 } : false}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
          />

          {/* Inner Arch Hairline */}
          <path
            d="M32 8.5C24 13.5 16 20 16 32V49L32 55.5L48 49V32C48 20 40 13.5 32 8.5Z"
            stroke={isMono ? "currentColor" : `url(#${gradId})`}
            strokeOpacity="0.4"
            strokeWidth="0.9"
          />

          {/* Geometric "R" Monogram (Razor Spine + Comb Teeth Negative Space) */}
          <path
            d="M23 18H35.5C40.5 18 44 21.2 44 26C44 29.8 41.6 32.6 37.8 33.6L44.5 46H38.5L32.4 34.4H28V46H23V18ZM28 22.5V30H35C37.6 30 39.2 28.4 39.2 26.2C39.2 24 37.6 22.5 35 22.5H28Z"
            fill={isMono ? "currentColor" : `url(#${gradId})`}
          />

          {/* Comb-teeth negative-space notches along left razor spine */}
          <rect x="23" y="24" width="2.4" height="1.6" fill={isMono ? "transparent" : "#0E0B09"} />
          <rect x="23" y="28" width="2.4" height="1.6" fill={isMono ? "transparent" : "#0E0B09"} />
          <rect x="23" y="32" width="2.4" height="1.6" fill={isMono ? "transparent" : "#0E0B09"} />
        </svg>

        {/* Gold shine sweep on hover */}
        {!isMono && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 group-hover:translate-x-full"
          />
        )}
      </div>

      {variant === "full" && (
        <div className="flex flex-col justify-center leading-none">
          <div className="flex items-center gap-1.5 font-heading text-sm sm:text-base font-semibold tracking-wider">
            <span className="text-[var(--ivory)]">{firstWord}</span>
            {restWords && (
              <>
                <span aria-hidden="true" className="h-3 w-[1px] bg-[var(--gold)]/60" />
                <span className="gold-gradient-text">{restWords}</span>
              </>
            )}
          </div>
          <span
            className={cn(
              "text-[10px] text-[var(--sand)] mt-1",
              !isSinhala && "uppercase tracking-[0.2em]"
            )}
          >
            {locationLabel}
          </span>
        </div>
      )}
    </div>
  );
}
