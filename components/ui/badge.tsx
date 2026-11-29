import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "success" | "warning" | "danger" | "outline";
}

export function Badge({ className, variant = "default", children, ...props }: BadgeProps) {
  const variantStyles = {
    default: "bg-[#2d2822] text-[var(--accent)] border border-[#443b31]",
    success: "bg-emerald-950/60 text-emerald-400 border border-emerald-800/60",
    warning: "bg-amber-950/60 text-amber-400 border border-amber-800/60",
    danger: "bg-rose-950/60 text-rose-400 border border-rose-800/60",
    outline: "border border-[var(--border)] text-[var(--text-muted)]",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-xs px-2.5 py-0.5 text-xs font-medium tracking-wide uppercase",
        variantStyles[variant],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
