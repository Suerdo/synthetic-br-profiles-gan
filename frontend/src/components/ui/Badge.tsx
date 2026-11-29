import type React from "react";

const tones: Record<string, string> = {
  approved: "border-status-approved-border bg-status-approved-bg text-status-approved-text",
  completed: "border-status-approved-border bg-status-approved-bg text-status-approved-text",
  recommended: "border-status-recommended-border bg-status-recommended-bg text-status-recommended-text",
  running: "border-status-recommended-border bg-status-recommended-bg text-status-recommended-text",
  candidate: "border-status-candidate-border bg-status-candidate-bg text-status-candidate-text",
  experimental: "border-status-warning-border bg-status-warning-bg text-status-warning-text",
  warning: "border-status-warning-border bg-status-warning-bg text-status-warning-text",
  quarantined: "border-status-error-border bg-status-error-bg text-status-error-text",
  quality_quarantined: "border-status-error-border bg-status-error-bg text-status-error-text",
  error: "border-status-error-border bg-status-error-bg text-status-error-text",
  legacy: "border-status-legacy-border bg-status-legacy-bg text-status-legacy-text",
  smoke: "border-status-neutral-border bg-status-neutral-bg text-status-neutral-text",
  neutral: "border-status-neutral-border bg-status-neutral-bg text-status-neutral-text"
};

const dotColors: Record<string, string> = {
  approved: "bg-status-approved-dot",
  completed: "bg-status-approved-dot",
  recommended: "bg-status-recommended-dot",
  running: "bg-status-recommended-dot animate-pulse",
  candidate: "bg-status-candidate-dot",
  experimental: "bg-status-warning-dot",
  warning: "bg-status-warning-dot",
  quarantined: "bg-status-error-dot",
  quality_quarantined: "bg-status-error-dot",
  error: "bg-status-error-dot",
  legacy: "bg-status-legacy-dot",
  smoke: "bg-status-neutral-dot",
  neutral: "bg-status-neutral-dot"
};

export interface BadgeProps {
  children: React.ReactNode;
  tone?: keyof typeof tones;
  title?: string;
  dot?: boolean;
  size?: "sm" | "md";
  className?: string;
}

export function Badge({
  children,
  tone = "neutral",
  title,
  dot = false,
  size = "md",
  className = ""
}: BadgeProps) {
  const sizeClasses = size === "sm" ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-0.5 text-xs";
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border font-sans font-semibold tracking-tight ${tones[tone] ?? tones.neutral} ${sizeClasses} ${className}`}
      title={title}
    >
      {dot ? (
        <span
          className={`h-1.5 w-1.5 rounded-full shrink-0 ${dotColors[tone] ?? dotColors.neutral}`}
          aria-hidden="true"
        />
      ) : null}
      <span>{children}</span>
    </span>
  );
}
