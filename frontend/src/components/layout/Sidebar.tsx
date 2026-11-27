import { NavLink } from "react-router-dom";
import { BrandLockup } from "./BrandLockup";

export const navItems = [
  { to: "/", label: "Gerar Dados" },
  { to: "/modelos", label: "Modelos" },
  { to: "/governanca", label: "Governança" }
];

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <aside
      className="flex h-full w-full flex-col border-r border-line bg-header text-ink select-none"
      aria-label="Navegação da plataforma"
    >
      <div className="border-b border-line px-6 py-5">
        <BrandLockup />
      </div>

      <nav className="flex-1 px-4 py-6 space-y-1" aria-label="Navegação principal">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === "/"}
            onClick={onNavigate}
            className={({ isActive }) =>
              `block rounded-md px-3 py-2.5 text-sm transition-colors ${
                isActive
                  ? "border-l-2 border-accent bg-accent-soft font-semibold text-accent-ink"
                  : "border-l-2 border-transparent font-medium text-ink-secondary hover:bg-elevated hover:text-ink"
              }`
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
