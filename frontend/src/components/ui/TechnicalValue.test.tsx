import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { isTechnicalValue, TechnicalValue } from "./TechnicalValue";

describe("TechnicalValue & isTechnicalValue regression tests", () => {
  describe("isTechnicalValue", () => {
    it("não considera valores booleanos ou triviais como técnicos, mesmo com label de artefato", () => {
      expect(isTechnicalValue("Exige Artefato", "Não")).toBe(false);
      expect(isTechnicalValue("Exige Artefato", "Sim")).toBe(false);
      expect(isTechnicalValue("Exige Artefato", false)).toBe(false);
      expect(isTechnicalValue("Exige Artefato", true)).toBe(false);
      expect(isTechnicalValue("Artefato Disponível", "Sim")).toBe(false);
      expect(isTechnicalValue("Artefatos Válidos", 6)).toBe(false);
      expect(isTechnicalValue("Artefatos Válidos", 0)).toBe(false);
      expect(isTechnicalValue("Artefatos Válidos", "0")).toBe(false);
      expect(isTechnicalValue("Status", "Aprovado")).toBe(false);
      expect(isTechnicalValue("Status", "Não avaliado")).toBe(false);
      expect(
        isTechnicalValue("Escopo", "Artefato neural CTGAN com vocabulário v2, renda v3 e geografia v2.")
      ).toBe(false);
    });

    it("reconhece identificadores técnicos reais como artefatos, commits e checksums", () => {
      expect(isTechnicalValue("Artefato", "ctgan/approved")).toBe(true);
      expect(isTechnicalValue("Artefato", "20260730T013320Z-income-v3-geo-v2-candidate")).toBe(true);
      expect(isTechnicalValue("Benchmark", "ctgan-confirmation")).toBe(true);
      expect(isTechnicalValue("Commit", "abc1234")).toBe(true);
      expect(isTechnicalValue("Checksum geográfico", "0b12f8466842767c637a37cbff3939d730c1a06c87770c0846cfdeebd8ccf033")).toBe(true);
    });
  });

  describe("TechnicalValue component", () => {
    it("não exibe botão de cópia para valores triviais como 'Sim' ou 'Não'", () => {
      const { container } = render(<TechnicalValue value="Não" copyable={true} />);
      expect(screen.getByText("Não")).toBeInTheDocument();
      expect(container.querySelector("button")).not.toBeInTheDocument();
      expect(screen.queryByTitle(/copiar/i)).not.toBeInTheDocument();
    });

    it("exibe botão de cópia para identificadores técnicos reais", () => {
      render(<TechnicalValue value="ctgan/approved" copyable={true} />);
      expect(screen.getByRole("button", { name: /copiar valor completo ctgan\/approved/i })).toBeInTheDocument();
    });
  });
});
