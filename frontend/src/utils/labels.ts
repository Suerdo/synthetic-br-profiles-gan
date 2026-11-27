import type { ModelName } from "../types/api";

const modelLabels: Record<ModelName, string> = {
  programmatic: "Programático",
  ctgan: "CTGAN",
  simple_gan: "GAN Simples"
};

const statusLabels: Record<string, string> = {
  approved: "Aprovado",
  recommended: "Recomendado",
  recommended_candidate: "Candidato Recomendado",
  candidate: "Candidato",
  experimental: "Experimental",
  quarantined: "Quarentena",
  quality_quarantined: "Quarentena",
  rejected: "Reprovado",
  completed: "Concluído",
  failed: "Falhou",
  running: "Em Execução",
  queued: "Na Fila",
  not_evaluated: "Não avaliado",
  not_approved: "Não aprovado",
  not_defined: "Não definido",
  default: "Padrão geral"
};

const columnLabels: Record<string, string> = {
  nome: "Nome",
  genero: "Gênero",
  data_nascimento: "Data de Nascimento",
  idade: "Idade",
  regiao: "Região",
  estado: "Estado",
  municipio: "Município",
  ddd: "DDD",
  telefone: "Telefone",
  escolaridade: "Escolaridade",
  estado_civil: "Estado Civil",
  ocupacao: "Ocupação",
  renda: "Renda",
  dependentes: "Dependentes",
  cpf: "CPF",
  cnh: "CNH",
  rg: "RG",
  titulo_eleitor: "Título de Eleitor",
  geo_key: "Chave Geográfica"
};

const ACRONYMS = new Set(["cpf", "cnh", "rg", "ddd", "uf", "cep", "id", "tvd", "dcr", "nndr", "ctgan", "gan", "csv", "json"]);
const LOWER_PREPOSITIONS = new Set(["de", "da", "do", "das", "dos", "e", "em", "para", "com"]);

export function modelDisplayName(value: unknown): string {
  if (typeof value !== "string") return String(value ?? "Não avaliado");
  return modelLabels[value as ModelName] ?? value;
}

export function statusDisplayName(value: unknown): string {
  if (value === null || value === undefined || value === "") return "Não avaliado";
  if (typeof value !== "string") return String(value);
  return value
    .split(/\s*·\s*|\s*\/\s*|\s*,\s*/)
    .map((part) => statusLabels[part.trim().toLowerCase()] ?? part.trim())
    .join(" · ");
}

function normalizeColumnKey(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[\s-]+/g, "_");
}

export function columnDisplayName(name: string, fallbackLabel?: string | null): string {
  const key = normalizeColumnKey(name);
  if (columnLabels[key]) {
    return columnLabels[key];
  }
  if (fallbackLabel) {
    const fbKey = normalizeColumnKey(fallbackLabel);
    if (columnLabels[fbKey]) {
      return columnLabels[fbKey];
    }
    if (!fallbackLabel.includes("_")) {
      return fallbackLabel;
    }
  }
  return humanizeIdentifier(name);
}

export function humanizeIdentifier(raw: string): string {
  const parts = raw.trim().split(/[_\s]+/).filter(Boolean);
  if (parts.length === 0) return raw;
  return parts
    .map((word, idx) => {
      const lower = word.toLowerCase();
      if (ACRONYMS.has(lower)) return lower.toUpperCase();
      if (idx > 0 && LOWER_PREPOSITIONS.has(lower)) return lower;
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(" ");
}

/**
 * Filtra avisos redundantes de validação técnica de artefatos experimentais
 * cuja distinção já é comunicada pelo status, badge e documentação do modelo.
 */
export function visibleArtifactWarning(warning?: string | null): string | null {
  if (!warning) return null;
  if (/treinado apenas para valida.+t.+cnica/i.test(warning)) {
    return null;
  }
  return warning;
}
