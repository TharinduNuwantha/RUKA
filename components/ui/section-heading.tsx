import * as React from "react";
import { cn } from "@/lib/utils";
import type { SupportedLocale } from "@/lib/constants";
import { OrnamentDivider } from "./ornament-divider";

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  locale?: SupportedLocale;
  align?: "left" | "center";
  withDivider?: boolean;
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  locale = "en",
  align = "center",
  withDivider = false,
  className,
}: SectionHeadingProps) {
  const isSi = locale === "si";

  return (
    <div
      className={cn(
        "space-y-3",
        align === "center" ? "text-center mx-auto max-w-2xl" : "text-left",
        className
      )}
    >
      {eyebrow && (
        <p
          className={cn(
            "text-[11px] font-semibold text-[var(--gold)]",
            !isSi && "uppercase tracking-[0.28em]"
          )}
        >
          {eyebrow}
        </p>
      )}

      <h2 className="font-heading text-[clamp(1.75rem,3.6vw,2.85rem)] font-semibold tracking-tight text-[var(--ivory)] leading-[1.15]">
        {title}
      </h2>

      {description && (
        <p
          className={cn(
            "text-sm sm:text-[15px] text-[var(--sand)] leading-relaxed",
            align === "center" && "mx-auto max-w-xl"
          )}
        >
          {description}
        </p>
      )}

      {withDivider && (
        <div className={cn("pt-2", align === "center" ? "max-w-xs mx-auto" : "max-w-[200px]")}>
          <OrnamentDivider variant="liyawel" />
        </div>
      )}
    </div>
  );
}
