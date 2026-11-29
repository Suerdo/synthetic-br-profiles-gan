import type React from "react";
import { Outlet, NavLink } from "react-router-dom";
import { GenerateNavIcon, GovernanceNavIcon, ModelsNavIcon } from "./NavIcons";
import { navItems } from "./Sidebar";
import { ThemeToggle } from "../ui/ThemeToggle";
import { useEphemeralSession } from "../../hooks/useEphemeralSession";
import { useTheme } from "../../hooks/useTheme";

const navIconByRoute: Record<string, React.ComponentType<{ className?: string }>> = {
  "/": GenerateNavIcon,
  "/modelos": ModelsNavIcon,
  "/governanca": GovernanceNavIcon
};

export function AppLayout() {
  const { theme, setTheme } = useTheme();
  // Sessão efêmera preservada internamente para isolamento da API
  useEphemeralSession();

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:border focus:border-accent focus:bg-canvas focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-ink"
      >
        Pular para o conteúdo principal
      </a>

      {/* Navegação Superior Opaca, Centralizada no Desktop e Direta no Mobile */}
      <header className="sticky top-0 z-30 border-b border-line-subtle bg-header shadow-nav">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-x-2 gap-y-2 px-3 py-2.5 sm:grid sm:h-16 sm:grid-cols-[1fr_auto_1fr] sm:items-center sm:gap-4 sm:px-8 sm:py-0 lg:px-12">
          <div className="hidden sm:block" aria-hidden="true" />

          <nav
            className="flex flex-wrap items-center justify-center gap-1 sm:gap-1.5"
            aria-label="Navegação principal"
          >
            {navItems.map((item) => {
              const Icon = navIconByRoute[item.to];
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === "/"}
                  className={({ isActive }) =>
                    `group inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[11px] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus sm:gap-2 sm:px-4 sm:py-1.5 sm:text-[13px] ${
                      isActive
                        ? "bg-accent-soft font-semibold text-accent-ink ring-1 ring-accent/25"
                        : "font-medium text-ink-secondary hover:bg-elevated hover:text-ink"
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {Icon ? (
                        <Icon
                          className={`h-4 w-4 shrink-0 transition-colors sm:h-[18px] sm:w-[18px] ${
                            isActive
                              ? "text-accent"
                              : "text-ink-muted group-hover:text-ink"
                          }`}
                        />
                      ) : null}
                      <span className="whitespace-nowrap">{item.label}</span>
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>

          {/* Controle de Tema alinhado à direita */}
          <div className="flex items-center justify-end shrink-0">
            <ThemeToggle theme={theme} onSelectTheme={setTheme} />
          </div>
        </div>
      </header>

      {/* Conteúdo Editorial Principal */}
      <main id="main-content" className="w-full min-w-0 flex-1">
        <div className="mx-auto w-full min-w-0 max-w-[1280px] px-5 py-9 sm:px-8 lg:px-12 lg:py-12">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
