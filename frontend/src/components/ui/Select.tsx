import type React from "react";
import { forwardRef } from "react";
import { ChevronDown } from "lucide-react";

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  helperText?: string;
  error?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { label, helperText, error, children, className = "", id, ...props },
  ref
) {
  const selectId = id ?? (label ? `select-${label.toLowerCase().replace(/\s+/g, "-")}` : undefined);
  const hasError = Boolean(error);

  return (
    <div className="w-full space-y-1.5">
      {label ? (
        <label htmlFor={selectId} className="block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
          {label}
        </label>
      ) : null}
      <div className="relative">
        <select
          ref={ref}
          id={selectId}
          aria-invalid={hasError ? "true" : "false"}
          className={`w-full appearance-none rounded-lg border bg-surface px-3 py-2 pr-9 text-sm text-ink shadow-subtle transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus disabled:bg-surface-alt disabled:text-ink-muted disabled:cursor-not-allowed ${
            hasError
              ? "border-status-error-border focus-visible:border-status-error-dot"
              : "border-line-strong hover:border-accent/60 focus-visible:border-focus"
          } ${className}`}
          {...props}
        >
          {children}
        </select>
        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted">
          <ChevronDown className="h-4 w-4" aria-hidden="true" />
        </span>
      </div>
      {error ? (
        <p className="text-xs text-status-error-text font-medium">{error}</p>
      ) : helperText ? (
        <p className="text-xs text-ink-muted">{helperText}</p>
      ) : null}
    </div>
  );
});
