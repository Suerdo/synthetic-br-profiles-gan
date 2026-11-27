import { Moon, Sun } from "lucide-react";
import type { ThemeMode } from "../../hooks/useTheme";

interface ThemeToggleProps {
  theme: ThemeMode;
  onSelectTheme: (theme: ThemeMode) => void;
}

export function ThemeToggle({ theme, onSelectTheme }: ThemeToggleProps) {
  return (
    <div
      role="group"
      aria-label="Alternar tema"
      className="inline-flex items-center rounded-full border border-line bg-elevated p-0.5 shadow-subtle"
    >
      <button
        type="button"
        onClick={() => onSelectTheme("dark")}
        aria-label="Modo escuro"
        aria-pressed={theme === "dark"}
        title="Modo escuro"
        className={`inline-flex h-7 w-7 items-center justify-center rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus ${
          theme === "dark"
            ? "bg-surface text-accent-ink shadow-subtle ring-1 ring-line"
            : "text-ink-muted hover:text-ink"
        }`}
      >
        <Moon className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={() => onSelectTheme("light")}
        aria-label="Modo claro"
        aria-pressed={theme === "light"}
        title="Modo claro"
        className={`inline-flex h-7 w-7 items-center justify-center rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus ${
          theme === "light"
            ? "bg-surface text-accent-ink shadow-subtle ring-1 ring-line"
            : "text-ink-muted hover:text-ink"
        }`}
      >
        <Sun className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
