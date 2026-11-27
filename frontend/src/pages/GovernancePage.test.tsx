import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { GovernancePage } from "./GovernancePage";

const mockSnapshot = {
  governance_decision: {
    title: "Decisão de Governança",
    status_label: "Aprovado nos gates internos",
    evaluation_status: "approved",
    recommendation_status: "recommended",
    general_default: false,
    production_status: "not_approved",
    scope: "Artefato neural CTGAN com vocabulário v2, renda v3 e geografia v2.",
    decided_at_utc: "2026-07-30T12:32:08Z",
    benchmark: "ctgan-confirmation",
    mandatory_passed: 3,
    mandatory_total: 3,
    caveats_count: 1,
    artifact_id: "ctgan/approved",
    model: "ctgan",
    disclaimer: "A aprovação representa uma decisão técnica interna baseada nos critérios do projeto."
  },
  available_strategies: [
    {
      model: "programmatic",
      label: "Programático",
      role: "Padrão geral da plataforma",
      status: "Disponível",
      operational_availability: "Disponível",
      artifact_required: false,
      artifact_available: true,
      artifact_count: 0,
      recommended_artifact_id: null
    },
    {
      model: "ctgan",
      label: "CTGAN",
      role: "Modelo neural recomendado",
      status: "Artefato aprovado disponível",
      operational_availability: "Disponível",
      artifact_required: true,
      artifact_available: true,
      artifact_count: 2,
      recommended_artifact_id: "ctgan/approved"
    }
  ],
  provenance: {
    items: [
      { label: "Artefato", value: "ctgan/approved", source: "training_manifest.json" }
    ],
    groups: [
      { title: "Identificação", keys: ["Artefato"] }
    ],
    timeline: [
      { step: "Configuração", source: "ctgan_config", value: "ctgan_candidate" }
    ],
    current_code_commit: "abc123"
  },
  quality_gates: [
    {
      id: "invalid_rows_max",
      metric: "Erros estruturais",
      observed: 0,
      operator: "=",
      threshold: 0,
      mandatory: true,
      passed: true,
      status: "Aprovado",
      source: "validation.json",
      evidence: 0
    },
    {
      id: "exact_train_match_rate_max",
      metric: "Match exato treino",
      observed: 0,
      operator: "<=",
      threshold: 0.01,
      mandatory: true,
      passed: true,
      status: "Aprovado",
      source: "quality_gates.json",
      evidence: 0
    }
  ],
  evidence_by_model: {
    default_model: "ctgan",
    models: [
      {
        model: "ctgan",
        label: "CTGAN",
        status_label: "Recomendado",
        role: "Modelo neural recomendado",
        source_kind: "pipeline_run",
        source_identifier: "ctgan/approved",
        latest_execution_status: "approved",
        artifact_id: "ctgan/approved",
        has_evidence: true,
        quality_gates: [
          {
            id: "ctgan-invalid_rows",
            metric: "Erros estruturais",
            observed: 0,
            operator: "=",
            threshold: 0,
            mandatory: true,
            passed: true,
            status: "Aprovado",
            source: "quality_gates.json",
            evidence: 0
          }
        ],
        privacy: {
          status: "Disponível",
          diversity_memorization: [
            {
              indicator: "Combinações-base únicas",
              metric: "privacy.unique_combinations",
              value: 19990,
              source: "evaluation.json",
              interpretation: "Combinações distintas.",
              gate_type: "informational",
              risk: "Diagnóstico"
            }
          ]
        },
        income: {
          status: "Disponível",
          indicators: [
            {
              indicator: "Versão do modelo de renda",
              metric: "manifest.income_model_version",
              value: 3,
              source: "manifest.json",
              interpretation: "Versão de renda sintética.",
              gate_type: "informational",
              risk: "Diagnóstico"
            }
          ]
        }
      }
    ]
  },
  operational: {
    metrics: [],
    summary: { registered_executions: 2, evaluated_executions: 2, strategy_count: 2 }
  },
  recommended_model: {
    artifact_id: "ctgan/approved",
    status: "approved",
    vocabulary_version: 2,
    income_model_version: 3,
    geography_model_version: 2,
    geography_catalog_checksum: "0b12f846",
    benchmark: "ctgan-confirmation",
    seeds: [47, 48, 49],
    result: "3/3 seeds aprovadas",
    metrics: {
      raw_geographic_validity_rate: 1,
      raw_global_validity_rate: 0.95,
      duplicate_base_row_rate: 0,
      exact_train_match_rate: 0,
      geography_key_coverage: 1
    }
  },
  executions: [
    {
      identifier: "run-1",
      created_at_utc: "2026-07-30T00:00:00Z",
      model: "ctgan",
      status: "approved",
      rows: 20000,
      duplicate_base_row_rate: 0,
      exact_train_match_rate: 0
    }
  ],
  audit: [
    { event: "generation_succeeded", session_id: "abc", timestamp_utc: "2026-07-30T00:00:00Z" }
  ],
  glossary: [
    { term: "Geo_Key", definition: "Chave categórica interna de geografia." }
  ]
};

function renderGovernance(initialEntry = "/governanca") {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } }
  });
  queryClient.setQueryData(["governance"], mockSnapshot);

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[initialEntry]}>
        <GovernancePage />
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe("GovernancePage Workspace Analítico", () => {
  it("alterna entre as 4 abas analíticas via clique", async () => {
    const user = userEvent.setup();
    renderGovernance();

    expect(screen.getByRole("tab", { name: /visão geral e decisão/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /quality gates/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /privacidade e qualidade/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /rastreabilidade e histórico/i })).toBeInTheDocument();

    // Clica na aba Quality Gates
    await user.click(screen.getByRole("tab", { name: /quality gates/i }));
    expect(screen.getByRole("tab", { name: /quality gates/i })).toHaveAttribute("aria-selected", "true");

    // Clica na aba Privacidade e Qualidade
    await user.click(screen.getByRole("tab", { name: /privacidade e qualidade/i }));
    expect(screen.getByRole("tab", { name: /privacidade e qualidade/i })).toHaveAttribute("aria-selected", "true");

    // Clica na aba Rastreabilidade e Histórico
    await user.click(screen.getByRole("tab", { name: /rastreabilidade e histórico/i }));
    expect(screen.getByRole("tab", { name: /rastreabilidade e histórico/i })).toHaveAttribute("aria-selected", "true");
  });

  it("filtra quality gates por busca textual", async () => {
    const user = userEvent.setup();
    renderGovernance("/governanca?tab=quality-gates");

    const searchInput = screen.getByPlaceholderText(/filtrar por métrica/i);
    expect(searchInput).toBeInTheDocument();

    await user.type(searchInput, "estruturais");
    expect(screen.getByText("Erros estruturais")).toBeInTheDocument();
  });

  it("exibe resumo compacto de decisão sem banner gigante e suporta navegação por teclado nas abas", async () => {
    const user = userEvent.setup();
    renderGovernance();

    // Preserva os dados essenciais da decisão técnica interna
    expect(screen.getByRole("heading", { name: /Decisão Técnica Interna/i })).toBeInTheDocument();
    expect(screen.getByText(/Escopo Avaliado/i)).toBeInTheDocument();
    expect(screen.getByText(/^3\/3$/)).toBeInTheDocument();
    expect(screen.getByText(/Não aprovado \/ não definido/i)).toBeInTheDocument();
    expect(screen.getByText(/decisão técnica interna baseada nos critérios/i)).toBeInTheDocument();

    // Confirma remoção da sequência decorativa do antigo banner gigante e textos redundantes
    expect(screen.queryByText(/configuração → geração → validação/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Governança & Model Risk/i)).not.toBeInTheDocument();
    expect(
      screen.queryByText(/Papel da estratégia e disponibilidade de artefato exibidos separadamente/i)
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText(/O programático permanece como padrão geral da plataforma/i)
    ).not.toBeInTheDocument();

    // Confirma preservação dos metadados estruturados de versões e escopo sem duplicar o rótulo "Escopo"
    expect(screen.getByText("Vocabulário")).toBeInTheDocument();
    expect(screen.getByText("Renda")).toBeInTheDocument();
    expect(screen.getByText("Geografia")).toBeInTheDocument();
    expect(screen.getAllByText(/^v2$/i).length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText(/^v3$/i)).toBeInTheDocument();
    expect(screen.queryByText(/^Escopo$/)).not.toBeInTheDocument();

    // Navegação por teclado nas abas (ArrowRight / End / Home)
    const firstTab = screen.getByRole("tab", { name: /visão geral e decisão/i });
    firstTab.focus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: /quality gates/i })).toHaveAttribute("aria-selected", "true");
    await user.keyboard("{End}");
    expect(screen.getByRole("tab", { name: /rastreabilidade e histórico/i })).toHaveAttribute("aria-selected", "true");
    await user.keyboard("{Home}");
    expect(firstTab).toHaveAttribute("aria-selected", "true");
  });
});
