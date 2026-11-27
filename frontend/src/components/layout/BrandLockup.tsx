export function BrandMark({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="1"
        y="1"
        width="30"
        height="30"
        rx="7"
        className="fill-elevated stroke-line-strong"
        strokeWidth="1.5"
      />
      <path
        d="M10.5 21.5L21.5 10.5"
        className="stroke-accent"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <rect x="7" y="7" width="7" height="7" rx="1.75" className="fill-ink" />
      <rect x="18" y="18" width="7" height="7" rx="1.75" className="fill-ink" />
      <circle cx="21.5" cy="10.5" r="3.25" className="fill-accent" />
      <circle cx="10.5" cy="21.5" r="3.25" className="fill-accent" />
    </svg>
  );
}

export function BrandLockup({
  compact = false
}: {
  compact?: boolean;
  variant?: "dark" | "light";
}) {
  return (
    <div className="flex min-w-0 items-center gap-2.5" aria-label="Dados Sintéticos Brasileiros">
      <BrandMark className={compact ? "h-7 w-7 shrink-0" : "h-8 w-8 shrink-0"} />
      <span className="flex min-w-0 flex-wrap items-baseline gap-x-1.5 leading-tight">
        <span className="whitespace-nowrap text-sm font-semibold tracking-tight text-ink">
          Dados Sintéticos
        </span>
        <span className="whitespace-nowrap text-sm font-semibold tracking-tight text-ink">
          Brasileiros
        </span>
      </span>
    </div>
  );
}
