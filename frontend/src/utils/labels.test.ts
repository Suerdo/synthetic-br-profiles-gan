import { describe, expect, it } from "vitest";
import { columnDisplayName, humanizeIdentifier, visibleArtifactWarning } from "./labels";

describe("labels & humanização de colunas", () => {
  it("mapeia todas as 18 colunas oficiais para português correto sem underscore", () => {
    const cases: Array<[string, string]> = [
      ["nome", "Nome"],
      ["genero", "Gênero"],
      ["data_nascimento", "Data de Nascimento"],
      ["idade", "Idade"],
      ["regiao", "Região"],
      ["estado", "Estado"],
      ["municipio", "Município"],
      ["ddd", "DDD"],
      ["telefone", "Telefone"],
      ["escolaridade", "Escolaridade"],
      ["estado_civil", "Estado Civil"],
      ["ocupacao", "Ocupação"],
      ["renda", "Renda"],
      ["dependentes", "Dependentes"],
      ["cpf", "CPF"],
      ["cnh", "CNH"],
      ["rg", "RG"],
      ["titulo_eleitor", "Título de Eleitor"]
    ];

    for (const [raw, expected] of cases) {
      expect(columnDisplayName(raw)).toBe(expected);
      expect(columnDisplayName(raw.toUpperCase())).toBe(expected);
    }
  });

  it("humaniza identificadores genéricos com underscore preservando siglas", () => {
    expect(humanizeIdentifier("codigo_cep_uf")).toBe("Codigo CEP UF");
    expect(humanizeIdentifier("taxa_de_match")).toBe("Taxa de Match");
  });

  it("suprime o aviso redundante de validação técnica experimental e preserva avisos reais", () => {
    expect(
      visibleArtifactWarning(
        "Este artefato foi treinado apenas para validação técnica e não representa um modelo de produção."
      )
    ).toBeNull();
    expect(visibleArtifactWarning("Vocabulário legado requer normalização.")).toBe(
      "Vocabulário legado requer normalização."
    );
    expect(visibleArtifactWarning(null)).toBeNull();
  });
});
