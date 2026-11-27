import type React from "react";
import { forwardRef } from "react";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  error?: string;
  prefixElement?: React.ReactNode;
  suffixElement?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, helperText, error, prefixElement, suffixElement, className = "", id, ...props },
  ref
) {
  const inputId = id ?? (label ? `input-${label.toLowerCase().replace(/\s+/g, "-")}` : undefined);
  const hasError = Boolean(error);

  return (
    <div className="w-full space-y-1.5">
      {label ? (
        <label htmlFor={inputId} className="block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
          {label}
        </label>
      ) : null}
      <div className="relative flex items-center">
        {prefixElement ? (
          <span className="absolute left-3 text-ink-muted pointer-events-none flex items-center">
            {prefixElement}
          </span>
        ) : null}
        <input
          ref={ref}
          id={inputId}
          aria-invalid={hasError ? "true" : "false"}
          className={`w-full rounded-lg border bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-muted shadow-subtle transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus disabled:bg-surface-alt disabled:text-ink-muted disabled:cursor-not-allowed ${
            hasError
              ? "border-status-error-border focus-visible:border-status-error-dot"
              : "border-line-strong hover:border-accent/60 focus-visible:border-focus"
          } ${prefixElement ? "pl-9" : ""} ${suffixElement ? "pr-9" : ""} ${className}`}
          {...props}
        />
        {suffixElement ? (
          <span className="absolute right-3 text-ink-muted pointer-events-none flex items-center">
            {suffixElement}
          </span>
        ) : null}
      </div>
      {error ? (
        <p className="text-xs text-status-error-text font-medium">{error}</p>
      ) : helperText ? (
        <p className="text-xs text-ink-muted">{helperText}</p>
      ) : null}
    </div>
  );
});
