import type React from "react";
import { Loader2 } from "lucide-react";

export type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "destructive";
export type ButtonSize = "sm" | "md" | "lg";

const variants: Record<ButtonVariant, string> = {
  primary:
    "border-accent bg-accent text-ink-inverse font-semibold shadow-cta hover:bg-accent-hover hover:border-accent-hover active:bg-accent-active focus-visible:ring-2 focus-visible:ring-focus",
  secondary:
    "border-line-strong bg-surface text-ink shadow-subtle hover:bg-elevated hover:border-accent/55 active:bg-surface-active focus-visible:ring-2 focus-visible:ring-focus",
  outline:
    "border-line-strong bg-surface/65 text-ink-secondary hover:bg-elevated hover:text-ink hover:border-line-strong active:bg-surface-active focus-visible:ring-2 focus-visible:ring-focus",
  ghost:
    "border-transparent bg-transparent text-ink-secondary hover:bg-elevated hover:text-ink active:bg-surface-active focus-visible:ring-2 focus-visible:ring-focus",
  destructive:
    "border-status-error-border bg-status-error-bg text-status-error-text hover:bg-status-error-border/35 focus-visible:ring-2 focus-visible:ring-focus"
};

const sizes: Record<ButtonSize, string> = {
  sm: "px-3 py-1.5 text-xs rounded-md gap-1.5",
  md: "px-4 py-2 text-sm rounded-md gap-2",
  lg: "px-5 py-2.5 text-sm rounded-md gap-2.5"
};

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
}

export function Button({
  children,
  className = "",
  variant = "primary",
  size = "md",
  loading = false,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      className={`inline-flex items-center justify-center font-medium transition-colors select-none disabled:cursor-not-allowed disabled:opacity-45 border ${variants[variant]} ${sizes[size]} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" /> : null}
      {children}
    </button>
  );
}
