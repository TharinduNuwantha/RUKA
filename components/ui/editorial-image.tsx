"use client";

import * as React from "react";
import Image from "next/image";
import {
  buildCloudinaryBlurUrl,
  buildCloudinaryUrl,
  getManifestImage,
} from "@/lib/cloudinary";
import { cn } from "@/lib/utils";

interface EditorialImageProps {
  manifestId?: string;
  src?: string | null;
  alt: string;
  width?: number;
  height?: number;
  fill?: boolean;
  portrait?: boolean;
  priority?: boolean;
  sizes?: string;
  className?: string;
  fallbackVariant?: "teak" | "moonstone" | "brass";
}

/**
 * Renders Cloudinary-hosted imagery with f_auto, q_auto, blur-up placeholder,
 * and g_face art-directed crops for portraits. Falls back gracefully to a
 * Ceylon Heritage Luxe visual frame if no image URL is populated yet.
 */
export function EditorialImage({
  manifestId,
  src,
  alt,
  width = 800,
  height = 600,
  fill = false,
  portrait = false,
  priority = false,
  sizes = "(max-width: 768px) 100vw, 50vw",
  className,
  fallbackVariant = "teak",
}: EditorialImageProps) {
  const manifestEntry = manifestId ? getManifestImage(manifestId) : null;
  const rawUrl = src || manifestEntry?.secureUrl || null;
  const [errored, setErrored] = React.useState(false);

  if (!rawUrl || errored) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={cn(
          "relative overflow-hidden dumbara-pattern",
          fallbackVariant === "moonstone"
            ? "bg-gradient-to-br from-[#261B14] via-[#1A130E] to-[#0E0B09]"
            : fallbackVariant === "brass"
              ? "bg-gradient-to-br from-[#342316] via-[#1A130E] to-[#0E0B09]"
              : "bg-gradient-to-b from-[#1A130E] via-[#140F0B] to-[#0E0B09]",
          fill ? "h-full w-full" : "w-full h-full",
          className
        )}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(212,162,76,0.18),transparent_68%)]"
        />
        <svg
          aria-hidden="true"
          viewBox="0 0 120 120"
          className="pointer-events-none absolute inset-0 m-auto h-20 w-20 opacity-25"
          fill="none"
        >
          <circle cx="60" cy="60" r="48" stroke="#D4A24C" strokeWidth="1" />
          <circle cx="60" cy="60" r="34" stroke="#E9C77B" strokeWidth="0.75" strokeDasharray="3 4" />
          <circle cx="60" cy="60" r="18" stroke="#D4A24C" strokeWidth="1" />
        </svg>
      </div>
    );
  }

  const transformedSrc = buildCloudinaryUrl(rawUrl, {
    width,
    height: fill ? undefined : height,
    crop: "fill",
    gravity: portrait ? "face" : "auto",
  });

  const blurUrl = buildCloudinaryBlurUrl(rawUrl);

  if (fill) {
    return (
      <Image
        src={transformedSrc}
        alt={alt}
        fill
        priority={priority}
        sizes={sizes}
        placeholder={blurUrl.includes("res.cloudinary.com") ? "blur" : "empty"}
        blurDataURL={blurUrl.includes("res.cloudinary.com") ? blurUrl : undefined}
        onError={() => setErrored(true)}
        className={cn("object-cover", className)}
      />
    );
  }

  return (
    <Image
      src={transformedSrc}
      alt={alt}
      width={width}
      height={height}
      priority={priority}
      sizes={sizes}
      placeholder={blurUrl.includes("res.cloudinary.com") ? "blur" : "empty"}
      blurDataURL={blurUrl.includes("res.cloudinary.com") ? blurUrl : undefined}
      onError={() => setErrored(true)}
      className={cn("object-cover", className)}
    />
  );
}
