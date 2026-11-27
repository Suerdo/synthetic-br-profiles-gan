import type React from "react";

export interface TabItem {
  id: string;
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
  badge?: string | number;
}

interface TabsProps {
  items: TabItem[];
  activeId: string;
  onChange: (id: string) => void;
  className?: string;
}

export function Tabs({ items, activeId, onChange, className = "" }: TabsProps) {
  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    let targetIndex = index;
    if (e.key === "ArrowRight") {
      targetIndex = (index + 1) % items.length;
    } else if (e.key === "ArrowLeft") {
      targetIndex = (index - 1 + items.length) % items.length;
    } else if (e.key === "Home") {
      targetIndex = 0;
    } else if (e.key === "End") {
      targetIndex = items.length - 1;
    } else {
      return;
    }
    e.preventDefault();
    onChange(items[targetIndex].id);
  };

  return (
    <div
      role="tablist"
      aria-orientation="horizontal"
      className={`inline-flex items-center gap-1 rounded-xl border border-line bg-canvas p-1 text-ink-secondary ${className}`}
    >
      {items.map((tab, idx) => {
        const isActive = tab.id === activeId;
        const Icon = tab.icon;
        return (
          <button
            key={tab.id}
            role="tab"
            type="button"
            aria-selected={isActive}
            tabIndex={isActive ? 0 : -1}
            onClick={() => onChange(tab.id)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              isActive
                ? "border border-line-strong bg-elevated text-ink shadow-subtle"
                : "border border-transparent text-ink-muted hover:text-ink hover:bg-surface"
            }`}
          >
            {Icon ? <Icon className="h-3.5 w-3.5" aria-hidden="true" /> : null}
            <span>{tab.label}</span>
            {tab.badge !== undefined ? (
              <span
                className={`ml-1 rounded-full px-1.5 py-0.5 text-[10px] font-mono ${
                  isActive ? "bg-canvas text-ice" : "bg-surface text-ink-muted"
                }`}
              >
                {tab.badge}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
