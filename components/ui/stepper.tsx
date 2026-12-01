"use client";

import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface StepItem {
  id: string;
  label: string;
  clickable?: boolean;
}

interface StepperProps {
  steps: StepItem[];
  currentIndex: number;
  onStepClick?: (index: number) => void;
  className?: string;
}

/**
 * Heritage gold progress stepper with animated connecting line and checkmarks for completed steps.
 */
export function Stepper({ steps, currentIndex, onStepClick, className }: StepperProps) {
  const progressPercent =
    steps.length > 1 ? Math.min(100, Math.max(0, (currentIndex / (steps.length - 1)) * 100)) : 0;

  return (
    <div className={cn("relative w-full py-2", className)} role="navigation" aria-label="Progress">
      {/* Track & Animated Gold Line */}
      <div className="relative flex items-center justify-between">
        <div
          aria-hidden="true"
          className="absolute left-4 right-4 top-4 h-[2px] bg-[rgba(212,162,76,0.16)]"
        />
        <div
          aria-hidden="true"
          className="absolute left-4 top-4 h-[2px] gold-gradient-bg transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            width: `calc((100% - 2rem) * ${progressPercent / 100})`,
          }}
        />

        {steps.map((step, index) => {
          const isCompleted = index < currentIndex;
          const isCurrent = index === currentIndex;
          const canClick = Boolean(step.clickable && index < currentIndex && onStepClick);

          return (
            <button
              key={step.id}
              type="button"
              disabled={!canClick && !isCurrent}
              onClick={() => canClick && onStepClick?.(index)}
              aria-current={isCurrent ? "step" : undefined}
              className={cn(
                "relative z-10 flex flex-col items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gold)] rounded-md px-1 py-0.5",
                canClick ? "cursor-pointer" : "cursor-default"
              )}
            >
              <span
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-full border text-xs font-semibold transition-all duration-300",
                  isCompleted &&
                    "gold-gradient-bg border-[var(--gold-soft)] text-[#120D09] shadow-[0_0_16px_rgba(212,162,76,0.4)]",
                  isCurrent &&
                    "border-[var(--gold)] bg-[var(--teak)] text-[var(--gold-soft)] shadow-[0_0_20px_rgba(212,162,76,0.35)] ring-4 ring-[rgba(212,162,76,0.12)]",
                  !isCompleted &&
                    !isCurrent &&
                    "border-[var(--border)] bg-[var(--ebony)] text-[var(--sand)]/60"
                )}
              >
                {isCompleted ? <Check className="h-4 w-4 stroke-[2.5]" /> : index + 1}
              </span>
              <span
                className={cn(
                  "text-[11px] font-medium whitespace-nowrap transition-colors",
                  isCurrent
                    ? "text-[var(--gold-soft)]"
                    : isCompleted
                      ? "text-[var(--ivory)]"
                      : "text-[var(--sand)]/60"
                )}
              >
                {step.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
