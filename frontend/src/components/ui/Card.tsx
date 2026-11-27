import type React from "react";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
}

export function Card({ children, className = "", ...props }: CardProps) {
  return (
    <section
      className={`rounded-lg border border-line bg-surface p-5 shadow-card ${className}`}
      {...props}
    >
      {children}
    </section>
  );
}

export function CardHeader({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`mb-4 flex flex-col space-y-1.5 ${className}`}>{children}</div>;
}

export function CardTitle({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <h3 className={`text-base font-semibold leading-none tracking-tight text-ink ${className}`}>
      {children}
    </h3>
  );
}

export function CardDescription({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <p className={`text-xs text-ink-muted leading-relaxed ${className}`}>{children}</p>;
}

export function CardContent({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`space-y-4 ${className}`}>{children}</div>;
}

export function CardFooter({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`mt-4 pt-4 border-t border-line-subtle flex items-center justify-between ${className}`}>
      {children}
    </div>
  );
}

export function SectionHeader({
  step,
  title,
  children
}: {
  step?: number;
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-5 border-t border-line-subtle pt-4">
      <div className="flex items-baseline gap-3">
        {step !== undefined ? (
          <span className="font-mono text-xs font-medium tracking-wider text-accent">
            {step}
          </span>
        ) : null}
        <div className="min-w-0">
          <h2 className="text-lg font-semibold tracking-tight text-ink">{title}</h2>
          {children ? (
            <p className="mt-1 max-w-3xl text-sm leading-relaxed text-ink-secondary">{children}</p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
