import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { Sidebar } from "../layout/Sidebar";
import { BrandLockup } from "../layout/BrandLockup";
import { ThemeToggle } from "./ThemeToggle";
import { useTheme } from "../../hooks/useTheme";
import { Button } from "./Button";
import { Card, SectionHeader } from "./Card";
import { Badge } from "./Badge";
import { Callout } from "./Callout";
import { Input } from "./Input";
import { Select } from "./Select";
import { Tabs } from "./Tabs";

describe("Base UI Design System Components", () => {
  describe("Button", () => {
    it("renderiza variantes e responde a cliques", async () => {
      const handleClick = vi.fn();
      render(
        <Button variant="primary" onClick={handleClick}>
          Executar
        </Button>
      );
      const button = screen.getByRole("button", { name: "Executar" });
      expect(button).toBeInTheDocument();
      await userEvent.click(button);
      expect(handleClick).toHaveBeenCalledTimes(1);
    });

    it("desabilita botão quando loading=true", () => {
      render(
        <Button loading variant="primary">
          Gerando
        </Button>
      );
      const button = screen.getByRole("button", { name: /gerando/i });
      expect(button).toBeDisabled();
    });
  });

  describe("Card e SectionHeader", () => {
    it("renderiza Card e SectionHeader com numeração e título", () => {
      render(
        <Card>
          <SectionHeader step={1} title="Etapa de Amostragem">
            Descrição explicativa.
          </SectionHeader>
          <p>Conteúdo do Card</p>
        </Card>
      );
      expect(screen.getByText("Etapa de Amostragem")).toBeInTheDocument();
      expect(screen.getByText("1")).toBeInTheDocument();
      expect(screen.getByText("Conteúdo do Card")).toBeInTheDocument();
    });
  });

  describe("Badge", () => {
    it("renderiza com diferentes tons e indicador dot", () => {
      render(
        <div>
          <Badge tone="approved" dot>
            Aprovado
          </Badge>
          <Badge tone="experimental">Experimental</Badge>
        </div>
      );
      expect(screen.getByText("Aprovado")).toBeInTheDocument();
      expect(screen.getByText("Experimental")).toBeInTheDocument();
    });
  });

  describe("Callout", () => {
    it("renderiza alertas com papéis de acessibilidade e ícones adequados", () => {
      render(
        <Callout tone="warning" title="Atenção">
          Limite de linhas atingido.
        </Callout>
      );
      const alert = screen.getByRole("alert");
      expect(alert).toHaveTextContent("Atenção");
      expect(alert).toHaveTextContent("Limite de linhas atingido.");
    });
  });

  describe("Input e Select", () => {
    it("associa label e id corretamente e exibe mensagens de erro", () => {
      render(
        <Input
          label="Número de Linhas"
          id="num-rows-input"
          error="Valor inválido"
          defaultValue={100}
        />
      );
      const input = screen.getByLabelText("Número de Linhas");
      expect(input).toHaveAttribute("id", "num-rows-input");
      expect(input).toHaveAttribute("aria-invalid", "true");
      expect(screen.getByText("Valor inválido")).toBeInTheDocument();
    });

    it("renderiza select acessível", () => {
      render(
        <Select label="Modelo" id="model-select" defaultValue="ctgan">
          <option value="ctgan">CTGAN</option>
          <option value="programmatic">Programático</option>
        </Select>
      );
      const select = screen.getByLabelText("Modelo");
      expect(select).toHaveValue("ctgan");
    });
  });

  describe("Tabs", () => {
    it("suporta seleção e navegação por teclado", async () => {
      const handleChange = vi.fn();
      render(
        <Tabs
          items={[
            { id: "tab-1", label: "Visão Geral" },
            { id: "tab-2", label: "Métricas" }
          ]}
          activeId="tab-1"
          onChange={handleChange}
        />
      );

      const tab1 = screen.getByRole("tab", { name: "Visão Geral" });
      const tab2 = screen.getByRole("tab", { name: "Métricas" });
      expect(tab1).toHaveAttribute("aria-selected", "true");
      expect(tab2).toHaveAttribute("aria-selected", "false");

      await userEvent.click(tab2);
      expect(handleChange).toHaveBeenCalledWith("tab-2");

      tab1.focus();
      await userEvent.keyboard("{ArrowRight}");
      expect(handleChange).toHaveBeenCalledWith("tab-2");
    });
  });

  describe("Sidebar", () => {
    it("exibe apenas a marca e navegação principal, sem card Backend API ou etiquetas decorativas", () => {
      render(
        <MemoryRouter initialEntries={["/"]}>
          <Sidebar />
        </MemoryRouter>
      );

      expect(screen.getByLabelText("Dados Sintéticos Brasileiros")).toBeInTheDocument();
      expect(screen.getByRole("link", { name: /gerar dados/i })).toBeInTheDocument();
      expect(screen.getByRole("link", { name: /modelos/i })).toBeInTheDocument();
      expect(screen.getByRole("link", { name: /governança/i })).toBeInTheDocument();

      expect(screen.queryByText(/backend api/i)).not.toBeInTheDocument();
      expect(screen.queryByText(/modo efêmero em execução local/i)).not.toBeInTheDocument();
      expect(screen.queryByText(/workbench · v0\.1/i)).not.toBeInTheDocument();
      expect(screen.queryByText(/gan-tabular/i)).not.toBeInTheDocument();
    });
  });

  describe("BrandLockup & ThemeToggle", () => {
    it("exibe marca única sem duplicação de subtítulos redundantes", () => {
      render(<BrandLockup />);
      expect(screen.getByLabelText("Dados Sintéticos Brasileiros")).toBeInTheDocument();
      expect(screen.queryByText(/safedataai/i)).not.toBeInTheDocument();
    });

    it("alterna entre modo escuro (padrão) e modo claro persistindo no localStorage apenas após ação do usuário", async () => {
      window.localStorage.removeItem("dsb-theme");
      const setItemSpy = vi.spyOn(Storage.prototype, "setItem");

      function ThemeHarness() {
        const { theme, setTheme } = useTheme();
        return <ThemeToggle theme={theme} onSelectTheme={setTheme} />;
      }

      render(<ThemeHarness />);
      const darkBtn = screen.getByRole("button", { name: /modo escuro/i });
      const lightBtn = screen.getByRole("button", { name: /modo claro/i });

      expect(darkBtn).toHaveAttribute("aria-pressed", "true");
      expect(lightBtn).toHaveAttribute("aria-pressed", "false");
      expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
      expect(setItemSpy).not.toHaveBeenCalled();

      await userEvent.click(lightBtn);
      expect(lightBtn).toHaveAttribute("aria-pressed", "true");
      expect(document.documentElement.getAttribute("data-theme")).toBe("light");
      expect(setItemSpy).toHaveBeenCalledWith("dsb-theme", "light");

      await userEvent.click(darkBtn);
      expect(darkBtn).toHaveAttribute("aria-pressed", "true");
      expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
      expect(setItemSpy).toHaveBeenCalledWith("dsb-theme", "dark");

      setItemSpy.mockRestore();
      window.localStorage.removeItem("dsb-theme");
    });
  });
});
