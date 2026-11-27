import { useQuery } from "@tanstack/react-query";
import {
  ChevronDown,
  Search
} from "lucide-react";
import type React from "react";
import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";

import { getGovernance } from "../api";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { Callout } from "../components/ui/Callout";
import { isTechnicalValue, TechnicalValue } from "../components/ui/TechnicalValue";
import type {
  GovernanceGate,
  GovernanceIndicator,
  GovernanceModelEvidence,
  GovernanceProvenance,
  GovernanceSnapshot,
  GovernanceStrategy,
  ModelName
} from "../types/api";
import { formatBytes, formatDate, formatNumber, formatRate, formatUnknown, isMetricRange } from "../utils/format";
import { modelDisplayName, statusDisplayName } from "../utils/labels";

type BadgeTone =
  | "approved"
  | "recommended"
  | "candidate"
  | "experimental"
  | "smoke"
  | "legacy"
  | "neutral"
  | "warning"
  | "error";

const privacyGroups = {
  diversity: ["unique", "combina", "duplic"],
  memorization: ["exact", "correspond"],
  proximity: ["dcr", "nndr", "nearest", "closest"]
};

const auditPriority = [
  "generation_started",
  "generation_completed",
  "generation_succeeded",
  "model_selected",
  "configuration_changed",
  "artifact_created",
  "evaluation_completed",
  "gate_passed",
  "gate_failed",
  "artifact_quarantined",
  "model_promoted",
  "model_demoted",
  "export_completed",
  "configuration_restored"
];

const TABS = [
  { id: "visao-geral", label: "Visão Geral e Decisão" },
  { id: "quality-gates", label: "Quality Gates" },
  { id: "privacidade-qualidade", label: "Privacidade e Qualidade" },
  { id: "rastreabilidade-historico", label: "Rastreabilidade e Histórico" }
];

export function GovernancePage() {
  const governance = useQuery({
    queryKey: ["governance"],
    queryFn: getGovernance,
    staleTime: 45_000,
    retry: false
  });

  return (
    <div className="min-w-0 w-full space-y-10">
      {/* Cabeçalho Editorial de Publicação Científica */}
      <header className="grid grid-cols-1 gap-6 border-b border-line-subtle pb-10 lg:grid-cols-12 lg:gap-12">
        <div className="min-w-0 lg:col-span-5">
          <h1 className="editorial-display text-4xl sm:text-[48px]">Governança</h1>
        </div>
        <div className="min-w-0 lg:col-span-7 lg:pt-2">
          <p className="editorial-lead text-lg sm:text-[19px]">
            Registro científico de decisões técnicas internas, critérios de validação, indicadores diagnósticos de privacidade e rastreabilidade dos artefatos de geração sintética.
          </p>
        </div>
      </header>

      {governance.isLoading ? <GovernanceSkeleton /> : null}
      {governance.isError ? <ErrorState /> : null}
      {governance.data ? <GovernanceContent snapshot={governance.data} /> : null}
    </div>
  );
}

function GovernanceContent({ snapshot }: { snapshot: GovernanceSnapshot }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const paramTab = searchParams.get("tab") || "visao-geral";
  const activeTab = TABS.some((t) => t.id === paramTab) ? paramTab : "visao-geral";

  const handleTabChange = (tabId: string) => {
    setSearchParams({ tab: tabId }, { replace: true });
  };

  const handleTabKeyDown = (event: React.KeyboardEvent, index: number) => {
    let targetIndex = index;
    if (event.key === "ArrowRight") {
      targetIndex = (index + 1) % TABS.length;
    } else if (event.key === "ArrowLeft") {
      targetIndex = (index - 1 + TABS.length) % TABS.length;
    } else if (event.key === "Home") {
      targetIndex = 0;
    } else if (event.key === "End") {
      targetIndex = TABS.length - 1;
    } else {
      return;
    }
    event.preventDefault();
    const targetId = TABS[targetIndex].id;
    handleTabChange(targetId);
    document.getElementById(`tab-${targetId}`)?.focus();
  };

  const evidenceOptions = snapshot.evidence_by_model?.models ?? [];
  const [selectedEvidenceModel, setSelectedEvidenceModel] = useState<ModelName>(
    snapshot.evidence_by_model?.default_model ?? "programmatic"
  );

  const selectedEvidence =
    evidenceOptions.find((item) => item.model === selectedEvidenceModel) ??
    evidenceOptions.find((item) => item.model === snapshot.evidence_by_model?.default_model) ??
    evidenceOptions[0] ??
    null;

  return (
    <div className="space-y-10">
      {/* Faixa Unificada de Evidências + Navegação por Abas */}
      <div className="space-y-6">
        <EvidenceContextStrip
          options={evidenceOptions}
          selected={selectedEvidence}
          value={selectedEvidence?.model ?? selectedEvidenceModel}
          onChange={setSelectedEvidenceModel}
        />

        <div className="border-b border-line">
          <nav
            className="-mb-px flex flex-wrap gap-x-2 gap-y-2"
            aria-label="Abas analíticas de governança"
            role="tablist"
          >
            {TABS.map((tab, idx) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  id={`tab-${tab.id}`}
                  aria-controls={`panel-${tab.id}`}
                  aria-selected={isActive}
                  tabIndex={isActive ? 0 : -1}
                  type="button"
                  onClick={() => handleTabChange(tab.id)}
                  onKeyDown={(e) => handleTabKeyDown(e, idx)}
                  className={`rounded-t-md border-b-2 px-3.5 pb-3 pt-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus ${
                    isActive
                      ? "border-accent bg-accent-soft font-semibold text-accent-ink"
                      : "border-transparent font-medium text-ink-secondary hover:border-line-strong hover:bg-elevated/70 hover:text-ink"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Aba 1: Visão Geral e Decisão */}
      <div
        role="tabpanel"
        id="panel-visao-geral"
        aria-labelledby="tab-visao-geral"
        className={activeTab === "visao-geral" ? "space-y-14" : "hidden space-y-14"}
      >
        <DecisionAbstract snapshot={snapshot} />
        <StrategiesDirectory strategies={snapshot.available_strategies} />
        <RecommendedModelReport model={snapshot.recommended_model} />
      </div>

      {/* Aba 2: Quality Gates */}
      <div
        role="tabpanel"
        id="panel-quality-gates"
        aria-labelledby="tab-quality-gates"
        className={activeTab === "quality-gates" ? "space-y-10" : "hidden space-y-10"}
      >
        <QualityGatesSection gates={selectedEvidence?.quality_gates ?? []} />
      </div>

      {/* Aba 3: Privacidade e Qualidade */}
      <div
        role="tabpanel"
        id="panel-privacidade-qualidade"
        aria-labelledby="tab-privacidade-qualidade"
        className={activeTab === "privacidade-qualidade" ? "space-y-14" : "hidden space-y-14"}
      >
        <PrivacySection indicators={selectedEvidence?.privacy.diversity_memorization ?? []} />
        <FidelitySection indicators={selectedEvidence?.income.indicators ?? []} />
      </div>

      {/* Aba 4: Rastreabilidade e Histórico */}
      <div
        role="tabpanel"
        id="panel-rastreabilidade-historico"
        aria-labelledby="tab-rastreabilidade-historico"
        className={activeTab === "rastreabilidade-historico" ? "space-y-14" : "hidden space-y-14"}
      >
        <ProvenanceSection provenance={snapshot.provenance} />
        <ExecutionsSection rows={snapshot.executions} summary={snapshot.operational.summary} />
        <AuditSection events={snapshot.audit} />
        <GlossarySection terms={snapshot.glossary} />
      </div>
    </div>
  );
}

function EvidenceContextStrip({
  options,
  selected,
  value,
  onChange
}: {
  options: GovernanceModelEvidence[];
  selected: GovernanceModelEvidence | null;
  value: ModelName;
  onChange: (value: ModelName) => void;
}) {
  return (
    <div className="grid grid-cols-1 gap-6 rounded-lg border border-line bg-surface p-4 shadow-card lg:grid-cols-12 lg:items-end">
      <div className="lg:col-span-4">
        <div className="flex items-baseline justify-between gap-2 mb-1.5">
          <h2 className="editorial-eyebrow text-ink">Evidências do Modelo</h2>
        </div>
        <label className="sr-only" htmlFor="evidence-model-select">
          Modelo avaliado
        </label>
        <div className="relative">
          <select
            id="evidence-model-select"
            name="evidence_model"
            className="w-full appearance-none rounded-md border border-line-strong bg-surface px-3.5 py-2.5 pr-9 text-xs font-medium text-ink shadow-subtle transition-colors hover:border-accent/60 focus-visible:border-focus focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
            value={value}
            onChange={(event) => onChange(event.target.value as ModelName)}
            aria-label="Modelo das evidências"
          >
            {options.map((option) => (
              <option key={option.model} value={option.model}>
                {modelDisplayName(option.model)} —{" "}
                {option.role === "Modelo neural recomendado" ? "Recomendado" : evidenceRoleLabel(option.role)}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted"
            aria-hidden="true"
          />
        </div>
      </div>

      {selected ? (
        <div className="lg:col-span-8 flex flex-wrap items-center justify-between gap-4 border-l border-line-subtle pl-0 lg:pl-6 text-xs">
          <div className="flex flex-wrap items-baseline gap-x-6 gap-y-2 min-w-0">
            <div>
              <span className="editorial-eyebrow text-[10px] block">Contexto</span>
              <span className="font-semibold text-ink">{modelDisplayName(selected.model)}</span>
            </div>
            <div className="min-w-0">
              <span className="editorial-eyebrow text-[10px] block">Fonte / Identificador</span>
              <span translate="no" className="font-mono text-ink-secondary break-all">
                {selected.source_identifier ?? "Não avaliado"}
              </span>
            </div>
            <div>
              <span className="editorial-eyebrow text-[10px] block">Último Status</span>
              <span className="font-medium text-ink">
                {statusDisplayName(selected.latest_execution_status)}
              </span>
            </div>
          </div>
          <StatusBadge status={selected.status_label} label={statusDisplayName(selected.status_label)} />
        </div>
      ) : (
        <div className="lg:col-span-8 text-xs text-ink-muted">
          Nenhum modelo selecionado para evidências.
        </div>
      )}
    </div>
  );
}

/**
 * Resumo editorial de decisão técnica interna (sem banner gigante).
 */
function DecisionAbstract({ snapshot }: { snapshot: GovernanceSnapshot }) {
  const decision = snapshot.governance_decision;
  const passed = decision.mandatory_passed;
  const total = decision.mandatory_total;
  const recommendedModelLabel = decision.model ? modelDisplayName(decision.model) : "CTGAN";

  return (
    <section aria-labelledby="sec-decisao" className="space-y-7">
      <div className="flex flex-wrap items-baseline justify-between gap-4">
        <h2 id="sec-decisao" className="text-2xl font-semibold tracking-tight text-ink">
          Decisão Técnica Interna
        </h2>

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="text-xs text-ink-muted">
            Modelo neural recomendado:{" "}
            <strong className="font-mono text-ink">{recommendedModelLabel}</strong>
          </span>
          <StatusBadge status={decision.recommendation_status} label="Recomendado" />
        </div>
      </div>

      {/* Indicadores Destacados por Tipografia (Sem Cards) */}
      <dl className="grid grid-cols-2 gap-x-6 gap-y-5 border-y border-line-subtle py-5 sm:grid-cols-3 lg:grid-cols-6">
        <TypographicMetric label="Avaliação interna" value={statusLabel(decision.evaluation_status)} />
        <TypographicMetric label="Recomendação neural" value={statusLabel(decision.recommendation_status)} />
        <TypographicMetric label="Padrão geral" value={decision.general_default ? "Sim" : "Não"} />
        <TypographicMetric label="Produção" value={statusLabel(decision.production_status)} />
        <TypographicMetric
          label="Critérios obrigatórios"
          value={passed !== null && total !== null ? `${passed}/${total}` : "Não avaliado"}
          large
          mono
        />
        <TypographicMetric label="Ressalvas" value={formatUnknown(decision.caveats_count)} large mono />
      </dl>

      {/* Escopo Avaliado + Ressalva Metodológica Integrada */}
      <div className="rounded-lg border border-line bg-surface p-5 shadow-card space-y-5">
        <div className="space-y-4">
          <div>
            <h3 className="text-xs font-semibold text-ink">Escopo Avaliado</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">{decision.scope}</p>
          </div>

          <dl className="grid grid-cols-1 gap-4 border-t border-line-subtle pt-4 sm:grid-cols-3 text-xs">
            <Definition label="Artefato" value={decision.artifact_id} />
            <Definition label="Benchmark" value={decision.benchmark} />
            <Definition label="Data da decisão" value={formatDate(decision.decided_at_utc)} />
          </dl>
        </div>

        <div
          role="note"
          aria-label="Ressalva Metodológica de Governança"
          className="rounded-md border border-status-warning-border border-l-[3px] border-l-status-warning-dot bg-status-warning-bg/65 px-4 py-3"
        >
          <p className="text-xs font-semibold text-status-warning-text">Ressalva metodológica</p>
          <p className="mt-1 text-xs leading-relaxed text-ink">{decision.disclaimer}</p>
        </div>
      </div>
    </section>
  );
}

function StrategiesDirectory({ strategies }: { strategies: GovernanceStrategy[] }) {
  return (
    <section className="border-t border-line-subtle pt-10 space-y-6" aria-labelledby="sec-estrategias">
      <h2 id="sec-estrategias" className="text-2xl font-semibold tracking-tight text-ink">
        Estratégias / Modelos Disponíveis
      </h2>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {strategies.map((strategy) => (
          <div key={strategy.model} className="rounded-lg border border-line bg-surface p-5 shadow-card flex flex-col justify-between space-y-5">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-lg font-semibold text-ink">{modelDisplayName(strategy.model)}</h3>
                <StatusBadge
                  status={
                    strategy.model === "simple_gan"
                      ? "experimental"
                      : strategy.model === "ctgan" && strategy.recommended_artifact_id
                        ? "recommended"
                        : strategy.model === "programmatic"
                          ? "default"
                          : "neutral"
                  }
                />
              </div>
              <p className="mt-2 text-sm leading-relaxed text-ink-secondary">{strategy.role}</p>
            </div>

            <dl className="divide-y divide-line-subtle border-t border-line-subtle text-xs">
              <InlineRow label="Status" value={strategy.status} />
              <InlineRow label="Disponibilidade Operacional" value={strategy.operational_availability} />
              <InlineRow label="Exige Artefato" value={strategy.artifact_required ? "Sim" : "Não"} />
              <InlineRow label="Artefato Disponível" value={strategy.artifact_available ? "Sim" : "Não"} />
              <InlineRow label="Artefatos Válidos" value={formatUnknown(strategy.artifact_count)} mono />
            </dl>
          </div>
        ))}
      </div>
    </section>
  );
}

function RecommendedModelReport({ model }: { model: Record<string, unknown> | null }) {
  if (!model) {
    return (
      <section className="border-t border-line-subtle pt-10 space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight text-ink">Modelo Neural Recomendado</h2>
        <EmptyState
          title="Nenhum artefato neural recomendado"
          text="A API não encontrou um artefato CTGAN aprovado e recomendado neste ambiente."
        />
      </section>
    );
  }

  const metrics = objectValue(model.metrics);

  return (
    <section className="border-t border-line-subtle pt-10 space-y-7" aria-labelledby="sec-recomendado">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 id="sec-recomendado" className="text-2xl font-semibold tracking-tight text-ink">
          Modelo Neural Recomendado
        </h2>
        <div className="flex flex-wrap gap-2">
          <StatusBadge status={String(model.evaluation_status ?? model.status ?? "")} label="Aprovado Internamente" />
          <StatusBadge status={String(model.recommendation_status ?? "")} label="Modelo Neural Recomendado" />
        </div>
      </div>

      {/* Métricas Científicas em Escala Tipográfica */}
      <dl className="grid grid-cols-2 gap-x-6 gap-y-6 border-y border-line-subtle py-6 sm:grid-cols-4">
        <TypographicMetric label="Evidência" value={formatUnknown(model.result)} />
        <TypographicMetric
          label="Validade geográfica bruta"
          value={formatRate(metricValue(metrics.raw_geographic_validity_rate))}
          large
          mono
        />
        <TypographicMetric
          label="Validade global bruta"
          value={formatRate(metricValue(metrics.raw_global_validity_rate))}
          mono
        />
        <TypographicMetric
          label="Duplicidade-base"
          value={formatRate(metricValue(metrics.duplicate_base_row_rate))}
          large
          mono
        />
        <TypographicMetric
          label="Match exato com treino"
          value={formatRate(metricValue(metrics.exact_train_match_rate))}
          large
          mono
        />
        <TypographicMetric
          label="Cobertura Geo_Key"
          value={formatRate(metricValue(metrics.geography_key_coverage))}
          large
          mono
        />
        <TypographicMetric
          label="Tamanho do modelo"
          value={formatMetricMaybeBytes(metrics.model_size_mb, model)}
          mono
        />
        <TypographicMetric label="Biblioteca" value={formatUnknown(metrics.library)} />
      </dl>

      <dl className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-4 text-xs">
        <Definition label="Artefato" value={model.artifact_id} />
        <Definition label="Benchmark" value={model.benchmark} />
        <Definition label="Seeds" value={model.seeds} />
        <Definition label="Checksum geográfico" value={model.geography_catalog_checksum} />
        <Definition label="Vocabulário" value={formatModelVersion(model.vocabulary_version)} />
        <Definition label="Renda" value={formatModelVersion(model.income_model_version)} />
        <Definition label="Geografia" value={formatModelVersion(model.geography_model_version)} />
      </dl>
    </section>
  );
}

function QualityGatesSection({ gates }: { gates: GovernanceGate[] }) {
  const [statusFilter, setStatusFilter] = useState("todos");
  const [typeFilter, setTypeFilter] = useState("todos");
  const [searchQuery, setSearchQuery] = useState("");

  const rows = gates;
  const passedMandatory = rows.filter((gate) => gate.mandatory && gate.passed === true).length;
  const mandatoryTotal = rows.filter((gate) => gate.mandatory).length;
  const informationalCount = rows.filter((gate) => !gate.mandatory).length;

  const filteredGates = useMemo(() => {
    return rows.filter((gate) => {
      if (statusFilter !== "todos") {
        if (statusFilter === "approved" && gate.passed !== true) return false;
        if (statusFilter === "rejected" && (gate.passed !== false || !gate.mandatory)) return false;
        if (statusFilter === "not_evaluated" && gate.passed !== null) return false;
      }
      if (typeFilter === "mandatory" && !gate.mandatory) return false;
      if (typeFilter === "informational" && gate.mandatory) return false;
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesMetric = gate.metric.toLowerCase().includes(query);
        const matchesId = gate.id.toLowerCase().includes(query);
        const matchesSource = String(gate.source ?? "").toLowerCase().includes(query);
        if (!matchesMetric && !matchesId && !matchesSource) return false;
      }
      return true;
    });
  }, [rows, statusFilter, typeFilter, searchQuery]);

  return (
    <section aria-labelledby="sec-gates" className="space-y-6">
      {/* Cabeçalho e Contagem Estilo Índice de Pesquisa */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line-subtle pb-5">
        <div>
          <p className="editorial-eyebrow">Critérios de Validação</p>
          <h2 id="sec-gates" className="mt-1.5 text-2xl font-semibold tracking-tight text-ink">
            Quality Gates
          </h2>
          <p className="mt-1 text-xs text-ink-muted">
            Fonte: quality_gates.json · Obrigatórios aprovados:{" "}
            <strong className="font-mono-num text-ink">
              {mandatoryTotal ? `${passedMandatory}/${mandatoryTotal}` : "Não avaliado"}
            </strong>{" "}
            · Informativos: <strong className="font-mono-num text-ink">{informationalCount}</strong>
          </p>
        </div>

        {/* Filtros e Busca Inline Alinhados à Direita */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs">
            <label htmlFor="gate-status-filter" className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
              Resultado
            </label>
            <select
              id="gate-status-filter"
              name="gate_status_filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-md border border-line-strong bg-surface px-2.5 py-1.5 text-xs text-ink shadow-subtle transition-colors hover:border-accent/60 focus-visible:border-focus focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
            >
              <option value="todos">Todos</option>
              <option value="approved">Aprovados</option>
              <option value="rejected">Reprovados</option>
              <option value="not_evaluated">Não avaliados</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5 text-xs">
            <label htmlFor="gate-type-filter" className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
              Tipo
            </label>
            <select
              id="gate-type-filter"
              name="gate_type_filter"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="rounded-md border border-line-strong bg-surface px-2.5 py-1.5 text-xs text-ink shadow-subtle transition-colors hover:border-accent/60 focus-visible:border-focus focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
            >
              <option value="todos">Todos</option>
              <option value="mandatory">Obrigatórios</option>
              <option value="informational">Informativos</option>
            </select>
          </div>

          <div className="relative min-w-[200px]">
            <Search
              className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-ink-muted"
              aria-hidden="true"
            />
            <input
              id="gate-search-input"
              name="gate_search_input"
              type="text"
              autoComplete="off"
              spellCheck={false}
              aria-label="Filtrar quality gates por métrica"
              placeholder="Filtrar por métrica…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-md border border-line-strong bg-surface pl-8 pr-3 py-1.5 text-xs text-ink placeholder:text-ink-muted shadow-subtle transition-colors hover:border-accent/60 focus-visible:border-focus focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
            />
          </div>
        </div>
      </div>

      {/* Tabela Editorial Aberta */}
      {filteredGates.length ? (
        <div className="overflow-x-auto rounded-lg border border-line bg-surface shadow-card">
          <table className="min-w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-line-strong bg-elevated">
                <th className="py-3 pl-4 pr-4 font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
                  Métrica
                </th>
                <th className="px-4 py-3 font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
                  Observado
                </th>
                <th className="px-4 py-3 font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
                  Critério
                </th>
                <th className="px-4 py-3 font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
                  Tipo
                </th>
                <th className="py-3 pl-4 pr-4 font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-secondary text-right">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-subtle">
              {filteredGates.map((gate) => (
                <tr key={gate.id} className="transition-colors hover:bg-surface-active/50">
                  <td className="py-3.5 pl-4 pr-4 font-medium text-ink">
                    <details>
                      <summary className="cursor-pointer hover:text-accent-ink font-medium">
                        {gate.metric}
                      </summary>
                      <div className="mt-2.5 border-l-2 border-l-line pl-3 text-[11px] font-mono text-ink-muted space-y-1">
                        <p>Fonte: {formatUnknown(gate.source)}</p>
                        <p>Métrica ID: {formatUnknown(gate.id)}</p>
                        <p>Evidência: {formatEvidence(gate.evidence)}</p>
                      </div>
                    </details>
                  </td>
                  <td className="px-4 py-3.5 font-mono-num text-ink-secondary break-all max-w-md">
                    {formatUnknown(gate.observed)}
                  </td>
                  <td className="px-4 py-3.5 font-mono-num text-ink-muted whitespace-nowrap">
                    {formatCriterion(gate)}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <span className="font-mono text-[11px] text-ink-muted">
                      {gate.mandatory ? "Obrigatório" : "Informativo"}
                    </span>
                  </td>
                  <td className="py-3.5 pl-4 pr-4 text-right whitespace-nowrap">
                    <StatusBadge
                      status={
                        gate.passed === null
                          ? "not_evaluated"
                          : gate.passed
                            ? "approved"
                            : gate.mandatory
                              ? "rejected"
                              : "informational"
                      }
                      label={statusDisplayName(gate.status)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState
          title="Nenhuma evidência disponível para esta métrica"
          text="Não há quality gates correspondentes aos filtros selecionados neste ambiente."
        />
      )}
    </section>
  );
}

function PrivacySection({ indicators }: { indicators: GovernanceIndicator[] }) {
  const diversity = indicators.filter((indicator) => matchesGroup(indicator, privacyGroups.diversity));
  const memorization = indicators.filter((indicator) => matchesGroup(indicator, privacyGroups.memorization));
  const proximity = indicators.filter((indicator) => matchesGroup(indicator, privacyGroups.proximity));

  return (
    <section aria-labelledby="sec-privacidade" className="space-y-8">
      <div>
        <p className="editorial-eyebrow">Indicadores Diagnósticos</p>
        <h2 id="sec-privacidade" className="mt-1.5 text-2xl font-semibold tracking-tight text-ink">
          Privacidade, Diversidade e Memorização
        </h2>
        <p className="mt-1.5 text-sm text-ink-secondary">
          Métricas calculadas exclusivamente sobre as 11 colunas-base; identificadores sintéticos derivados não participam.
        </p>
      </div>

      {/* Três Colunas Editoriais Separadas por Fios Verticais */}
      <div className="grid grid-cols-1 gap-10 border-y border-line-subtle py-8 lg:grid-cols-3 lg:gap-0 lg:divide-x lg:divide-line-subtle">
        <IndicatorColumn title="Diversidade" indicators={diversity} className="lg:pr-8" />
        <IndicatorColumn title="Memorização" indicators={memorization} className="lg:px-8" />
        <IndicatorColumn title="Proximidade" indicators={proximity} diagnostic className="lg:pl-8" />
      </div>

      <Callout tone="warning" title="Limitação Metodológica de Privacidade">
        A ausência de correspondência exata não constitui, isoladamente, garantia de anonimização. DCR e NNDR são métricas diagnósticas quando não há limiar obrigatório configurado.
      </Callout>
    </section>
  );
}

function FidelitySection({ indicators }: { indicators: GovernanceIndicator[] }) {
  const summary = indicators.slice(0, 6);

  return (
    <section className="border-t border-line-subtle pt-10 space-y-8" aria-labelledby="sec-fidelidade">
      <div>
        <p className="editorial-eyebrow">Fidelidade Condicional</p>
        <h2 id="sec-fidelidade" className="mt-1.5 text-2xl font-semibold tracking-tight text-ink">
          Realismo e Fidelidade Estatística
        </h2>
        <p className="mt-1.5 text-sm text-ink-secondary">
          Resumo diagnóstico de realismo condicional de renda e fidelidade estatística agregada.
        </p>
      </div>

      <dl className="grid grid-cols-1 gap-x-6 gap-y-6 border-y border-line-subtle py-6 sm:grid-cols-2 lg:grid-cols-3">
        {summary.map((indicator) => (
          <TypographicMetric
            key={indicatorKey(indicator)}
            label={indicatorLabel(indicator)}
            value={formatUnknown(indicator.value ?? indicator.valor)}
            source={String(indicator.source ?? indicator.fonte ?? "Fonte não avaliada")}
            mono
          />
        ))}
      </dl>

      <details className="group">
        <summary className="cursor-pointer font-mono text-xs uppercase tracking-wider text-accent hover:underline">
          Ver análise detalhada
        </summary>
        <div className="mt-4 overflow-x-auto rounded-lg border border-line bg-surface shadow-card">
          <table className="min-w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-line-strong bg-elevated">
                <th className="py-3 pl-4 pr-4 font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
                  Indicador
                </th>
                <th className="px-4 py-3 font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
                  Valor
                </th>
                <th className="px-4 py-3 font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
                  Fonte
                </th>
                <th className="py-3 pl-4 pr-4 font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
                  Interpretação
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-subtle">
              {indicators.map((indicator) => (
                <tr key={indicatorKey(indicator)} className="transition-colors hover:bg-surface-active/50">
                  <td className="py-3 pl-4 pr-4 font-medium text-ink">{indicatorLabel(indicator)}</td>
                  <td className="px-4 py-3 font-mono-num text-ink font-semibold">
                    {formatUnknown(indicator.value ?? indicator.valor)}
                  </td>
                  <td className="px-4 py-3 font-mono text-ink-muted">
                    {formatUnknown(indicator.source ?? indicator.fonte)}
                  </td>
                  <td className="py-3 pl-4 pr-4 text-ink-secondary">
                    {formatUnknown(indicator.interpretation ?? indicator.interpretação)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  );
}

function ProvenanceSection({ provenance }: { provenance: GovernanceProvenance }) {
  const byLabel = new Map(provenance.items.map((item) => [item.label, item]));

  return (
    <section aria-labelledby="sec-proveniencia" className="space-y-8">
      <div>
        <p className="editorial-eyebrow">Registro de Pesquisa</p>
        <h2 id="sec-proveniencia" className="mt-1.5 text-2xl font-semibold tracking-tight text-ink">
          Proveniência e Reprodutibilidade
        </h2>
        <p className="mt-1.5 text-sm text-ink-secondary">
          Somente informações registradas nos manifestos, configurações ou no repositório local são exibidas.
        </p>
      </div>

      {/* Linha do Tempo Horizontal com Fios Superiores */}
      {(provenance.timeline ?? []).length > 0 ? (
        <div>
          <p className="editorial-eyebrow text-[10px] mb-3">Sequência de Proveniência</p>
          <ol className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {(provenance.timeline ?? []).map((item, idx) => (
              <li key={item.step} className="border-t border-line pt-3">
                <p className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                  {String(idx + 1).padStart(2, "0")} · {item.step}
                </p>
                <p className="mt-1.5 break-words font-mono text-xs font-medium text-ink">
                  {formatTimelineValue(item.step, item.value)}
                </p>
                <p className="mt-1 text-[11px] text-ink-muted">Fonte: {item.source}</p>
              </li>
            ))}
          </ol>
        </div>
      ) : null}

      {/* Grupos de Metadados de Proveniência */}
      <div className="grid grid-cols-1 gap-10 border-t border-line-subtle pt-8 md:grid-cols-2">
        {(provenance.groups ?? []).map((group) => (
          <div key={group.title} className="space-y-4">
            <h3 className="editorial-eyebrow text-ink border-b border-line-subtle pb-2">
              {group.title}
            </h3>
            <dl className="space-y-3 text-xs">
              {group.keys.map((key) => {
                const item = byLabel.get(key);
                return <Definition key={key} label={key} value={item?.value} source={item?.source} />;
              })}
            </dl>
          </div>
        ))}
      </div>
    </section>
  );
}

function ExecutionsSection({
  rows,
  summary
}: {
  rows: Array<Record<string, unknown>>;
  summary: Record<string, unknown>;
}) {
  const [statusFilter, setStatusFilter] = useState("todos");
  const [showMore, setShowMore] = useState(false);
  const statuses = useMemo(() => uniqueOptions(rows, "status"), [rows]);
  const filtered = rows.filter((row) => statusFilter === "todos" || String(row.status ?? "") === statusFilter);
  const visible = filtered.slice(0, showMore ? 50 : 20);

  return (
    <section className="border-t border-line-subtle pt-10 space-y-6" aria-labelledby="sec-execucoes">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="editorial-eyebrow">Histórico Local</p>
          <h2 id="sec-execucoes" className="mt-1.5 text-2xl font-semibold tracking-tight text-ink">
            Execuções Recentes
          </h2>
          <p className="mt-1 text-xs text-ink-muted">
            Construído exclusivamente a partir de manifestos e agregados locais.
          </p>
        </div>

        <div className="w-full sm:w-52">
          <FilterSelect
            id="execution-status-filter"
            name="execution_status"
            label="Status"
            value={statusFilter}
            options={statuses}
            onChange={setStatusFilter}
            formatOption={statusDisplayName}
          />
        </div>
      </div>

      {/* Faixa Tipográfica de Totais */}
      <dl className="grid grid-cols-2 gap-6 border-y border-line-subtle py-5 sm:grid-cols-4">
        <TypographicMetric
          label="Execuções Registradas"
          value={formatUnknown(summary.registered_executions ?? summary.total_runs)}
          large
          mono
        />
        <TypographicMetric
          label="Avaliação Completa"
          value={formatUnknown(summary.evaluated_executions)}
          large
          mono
        />
        <TypographicMetric label="Última Avaliação" value={formatUnknown(summary.latest_evaluation)} mono />
        <TypographicMetric label="Estratégias" value={formatUnknown(summary.strategy_count)} large mono />
      </dl>

      <div className="overflow-x-auto rounded-lg border border-line bg-surface shadow-card">
        {visible.length ? (
          <table className="min-w-full border-collapse text-left text-xs font-mono-num">
            <thead>
              <tr className="border-b border-line-strong bg-elevated font-sans">
                <th className="py-3 pl-4 pr-4 font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
                  Data
                </th>
                <th className="px-4 py-3 font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
                  Modelo
                </th>
                <th className="px-4 py-3 font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
                  Status
                </th>
                <th className="px-4 py-3 font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
                  Linhas
                </th>
                <th className="px-4 py-3 font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
                  Avaliação
                </th>
                <th className="px-4 py-3 font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
                  Duplicidade
                </th>
                <th className="py-3 pl-4 pr-4 font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-secondary text-right">
                  Match treino
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-subtle">
              {visible.map((row, index) => (
                <tr
                  key={`${String(row.identifier ?? "exec")}-${String(row.created_at_utc ?? "")}-${index}`}
                  className="transition-colors hover:bg-surface-active/50"
                >
                  <td className="py-3.5 pl-4 pr-4 text-ink-secondary whitespace-nowrap">
                    {formatDate(row.created_at_utc as string | null | undefined)}
                  </td>
                  <td className="px-4 py-3.5 font-sans font-medium text-ink whitespace-nowrap">
                    {modelDisplayName(row.model)}
                  </td>
                  <td className="px-4 py-3.5 font-sans whitespace-nowrap">
                    <StatusBadge status={String(row.status ?? "")} label={statusDisplayName(row.status)} />
                  </td>
                  <td className="px-4 py-3.5 text-ink">{formatUnknown(row.rows)}</td>
                  <td className="px-4 py-3.5 font-sans text-ink-secondary">{evaluationStatus(row)}</td>
                  <td className="px-4 py-3.5 text-ink">
                    {formatRate(metricValue(row.duplicate_base_row_rate))}
                  </td>
                  <td className="py-3.5 pl-4 pr-4 text-right text-ink">
                    {formatRate(metricValue(row.exact_train_match_rate))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="p-4">
            <EmptyState title="Nenhuma execução disponível" text="Não há registros para os filtros atuais." />
          </div>
        )}
      </div>

      {filtered.length > visible.length ? (
        <Button variant="outline" size="sm" onClick={() => setShowMore(true)}>
          Ver Mais Execuções
        </Button>
      ) : null}
    </section>
  );
}

function AuditSection({ events }: { events: Array<Record<string, unknown>> }) {
  const sorted = [...events].sort((left, right) => eventRank(left) - eventRank(right));
  const last = events[0];
  const period = events.length
    ? `${formatDate(events[events.length - 1].timestamp_utc as string | null | undefined)} a ${formatDate(events[0].timestamp_utc as string | null | undefined)}`
    : "Não avaliado";

  return (
    <section className="border-t border-line-subtle pt-8">
      <details className="group">
        <summary className="flex cursor-pointer items-baseline justify-between py-2 text-ink hover:text-accent transition-colors">
          <span className="text-lg font-semibold">Ver Trilha de Auditoria</span>
          <span className="editorial-eyebrow font-mono-num">{events.length} eventos</span>
        </summary>

        <div className="mt-6 space-y-6">
          <dl className="grid grid-cols-1 gap-6 border-y border-line-subtle py-4 sm:grid-cols-3">
            <TypographicMetric label="Eventos registrados" value={events.length} mono />
            <TypographicMetric label="Último Evento" value={formatUnknown(last?.event_type ?? last?.event)} mono />
            <TypographicMetric label="Período Coberto" value={period} mono />
          </dl>

          <div className="divide-y divide-line-subtle">
            {sorted.slice(0, 30).map((event, index) => (
              <div
                key={`${String(event.event_type ?? event.event ?? "audit")}-${String(event.timestamp_utc ?? "")}-${index}`}
                className="py-3.5 text-xs"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <strong className="text-ink font-medium">{eventDescription(event)}</strong>
                  <span className="font-mono-num text-[11px] text-ink-muted">
                    {formatDate(event.timestamp_utc as string | null | undefined)}
                  </span>
                </div>
                <details className="mt-1.5">
                  <summary className="cursor-pointer font-mono text-[11px] text-accent hover:underline">
                    Detalhes Técnicos Sanitizados
                  </summary>
                  <pre className="mt-2 overflow-x-auto rounded bg-surface p-3 font-mono text-[11px] text-ink-secondary border border-line-subtle">
                    {formatEvidence(event)}
                  </pre>
                </details>
              </div>
            ))}
            {!events.length ? (
              <EmptyState title="Nenhum evento de auditoria" text="A trilha sanitizada ainda não possui eventos registrados." />
            ) : null}
          </div>
        </div>
      </details>
    </section>
  );
}

function GlossarySection({ terms }: { terms: Array<{ term: string; definition: string }> }) {
  return (
    <section className="border-t border-line-subtle pt-8">
      <details className="group">
        <summary className="flex cursor-pointer items-baseline justify-between py-2 text-ink hover:text-accent transition-colors">
          <span className="text-lg font-semibold">Abrir Glossário Completo</span>
          <span className="editorial-eyebrow font-mono-num">{terms.length} termos</span>
        </summary>

        <dl className="mt-6 grid grid-cols-1 gap-x-10 gap-y-6 border-t border-line-subtle pt-6 md:grid-cols-2">
          {terms.map((term) => (
            <div key={term.term}>
              <dt className="text-sm font-semibold text-ink">{term.term}</dt>
              <dd className="mt-1.5 text-sm leading-relaxed text-ink-secondary">{term.definition}</dd>
            </div>
          ))}
        </dl>
      </details>
    </section>
  );
}

function TypographicMetric({
  label,
  value,
  source,
  large = false,
  mono = false
}: {
  label: string;
  value: unknown;
  source?: string;
  large?: boolean;
  mono?: boolean;
}) {
  const technical = isTechnicalValue(label, value);
  return (
    <div className="min-w-0">
      <dt className="text-xs font-medium text-ink-muted">{label}</dt>
      <dd
        className={`mt-1 min-w-0 font-semibold text-ink ${
          large ? "text-2xl tracking-tight" : "text-sm"
        } ${mono ? "font-mono-num" : ""}`}
      >
        {technical ? (
          <TechnicalValue value={value} source={source} />
        ) : (
          <span className="break-words">{formatUnknown(value)}</span>
        )}
      </dd>
      {source && !technical ? (
        <p className="mt-1 text-[11px] font-mono text-ink-muted truncate">Fonte: {source}</p>
      ) : null}
    </div>
  );
}

function InlineRow({ label, value, mono = false }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-3 py-2">
      <dt className="text-ink-muted">{label}</dt>
      <dd className={`text-right font-medium text-ink ${mono ? "font-mono-num" : ""}`}>{value}</dd>
    </div>
  );
}

function Definition({ label, value, source }: { label: string; value: unknown; source?: string }) {
  const isBytesValue = label.toLowerCase().includes("tamanho") && typeof value === "number" && value > 1024;
  const displayValue = isBytesValue ? formatBytes(value) : formatUnknown(value);
  const technical = isTechnicalValue(label, value);

  return (
    <div className="min-w-0">
      <dt className="text-xs font-medium text-ink-muted">{label}</dt>
      <dd className="mt-1 min-w-0 font-medium text-ink text-xs leading-relaxed">
        {technical ? (
          <TechnicalValue value={value} source={source} />
        ) : (
          <>
            <span className="break-words">{displayValue}</span>
            {source ? <span className="mt-0.5 block font-mono text-[10px] text-ink-muted">Fonte: {source}</span> : null}
          </>
        )}
      </dd>
    </div>
  );
}

function IndicatorColumn({
  title,
  indicators,
  diagnostic = false,
  className = ""
}: {
  title: string;
  indicators: GovernanceIndicator[];
  diagnostic?: boolean;
  className?: string;
}) {
  return (
    <div className={`space-y-6 ${className}`}>
      <h3 className="editorial-eyebrow text-ink">{title}</h3>
      {indicators.length ? (
        <dl className="space-y-6">
          {indicators.map((indicator) => (
            <div key={indicatorKey(indicator)}>
              <dt className="text-xs text-ink-secondary">{indicatorLabel(indicator)}</dt>
              <dd className="mt-1 text-2xl font-semibold tracking-tight font-mono-num text-ink">
                {formatUnknown(indicator.value ?? indicator.valor)}
              </dd>
              <p className="mt-1 font-mono text-[10px] text-ink-muted break-words">
                Fonte: {formatUnknown(indicator.source ?? indicator.fonte)}
              </p>
              {diagnostic ? (
                <p className="mt-1.5 text-[11px] text-ink-muted leading-relaxed">
                  Métrica diagnóstica; sem limiar obrigatório configurado quando omitido pelo backend.
                </p>
              ) : null}
            </div>
          ))}
        </dl>
      ) : (
        <EmptyState
          title="Não avaliado"
          text="Esta execução não produziu métricas suficientes para este grupo."
          compact
        />
      )}
    </div>
  );
}

function StatusBadge({ status, label }: { status: string; label?: string }) {
  const mapped = statusTone(status);
  return (
    <Badge tone={mapped.tone} title={mapped.help} size="sm">
      {label ?? mapped.label}
    </Badge>
  );
}

function FilterSelect({
  label,
  value,
  options,
  onChange,
  formatOption = (option) => option,
  id = "filter-select",
  name = "filter_select"
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
  formatOption?: (value: string) => string;
  id?: string;
  name?: string;
}) {
  return (
    <label className="block" htmlFor={id}>
      <span className="editorial-eyebrow text-[10px] block mb-1">{label}</span>
      <div className="relative">
        <select
          id={id}
          name={name}
          className="w-full appearance-none rounded-md border border-line-strong bg-surface px-3 py-2 pr-8 text-xs text-ink shadow-subtle transition-colors hover:border-accent/60 focus-visible:border-focus focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
          value={value}
          onChange={(event) => onChange(event.target.value)}
        >
          <option value="todos">Todos</option>
          {options.map((option) => (
            <option key={option} value={option}>
              {formatOption(option)}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-ink-muted"
          aria-hidden="true"
        />
      </div>
    </label>
  );
}

function EmptyState({ title, text, compact = false }: { title: string; text: string; compact?: boolean }) {
  return (
    <div className={`border-l-2 border-l-line pl-4 ${compact ? "py-1" : "py-4"}`}>
      <p className="font-semibold text-sm text-ink">{title}</p>
      <p className="mt-1 text-xs text-ink-muted leading-relaxed">{text}</p>
    </div>
  );
}

function ErrorState() {
  return (
    <Callout tone="error" title="Não foi possível carregar a governança">
      As demais páginas continuam disponíveis. Tente novamente após verificar se a API consegue ler os artefatos agregados.
    </Callout>
  );
}

function GovernanceSkeleton() {
  return (
    <div className="space-y-8" aria-label="Carregando governança">
      <div className="h-12 animate-pulse rounded bg-surface/70" />
      <div className="grid gap-6 sm:grid-cols-3">
        <div className="h-24 animate-pulse rounded bg-surface/60" />
        <div className="h-24 animate-pulse rounded bg-surface/60" />
        <div className="h-24 animate-pulse rounded bg-surface/60" />
      </div>
      <div className="h-48 animate-pulse rounded bg-surface/60" />
    </div>
  );
}

function statusTone(status: string): { tone: BadgeTone; label: string; help: string } {
  const normalized = status.toLowerCase();
  if (normalized.includes("recommended_candidate")) {
    return { tone: "candidate", label: "Candidato Recomendado", help: "Candidato recomendado para avaliação técnica posterior." };
  }
  if (["not_approved", "production", "not_defined"].some((item) => normalized.includes(item))) {
    return { tone: "neutral", label: "Não aprovado / não definido", help: "Não há aprovação de produção registrada." };
  }
  if (["not_evaluated"].some((item) => normalized.includes(item))) {
    return { tone: "neutral", label: "Não avaliado", help: "Métrica ou decisão ausente." };
  }
  if (["approved", "aprovado", "success", "default"].some((item) => normalized.includes(item))) {
    return {
      tone: "approved",
      label: normalized.includes("default") ? "Padrão Geral" : "Aprovado",
      help: "Atendeu ao critério interno aplicável."
    };
  }
  if (["recommended", "recomend"].some((item) => normalized.includes(item))) {
    return { tone: "recommended", label: "Recomendado", help: "Recomendação técnica interna." };
  }
  if (["candidate", "candidato"].some((item) => normalized.includes(item))) {
    return { tone: "candidate", label: "Candidato", help: "Artefato ainda em avaliação." };
  }
  if (["experimental"].some((item) => normalized.includes(item))) {
    return { tone: "experimental", label: "Experimental", help: "Baseline ou uso metodológico controlado." };
  }
  if (["quarantined", "quarantine", "quarentena"].some((item) => normalized.includes(item))) {
    return {
      tone: "warning",
      label: "Quarentena",
      help: "Execução tecnicamente concluída com ressalvas ou métricas informativas."
    };
  }
  if (["rejected", "reprov"].some((item) => normalized.includes(item))) {
    return { tone: "error", label: "Reprovado", help: "Não atendeu a pelo menos um critério aplicável." };
  }
  if (["completed", "conclu"].some((item) => normalized.includes(item))) {
    return { tone: "approved", label: "Concluído", help: "Execução concluída." };
  }
  if (["failed", "falh"].some((item) => normalized.includes(item))) {
    return { tone: "error", label: "Falhou", help: "Execução não concluída." };
  }
  if (["running", "execu"].some((item) => normalized.includes(item))) {
    return { tone: "candidate", label: "Em Execução", help: "Execução em andamento." };
  }
  if (["queued", "fila"].some((item) => normalized.includes(item))) {
    return { tone: "neutral", label: "Na Fila", help: "Execução aguardando processamento." };
  }
  return { tone: "neutral", label: statusDisplayName(status), help: "Status informado pela API." };
}

function statusLabel(status: string): string {
  return statusTone(status).label;
}

function evidenceRoleLabel(role: string): string {
  if (role === "Modelo neural recomendado") return "Modelo Neural Recomendado";
  if (role === "Padrão geral") return "Padrão Geral";
  return role;
}

function matchesGroup(indicator: GovernanceIndicator, terms: string[]) {
  const haystack = `${indicatorLabel(indicator)} ${indicator.metric ?? ""}`.toLowerCase();
  return terms.some((term) => haystack.includes(term));
}

function uniqueOptions(rows: Array<Record<string, unknown>>, key: string): string[] {
  return Array.from(
    new Set(
      rows
        .map((row) => row[key])
        .filter((value) => value !== null && value !== undefined)
        .map(String)
    )
  ).sort();
}

function metricValue(value: unknown): number | { min: number; max: number } | null | undefined {
  if (typeof value === "number") return value;
  if (
    typeof value === "object" &&
    value !== null &&
    "min" in value &&
    "max" in value &&
    typeof (value as { min: unknown }).min === "number" &&
    typeof (value as { max: unknown }).max === "number"
  ) {
    return value as { min: number; max: number };
  }
  return value === null || value === undefined ? null : undefined;
}

function objectValue(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null ? (value as Record<string, unknown>) : {};
}

function formatCriterion(gate: GovernanceGate) {
  if (gate.operator && gate.threshold !== null && gate.threshold !== undefined) {
    return `${gate.operator} ${formatUnknown(gate.threshold)}`;
  }
  return gate.mandatory ? "Critério obrigatório registrado" : "Diagnóstico";
}

function formatEvidence(value: unknown): string {
  if (value === null || value === undefined) return "Não avaliado";
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") return formatUnknown(value);
  return JSON.stringify(value, null, 2);
}

function formatModelVersion(value: unknown): string {
  if (value === null || value === undefined || value === "") return "Não avaliado";
  const text = String(value).trim();
  return text.startsWith("v") || text.startsWith("V") ? text : `v${text}`;
}

function formatMetricMaybeBytes(value: unknown, model: Record<string, unknown>) {
  if (typeof value === "number") {
    return `${formatNumber(value, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} MB`;
  }
  if (isMetricRange(value)) {
    return `${formatNumber(value.min, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} a ${formatNumber(value.max, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} MB`;
  }
  const bytes = model.model_size_bytes;
  return typeof bytes === "number" ? formatBytes(bytes) : formatUnknown(value);
}

function formatTimelineValue(step: unknown, value: unknown): string {
  const normalized = String(step ?? "").toLowerCase();
  if (normalized.includes("decisão") || normalized.includes("status")) return statusDisplayName(value);
  return formatUnknown(value);
}

function indicatorLabel(indicator: GovernanceIndicator) {
  return String(indicator.indicator ?? indicator.indicador ?? "Indicador");
}

function indicatorKey(indicator: GovernanceIndicator) {
  return `${indicator.metric ?? indicator["métrica"] ?? indicatorLabel(indicator)}`;
}

function evaluationStatus(row: Record<string, unknown>) {
  if (row.duplicate_base_row_rate !== null && row.duplicate_base_row_rate !== undefined) return "Avaliada";
  if (row.exact_train_match_rate !== null && row.exact_train_match_rate !== undefined) return "Avaliada";
  return "Não avaliada";
}

function eventRank(event: Record<string, unknown>) {
  const name = String(event.event_type ?? event.event ?? "");
  const index = auditPriority.indexOf(name);
  return index === -1 ? auditPriority.length : index;
}

function eventDescription(event: Record<string, unknown>) {
  const name = String(event.event_type ?? event.event ?? "Evento");
  const descriptions: Record<string, string> = {
    generation_started: "Geração iniciada",
    generation_completed: "Geração concluída",
    generation_succeeded: "Geração concluída",
    model_selected: "Modelo selecionado",
    configuration_changed: "Configuração alterada",
    artifact_created: "Artefato criado",
    evaluation_completed: "Avaliação concluída",
    gate_passed: "Gate aprovado",
    gate_failed: "Gate reprovado",
    artifact_quarantined: "Artefato em quarentena",
    model_promoted: "Modelo promovido",
    model_demoted: "Modelo rebaixado",
    export_completed: "Exportação concluída",
    configuration_restored: "Configuração restaurada"
  };
  return descriptions[name] ?? name;
}
