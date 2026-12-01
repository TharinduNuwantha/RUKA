import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "success" | "warning" | "danger" | "outline";
}

export function Badge({ className, variant = "default", children, ...props }: BadgeProps) {
  const variantStyles = {
    default: "bg-[rgba(212,162,76,0.14)] text-[var(--gold-soft)] border border-[rgba(212,162,76,0.35)]",
    success: "bg-[rgba(47,74,58,0.45)] text-[#8fd1a8] border border-[rgba(143,209,168,0.28)]",
    warning: "bg-[rgba(140,74,47,0.35)] text-[#f3b68f] border border-[rgba(224,159,62,0.35)]",
    danger: "bg-rose-950/60 text-rose-300 border border-rose-800/60",
    outline: "border border-[var(--border-strong)] text-[var(--sand)]",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-sm px-2.5 py-0.5 text-[11px] font-medium tracking-wide",
        variantStyles[variant],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
