import React from "react";

export function BarberStaticEmblem() {
  return (
    <div
      className="relative mx-auto flex h-44 w-44 items-center justify-center rounded-full border border-amber-500/30 bg-gradient-to-br from-stone-900 via-stone-950 to-amber-950/30 shadow-lg"
      aria-hidden="true"
    >
      <div className="absolute inset-2 rounded-full border border-amber-500/15" />
      <svg
        viewBox="0 0 120 120"
        className="h-24 w-24 text-amber-400"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Minimalist Heritage Barber Shears */}
        <circle cx="38" cy="86" r="11" />
        <circle cx="82" cy="86" r="11" />
        <path d="M46 77 L78 24" />
        <path d="M74 77 L42 24" />
        <circle cx="60" cy="54" r="3" fill="currentColor" />
      </svg>
      <span className="sr-only">RUKA BARBER Heritage Crest</span>
    </div>
  );
}
