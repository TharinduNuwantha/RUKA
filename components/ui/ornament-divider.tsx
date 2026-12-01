import * as React from "react";
import { cn } from "@/lib/utils";

interface OrnamentDividerProps {
  className?: string;
  variant?: "moonstone" | "liyawel" | "hairline";
}

/**
 * Wordless Sri Lankan ornamental divider:
 * - "moonstone": Sandakada pahana concentric semicircle motif flanked by liyawel hairlines
 * - "liyawel": Kandyan scroll/vine flourish
 * - "hairline": Pure gold gradient hairline
 */
export function OrnamentDivider({
  className,
  variant = "moonstone",
}: OrnamentDividerProps) {
  if (variant === "hairline") {
    return <div aria-hidden="true" className={cn("gold-hairline w-full", className)} />;
  }

  return (
    <div
      aria-hidden="true"
      className={cn("flex items-center justify-center gap-4 w-full py-2", className)}
    >
      <div className="gold-hairline flex-1" />

      {variant === "moonstone" ? (
        <svg
          width="72"
          height="28"
          viewBox="0 0 72 28"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="shrink-0 text-[var(--gold)]"
        >
          <defs>
            <linearGradient id="ruka-moonstone-grad" x1="0" y1="0" x2="72" y2="28" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#A9772F" />
              <stop offset="50%" stopColor="#D4A24C" />
              <stop offset="100%" stopColor="#E9C77B" />
            </linearGradient>
          </defs>
          {/* Outer moonstone semicircle */}
          <path
            d="M12 24C12 10.7452 22.7452 0 36 0C49.2548 0 60 10.7452 60 24"
            stroke="url(#ruka-moonstone-grad)"
            strokeOpacity="0.65"
            strokeWidth="1.2"
          />
          {/* Middle lotus petal ring */}
          <path
            d="M20 24C20 15.1634 27.1634 8 36 8C44.8366 8 52 15.1634 52 24"
            stroke="url(#ruka-moonstone-grad)"
            strokeOpacity="0.85"
            strokeWidth="1.2"
          />
          {/* Inner sanctuary arch */}
          <path
            d="M28 24C28 19.5817 31.5817 16 36 16C40.4183 16 44 19.5817 44 24"
            stroke="url(#ruka-moonstone-grad)"
            strokeWidth="1.4"
          />
          {/* Liyawel side curls */}
          <path
            d="M2 24C6 24 8 20 12 20M70 24C66 24 64 20 60 20"
            stroke="url(#ruka-moonstone-grad)"
            strokeOpacity="0.6"
            strokeWidth="1"
            strokeLinecap="round"
          />
          <circle cx="36" cy="22" r="2" fill="url(#ruka-moonstone-grad)" />
        </svg>
      ) : (
        <svg
          width="64"
          height="20"
          viewBox="0 0 64 20"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="shrink-0"
        >
          <path
            d="M2 10C10 10 12 3 20 3C26 3 28 10 32 10C36 10 38 3 44 3C52 3 54 10 62 10"
            stroke="#D4A24C"
            strokeOpacity="0.8"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <path
            d="M16 14C20 14 23 17 32 17C41 17 44 14 48 14"
            stroke="#E9C77B"
            strokeOpacity="0.55"
            strokeWidth="1"
            strokeLinecap="round"
          />
          <circle cx="32" cy="10" r="2.2" fill="#D4A24C" />
        </svg>
      )}

      <div className="gold-hairline flex-1" />
    </div>
  );
}
