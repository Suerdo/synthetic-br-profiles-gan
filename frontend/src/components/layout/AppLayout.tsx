import { Outlet, NavLink } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { useState, useEffect } from "react";
import { BrandLockup } from "./BrandLockup";
import { navItems, Sidebar } from "./Sidebar";
import { ThemeToggle } from "../ui/ThemeToggle";
import { useEphemeralSession } from "../../hooks/useEphemeralSession";
import { useTheme } from "../../hooks/useTheme";

export function AppLayout() {
  const [open, setOpen] = useState(false);
  const { theme, setTheme } = useTheme();
  // Sessão efêmera preservada internamente para isolamento da API
  useEphemeralSession();

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && open) {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:border focus:border-accent focus:bg-canvas focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-ink"
      >
        Pular para o conteúdo principal
      </a>

      {/* Navegação Superior Editorial Opaca e Nítida */}
      <header className="sticky top-0 z-30 border-b border-line bg-header shadow-nav">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
          <NavLink
            to="/"
            className="min-w-0 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
          >
            <BrandLockup compact />
          </NavLink>

          {/* Links editoriais no desktop */}
          <nav
            className="hidden lg:flex items-center gap-1.5"
            aria-label="Navegação principal"
          >
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) =>
                  `relative rounded-full px-4 py-1.5 text-[13px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus ${
                    isActive
                      ? "bg-accent-soft font-semibold text-accent-ink ring-1 ring-accent/35 shadow-subtle"
                      : "font-medium text-ink-secondary hover:bg-elevated hover:text-ink"
                  }`
                }
              >
                {({ isActive }) => (
                  <span className="inline-flex items-center gap-2">
                    {isActive ? (
                      <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
                    ) : null}
                    {item.label}
                  </span>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Controles à direita: Alternância de Tema + Menu Mobile */}
          <div className="flex items-center gap-2.5 shrink-0">
            <ThemeToggle theme={theme} onSelectTheme={setTheme} />

            <button
              type="button"
              className="inline-flex min-h-[36px] items-center gap-2 rounded-md border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-line-strong hover:bg-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus lg:hidden"
              onClick={() => setOpen(true)}
              aria-label="Abrir navegação"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
              Menu
            </button>
          </div>
        </div>
      </header>

      {/* Drawer Mobile Acessível */}
      {open ? (
        <div
          className="fixed inset-0 z-40 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navegação principal"
        >
          <div
            className="fixed inset-0 bg-canvas/80 backdrop-blur-sm"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
          <div className="relative h-full w-72 max-w-[85vw] overflow-y-auto overscroll-contain shadow-cardHover">
            <Sidebar onNavigate={() => setOpen(false)} />
            <button
              type="button"
              className="absolute right-3.5 top-4 inline-flex h-9 w-9 items-center justify-center rounded-md border border-line bg-surface text-ink-secondary transition-colors hover:border-line-strong hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
              onClick={() => setOpen(false)}
              aria-label="Fechar navegação"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : null}

      {/* Conteúdo Editorial Principal */}
      <main id="main-content" className="w-full min-w-0 flex-1">
        <div className="mx-auto w-full min-w-0 max-w-[1280px] px-5 py-9 sm:px-8 lg:px-12 lg:py-12">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
