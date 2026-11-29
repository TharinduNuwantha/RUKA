import * as React from "react";
import { cn } from "@/lib/utils";

export interface PhoneInputProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "onChange"
> {
  value?: string;
  onChange?: (normalized: string) => void;
  error?: string;
  label?: string;
}

export const PhoneInput = React.forwardRef<HTMLInputElement, PhoneInputProps>(
  ({ className, value = "", onChange, error, label, id, ...props }, ref) => {
    const generatedId = React.useId();
    const inputId = id || generatedId;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      let raw = e.target.value.replace(/[^0-9]/g, "");
      // If user starts with 0 (e.g. 0771234567), strip the leading 0
      if (raw.startsWith("0")) {
        raw = raw.substring(1);
      }
      // If user inputs 94 at start, strip it so national number remains
      if (raw.startsWith("94")) {
        raw = raw.substring(2);
      }
      onChange?.(raw);
    };

    return (
      <div className="w-full text-left">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-xs font-medium uppercase tracking-wider text-[var(--text-muted)] mb-1.5"
          >
            {label}
          </label>
        )}
        <div className="relative flex rounded-sm border border-[var(--border)] bg-[var(--surface)] focus-within:border-[var(--accent)] focus-within:ring-1 focus-within:ring-[var(--accent)]">
          <span className="inline-flex items-center border-r border-[var(--border)] px-3 text-xs font-semibold text-[var(--text-muted)]">
            +94
          </span>
          <input
            id={inputId}
            type="tel"
            ref={ref}
            value={value}
            onChange={handleChange}
            placeholder="77 123 4567"
            className={cn(
              "flex h-10 w-full bg-transparent px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[#7d7568] focus:outline-none disabled:cursor-not-allowed disabled:opacity-50",
              className
            )}
            {...props}
          />
        </div>
        {error && <p className="mt-1 text-xs text-[var(--danger)]">{error}</p>}
      </div>
    );
  }
);
PhoneInput.displayName = "PhoneInput";
