import * as React from "react";

/**
 * High-craft static fallback for the 3D Moonstone Hero:
 * Sandakada Pahana concentric carved rings + RUKA center monogram.
 */
export function BarberStaticEmblem() {
  return (
    <div
      aria-hidden="true"
      className="relative mx-auto flex h-64 w-64 sm:h-80 sm:w-80 items-center justify-center"
    >
      {/* Warm ambient glow */}
      <div className="absolute inset-4 rounded-full bg-[radial-gradient(circle,rgba(212,162,76,0.24)_0%,rgba(169,119,47,0.08)_45%,transparent_72%)] blur-xl" />

      <svg
        viewBox="0 0 320 320"
        className="relative z-10 h-full w-full drop-shadow-[0_0_24px_rgba(212,162,76,0.28)]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="static-gold-ring" x1="0" y1="0" x2="320" y2="320" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#A9772F" />
            <stop offset="50%" stopColor="#D4A24C" />
            <stop offset="100%" stopColor="#E9C77B" />
          </linearGradient>
        </defs>

        {/* Outer Moonstone Ring */}
        <circle cx="160" cy="160" r="142" stroke="url(#static-gold-ring)" strokeOpacity="0.4" strokeWidth="1.5" />
        <circle
          cx="160"
          cy="160"
          r="128"
          stroke="url(#static-gold-ring)"
          strokeOpacity="0.65"
          strokeWidth="1.25"
          strokeDasharray="6 6"
        />
        {/* Middle Lotus Ring */}
        <circle cx="160" cy="160" r="102" stroke="url(#static-gold-ring)" strokeOpacity="0.85" strokeWidth="2" />
        <circle
          cx="160"
          cy="160"
          r="84"
          stroke="url(#static-gold-ring)"
          strokeOpacity="0.5"
          strokeWidth="1"
          strokeDasharray="2 5"
        />
        {/* Inner Sanctuary */}
        <circle
          cx="160"
          cy="160"
          r="56"
          fill="#1A130E"
          fillOpacity="0.85"
          stroke="url(#static-gold-ring)"
          strokeWidth="2"
        />
        <text
          x="160"
          y="174"
          textAnchor="middle"
          fill="url(#static-gold-ring)"
          fontSize="44"
          fontFamily="Georgia, serif"
          fontWeight="700"
        >
          R
        </text>
      </svg>
    </div>
  );
}
