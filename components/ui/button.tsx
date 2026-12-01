import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  isLoading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      isLoading = false,
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    const baseStyles =
      "inline-flex items-center justify-center font-medium transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gold)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--ebony)] disabled:pointer-events-none disabled:opacity-50 cursor-pointer rounded-sm tracking-wide";

    const variantStyles = {
      primary:
        "gold-gradient-bg text-[#120D09] hover:brightness-110 font-semibold shadow-[0_8px_24px_-8px_rgba(212,162,76,0.45)]",
      secondary:
        "bg-[var(--walnut)] text-[var(--ivory)] hover:bg-[#33241b] border border-[var(--border)]",
      outline:
        "border border-[var(--border-strong)] text-[var(--ivory)] hover:border-[var(--gold)] hover:text-[var(--gold-soft)] bg-[rgba(26,19,14,0.45)]",
      ghost:
        "text-[var(--sand)] hover:text-[var(--ivory)] hover:bg-[rgba(212,162,76,0.08)]",
      danger: "bg-[var(--danger)] text-white hover:bg-red-600 font-semibold",
    };

    const sizeStyles = {
      sm: "min-h-[36px] px-3.5 text-xs",
      md: "min-h-[44px] px-5 text-sm",
      lg: "min-h-[50px] px-7 text-base",
    };

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={cn(baseStyles, variantStyles[variant], sizeStyles[size], className)}
        {...props}
      >
        {isLoading && (
          <svg
            className="mr-2 h-4 w-4 animate-spin text-current"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        )}
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";
