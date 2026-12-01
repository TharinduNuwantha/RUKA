"use client";

import * as React from "react";
import Image from "next/image";
import { buildCloudinaryBlurUrl, buildCloudinaryUrl, getBarberStandInImage } from "@/lib/cloudinary";
import { cn } from "@/lib/utils";

interface BarberPortraitFrameProps {
  fullName: string;
  nickname: string | null;
  avatarUrl: string | null;
  aspectClassName?: string;
  className?: string;
}

/**
 * Ornate Kandyan-arch portrait frame for barbers.
 * Uses DB `avatarUrl` (with Cloudinary g_face transform if hosted on Cloudinary).
 * If missing or broken, renders an ornamental gold liyawel monogram frame (never a generated face).
 */
export function BarberPortraitFrame({
  fullName,
  nickname,
  avatarUrl,
  aspectClassName = "aspect-[4/5]",
  className,
}: BarberPortraitFrameProps) {
  const [imgFailed, setImgFailed] = React.useState(false);
  const initial = (nickname?.[0] || fullName?.[0] || "R").toUpperCase();

  /* AI-generated stand-in portraits: replace with real staff photos when available */
  const standIn = getBarberStandInImage(fullName, nickname);
  const candidateUrl = (!imgFailed && avatarUrl) || standIn?.secureUrl || null;
  const hasPhoto = Boolean(candidateUrl);

  const resolvedUrl = candidateUrl
    ? candidateUrl.includes("res.cloudinary.com")
      ? buildCloudinaryUrl(candidateUrl, { width: 640, height: 800, crop: "fill", gravity: "face" })
      : candidateUrl
    : "";
  const blurUrl = candidateUrl?.includes("res.cloudinary.com")
    ? buildCloudinaryBlurUrl(candidateUrl)
    : undefined;

  return (
    <div
      className={cn(
        "relative w-full overflow-hidden rounded-t-[2rem] border-b border-[var(--border)] bg-gradient-to-b from-[#261B14] via-[#1A130E] to-[#0E0B09]",
        aspectClassName,
        className
      )}
    >
      {/* Kandyan Arch Inner Gold Frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-3 z-20 rounded-t-[1.5rem] rounded-b-md border border-[rgba(212,162,76,0.32)]"
      />

      {hasPhoto ? (
        <Image
          src={resolvedUrl}
          alt={fullName}
          fill
          sizes="(max-width: 768px) 100vw, 33vw"
          placeholder={blurUrl ? "blur" : "empty"}
          blurDataURL={blurUrl}
          onError={() => setImgFailed(true)}
          className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
        />
      ) : (
        <div className="relative flex h-full w-full items-center justify-center dumbara-pattern">
          {/* Warm amber rim glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(212,162,76,0.2),transparent_65%)]"
          />

          {/* Ornamental Gold Liyawel Ring + Monogram */}
          <div className="relative flex h-28 w-28 items-center justify-center">
            <svg
              aria-hidden="true"
              viewBox="0 0 120 120"
              className="absolute inset-0 h-full w-full"
              fill="none"
            >
              <circle cx="60" cy="60" r="54" stroke="#D4A24C" strokeOpacity="0.45" strokeWidth="1" />
              <circle
                cx="60"
                cy="60"
                r="45"
                stroke="#E9C77B"
                strokeOpacity="0.7"
                strokeWidth="1.2"
                strokeDasharray="4 4"
              />
              <circle cx="60" cy="60" r="36" stroke="#A9772F" strokeOpacity="0.6" strokeWidth="1" />
            </svg>
            <span className="font-heading text-4xl font-semibold gold-gradient-text">
              {initial}
            </span>
          </div>
        </div>
      )}

      {/* Subtle bottom vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#0E0B09] to-transparent z-10"
      />
    </div>
  );
}
