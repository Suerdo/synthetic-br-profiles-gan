import type React from "react";
import { AlertCircle, AlertTriangle, CheckCircle2, Info } from "lucide-react";

export type CalloutTone = "info" | "warning" | "success" | "error";

interface CalloutProps {
  children: React.ReactNode;
  tone?: CalloutTone;
  title?: string;
  className?: string;
}

const calloutStyles: Record<
  CalloutTone,
  {
    container: string;
    titleColor: string;
    iconColor: string;
    Icon: React.ComponentType<{ className?: string }>;
  }
> = {
  info: {
    container: "border border-status-recommended-border border-l-[3px] border-l-status-recommended-dot bg-status-recommended-bg/75 text-ink",
    titleColor: "text-status-recommended-text",
    iconColor: "text-status-recommended-dot",
    Icon: Info
  },
  warning: {
    container: "border border-status-warning-border border-l-[3px] border-l-status-warning-dot bg-status-warning-bg/75 text-ink",
    titleColor: "text-status-warning-text",
    iconColor: "text-status-warning-dot",
    Icon: AlertTriangle
  },
  success: {
    container: "border border-status-approved-border border-l-[3px] border-l-status-approved-dot bg-status-approved-bg/75 text-ink",
    titleColor: "text-status-approved-text",
    iconColor: "text-status-approved-dot",
    Icon: CheckCircle2
  },
  error: {
    container: "border border-status-error-border border-l-[3px] border-l-status-error-dot bg-status-error-bg text-status-error-text",
    titleColor: "text-status-error-text",
    iconColor: "text-status-error-dot",
    Icon: AlertCircle
  }
};

export function Callout({ children, tone = "warning", title, className = "" }: CalloutProps) {
  const style = calloutStyles[tone] ?? calloutStyles.warning;
  const Icon = style.Icon;

  return (
    <div
      role="alert"
      className={`flex items-start gap-3 rounded-r-md px-4 py-3.5 text-sm leading-relaxed ${style.container} ${className}`}
    >
      <Icon className={`h-4 w-4 shrink-0 mt-1 ${style.iconColor}`} aria-hidden="true" />
      <div className="min-w-0 flex-1">
        {title ? <p className={`font-semibold mb-1 text-xs uppercase tracking-wider font-mono ${style.titleColor}`}>{title}</p> : null}
        <div className="text-sm leading-relaxed">{children}</div>
      </div>
    </div>
  );
}
