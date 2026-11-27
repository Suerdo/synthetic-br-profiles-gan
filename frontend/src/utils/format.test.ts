import { describe, expect, it } from "vitest";
import { formatBytes, formatDate, formatNumber, formatRate, formatUnknown, isMetricRange } from "./format";

describe("format utilities regression tests", () => {
  describe("formatNumber", () => {
    it("preserva valores pequenos (taxas de aprendizado) sem arredondar para zero", () => {
      expect(formatNumber(0.0001)).toBe("0,0001");
      expect(formatNumber(0.0002)).toBe("0,0002");
      expect(formatNumber(0.005)).toBe("0,005");
    });

    it("formata valores extremamente pequenos em notação científica", () => {
      expect(formatNumber(5e-5)).toBe("5e-5");
      expect(formatNumber(1e-6)).toBe("1e-6");
    });

    it("formata números inteiros e decimais regulares corretamente", () => {
      expect(formatNumber(1000)).toBe("1.000");
      expect(formatNumber(50000)).toBe("50.000");
      expect(formatNumber(0)).toBe("0");
    });

    it("trata valores nulos, indefinidos e NaN com 'Não avaliado'", () => {
      expect(formatNumber(null)).toBe("Não avaliado");
      expect(formatNumber(undefined)).toBe("Não avaliado");
      expect(formatNumber(NaN)).toBe("Não avaliado");
    });
  });

  describe("formatUnknown", () => {
    it("não renderiza [object Object] para objetos de schema de colunas", () => {
      const schemaObserved = {
        final_columns: ["Nome", "Genero", "CPF", "Idade"],
        model_columns: ["Idade", "Genero"]
      };
      const formatted = formatUnknown(schemaObserved);
      expect(formatted).not.toContain("[object Object]");
      expect(formatted).toBe("4 colunas finais (2 no modelo)");
    });

    it("formata objetos arbitrários como pares chave-valor legíveis em vez de [object Object]", () => {
      const obj = { batch_size: 500, pac: 10 };
      const formatted = formatUnknown(obj);
      expect(formatted).not.toContain("[object Object]");
      expect(formatted).toContain("batch_size: 500");
      expect(formatted).toContain("pac: 10");
    });

    it("formata intervalos numéricos genéricos sem converter indevidamente para porcentagem", () => {
      const range = { min: 2.933, max: 2.936 };
      const formatted = formatUnknown(range);
      expect(formatted).not.toContain("%");
      expect(formatted).toContain("2,933 a 2,936");
    });

    it("trata booleanos e valores primitivos", () => {
      expect(formatUnknown(true)).toBe("Sim");
      expect(formatUnknown(false)).toBe("Não");
      expect(formatUnknown("")).toBe("Não avaliado");
      expect(formatUnknown(null)).toBe("Não avaliado");
    });
  });

  describe("formatRate", () => {
    it("formata taxas unitárias e intervalos de taxas em porcentagem", () => {
      expect(formatRate(0)).toBe("0%");
      expect(formatRate(0.059)).toBe("5,9%");
      expect(formatRate(1)).toBe("100%");
      expect(formatRate({ min: 0.91555, max: 0.96845 })).toBe("91,56% a 96,85%");
    });

    it("trata valores nulos com 'Não avaliado'", () => {
      expect(formatRate(null)).toBe("Não avaliado");
      expect(formatRate(undefined)).toBe("Não avaliado");
    });
  });

  describe("formatBytes", () => {
    it("formata bytes, kilobytes e megabytes corretamente", () => {
      expect(formatBytes(500)).toBe("500 B");
      expect(formatBytes(1024)).toBe("1.0 KB");
      expect(formatBytes(3079341)).toBe("2.94 MB");
    });
  });

  describe("isMetricRange", () => {
    it("detecta objetos de intervalo corretamente", () => {
      expect(isMetricRange({ min: 1, max: 2 })).toBe(true);
      expect(isMetricRange({ min: 0, max: 1 })).toBe(true);
      expect(isMetricRange({ min: "1", max: 2 })).toBe(false);
      expect(isMetricRange(null)).toBe(false);
      expect(isMetricRange(42)).toBe(false);
    });
  });
});
