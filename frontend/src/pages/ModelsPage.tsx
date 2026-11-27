import { useQuery } from "@tanstack/react-query";
import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Clock
} from "lucide-react";
import { useMemo, useState } from "react";

import { getModelArtifacts, getModels } from "../api";
import { Badge } from "../components/ui/Badge";
import { Callout } from "../components/ui/Callout";
import { TechnicalValue } from "../components/ui/TechnicalValue";
import type { ModelArtifact, ModelEntry, ModelName } from "../types/api";
import { formatBytes, formatDate, formatNumber, formatRate } from "../utils/format";
import { modelDisplayName, statusDisplayName, visibleArtifactWarning } from "../utils/labels";

const modelOrder: ModelName[] = ["programmatic", "ctgan", "simple_gan"];

const modelMeta: Record<
  ModelName,
  {
    index: string;
    architecture: string;
    paradigm: string;
  }
> = {
  programmatic: {
    index: "01",
    architecture: "Regras Determinísticas",
    paradigm: "Geração Direta"
  },
  ctgan: {
    index: "02",
    architecture: "Conditional Tabular GAN",
    paradigm: "Aprendizado Profundo"
  },
  simple_gan: {
    index: "03",
    architecture: "GAN Simples (Baseline)",
    paradigm: "GAN Acadêmico"
  }
};

export function ModelsPage() {
  const [selectedModel, setSelectedModel] = useState<ModelName>("programmatic");
  const models = useQuery({ queryKey: ["models"], queryFn: getModels, staleTime: 60_000 });
  const entries = useMemo(
    () =>
      modelOrder
        .map((name) => models.data?.models.find((model) => model.name === name))
        .filter(Boolean) as ModelEntry[],
    [models.data]
  );
  const selectedEntry = entries.find((entry) => entry.name === selectedModel) ?? entries[0];

  return (
    <div className="min-w-0 w-full space-y-12">
      {/* Cabeçalho Editorial Limpo (Sem rótulo "Catálogo Científico") */}
      <header className="grid grid-cols-1 gap-4 border-b border-line-subtle pb-8 lg:grid-cols-12 lg:items-end lg:gap-12">
        <div className="min-w-0 lg:col-span-5">
          <h1 className="editorial-display text-3xl sm:text-[46px]">Modelos</h1>
        </div>
        <div className="min-w-0 lg:col-span-7">
          <p className="editorial-lead text-base sm:text-[18px]">
            Comparativo técnico entre as estratégias determinísticas e modelos generativos neurais disponíveis para síntese tabular de perfis brasileiros, seus artefatos avaliados e restrições metodológicas.
          </p>
        </div>
      </header>

      {/* Estados de Carregamento / Erro */}
      {models.isLoading ? (
        <div className="flex items-center gap-3 py-8 text-sm text-ink-secondary">
          <Clock className="h-4 w-4 animate-pulse text-ink-muted" aria-hidden="true" />
          <span>Carregando modelos…</span>
        </div>
      ) : models.isError ? (
        <Callout tone="error" title="Erro ao carregar modelos">
          Não foi possível carregar os modelos disponíveis.
        </Callout>
      ) : entries.length === 0 ? (
        <p className="text-sm text-ink-secondary py-8">Nenhum modelo foi retornado pela API.</p>
      ) : null}

      {entries.length > 0 ? (
        <>
          {/* Índice Editorial Horizontal das Arquiteturas */}
          <section className="min-w-0" aria-label="Arquiteturas disponíveis">
            <nav
              className="grid grid-cols-1 gap-5 lg:grid-cols-3"
              aria-label="Seleção de modelo"
            >
              {entries.map((entry) => {
                const meta = modelMeta[entry.name];
                const badge = badgeForModel(entry);
                const isActive = entry.name === selectedModel;

                return (
                  <button
                    key={entry.name}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setSelectedModel(entry.name)}
                    className={`group flex min-w-0 w-full flex-col justify-between rounded-lg border px-4 py-5 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus ${
                      isActive
                        ? "border-accent border-t-2 border-t-accent bg-surface-active shadow-active"
                        : "border-line bg-surface shadow-card hover:border-line-strong hover:bg-elevated/60"
                    }`}
                  >
                    <div className="min-w-0 w-full">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="min-w-0 font-mono text-xs text-ink-muted">
                          {meta.index} · {meta.paradigm}
                        </span>
                        <Badge tone={badge.tone} size="sm" className="max-w-full">
                          {badge.label}
                        </Badge>
                      </div>

                      <h2 className="mt-3 break-words text-xl font-semibold tracking-tight text-ink">
                        {modelDisplayName(entry.name)}
                      </h2>
                      <p className="mt-1 break-words font-mono text-xs text-ink-muted">{meta.architecture}</p>
                      <p className="mt-3 break-words text-xs leading-relaxed text-ink-secondary line-clamp-2">
                        {entry.short_description}
                      </p>
                    </div>

                    <div className="mt-5 flex flex-wrap items-baseline justify-between gap-2 border-t border-line-subtle pt-3 font-mono-num text-[11px] text-ink-muted">
                      <span>{entry.available ? "Disponível" : "Indisponível"}</span>
                      <span className="text-ink">{formatNumber(entry.row_limit)} reg.</span>
                    </div>
                  </button>
                );
              })}
            </nav>
          </section>

          {/* Dossiê Técnico do Modelo Selecionado */}
          {selectedEntry ? <ModelMonograph entry={selectedEntry} /> : null}

          {/* Matriz Comparativa Aberta */}
          <section className="min-w-0 border-t border-line-subtle pt-10" aria-labelledby="sec-comparativo">
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-6">
              <div>
                <p className="editorial-eyebrow">Síntese Comparativa</p>
                <h2 id="sec-comparativo" className="mt-1.5 text-2xl font-semibold tracking-tight text-ink">
                  Diferenças Operacionais e de Arquitetura
                </h2>
              </div>
              <span className="editorial-eyebrow font-mono-num">{entries.length} modelos</span>
            </div>

            <div className="w-full max-w-full overflow-x-auto rounded-lg border border-line bg-surface shadow-card">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-line-strong bg-elevated">
                    <th className="py-3 pl-4 pr-4 font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
                      Dimensão
                    </th>
                    {entries.map((e) => (
                      <th
                        key={e.name}
                        className={`px-4 py-3 font-mono text-[11px] font-semibold uppercase tracking-wider ${
                          e.name === selectedModel ? "text-accent-ink bg-accent-soft/60" : "text-ink-secondary"
                        }`}
                      >
                        {modelDisplayName(e.name)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-line-subtle text-xs">
                  <CompareRow
                    label="Arquitetura"
                    entries={entries}
                    selectedModel={selectedModel}
                    render={(e) => modelMeta[e.name].architecture}
                  />
                  <CompareRow
                    label="Artefato neural salvo"
                    entries={entries}
                    selectedModel={selectedModel}
                    render={(e) => (e.requires_saved_artifact ? "Requerido" : "Não requerido")}
                  />
                  <CompareRow
                    label="Treinamento prévio"
                    entries={entries}
                    selectedModel={selectedModel}
                    render={(e) => (e.requires_training ? "Requerido" : "Não requerido")}
                  />
                  <CompareRow
                    label="Disponibilidade"
                    entries={entries}
                    selectedModel={selectedModel}
                    render={(e) => (e.available ? "Disponível" : "Indisponível")}
                    accentPositive={(e) => e.available}
                  />
                  <CompareRow
                    label="Classificação experimental"
                    entries={entries}
                    selectedModel={selectedModel}
                    render={(e) => (e.experimental ? "Sim (Experimental)" : "Não")}
                  />
                  <CompareRow
                    label="Limite operacional"
                    entries={entries}
                    selectedModel={selectedModel}
                    render={(e) => `${formatNumber(e.row_limit)} registros`}
                    mono
                  />
                </tbody>
              </table>
            </div>
          </section>
        </>
      ) : null}
    </div>
  );
}

function CompareRow({
  label,
  entries,
  selectedModel,
  render,
  mono = false,
  accentPositive
}: {
  label: string;
  entries: ModelEntry[];
  selectedModel: ModelName;
  render: (entry: ModelEntry) => string;
  mono?: boolean;
  accentPositive?: (entry: ModelEntry) => boolean;
}) {
  return (
    <tr className="transition-colors hover:bg-elevated/45">
      <td className="py-3.5 pl-4 pr-4 font-medium text-ink">{label}</td>
      {entries.map((entry) => {
        const isSelected = entry.name === selectedModel;
        const isPos = accentPositive ? accentPositive(entry) : false;
        return (
          <td
            key={entry.name}
            className={`px-4 py-3.5 ${isSelected ? "bg-surface-active/70 font-semibold text-ink" : "text-ink-secondary"} ${
              mono ? "font-mono-num" : ""
            } ${isPos ? "text-status-approved-text font-semibold" : ""}`}
          >
            {render(entry)}
          </td>
        );
      })}
    </tr>
  );
}

function ModelMonograph({ entry }: { entry: ModelEntry }) {
  const [showBenefits, setShowBenefits] = useState(false);
  const [showLimitations, setShowLimitations] = useState(false);
  const [showGovernance, setShowGovernance] = useState(false);

  const artifacts = useQuery({
    queryKey: ["artifacts", entry.name],
    queryFn: () => getModelArtifacts(entry.name),
    enabled: entry.requires_saved_artifact,
    staleTime: 60_000
  });

  const selectedArtifact =
    entry.recommended_artifact ??
    artifacts.data?.artifacts.find(
      (artifact) => artifact.artifact_id === artifacts.data?.recommended_artifact_id
    ) ??
    artifacts.data?.artifacts[0] ??
    null;

  const badge = badgeForModel(entry);
  const meta = modelMeta[entry.name];
  const recommendedText = formatRecommendedFor(entry.recommended_for, entry.recommended_use_cases);

  return (
    <article className="min-w-0 border-t border-line pt-10 space-y-10">
      {/* Cabeçalho do Dossiê do Modelo */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-5 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={badge.tone}>{badge.label}</Badge>
            {selectedArtifact?.recommended_for_neural_generation ? (
              <Badge tone="approved">Artefato Neural Recomendado</Badge>
            ) : null}
            {!entry.available ? <Badge tone="warning">Indisponível</Badge> : null}
          </div>

          <h2 className="text-3xl font-semibold tracking-tight text-ink">
            {modelDisplayName(entry.name)}
          </h2>

          <dl className="space-y-1.5 pt-2 text-xs font-mono text-ink-muted">
            <div>
              Arquitetura: <span className="text-ink-secondary">{meta.architecture}</span>
            </div>
            <div>
              Paradigma: <span className="text-ink-secondary">{meta.paradigm}</span>
            </div>
            <div className="font-mono-num">
              Limite operacional: <span className="text-ink">{formatNumber(entry.row_limit)} registros</span>
            </div>
            <div>
              Estado operacional:{" "}
              <span className={entry.available ? "text-status-approved-text" : "text-status-warning-text"}>
                {entry.available ? "Disponível" : "Indisponível"}
              </span>
            </div>
          </dl>

          {entry.availability_message ? (
            <Callout tone="warning">{entry.availability_message}</Callout>
          ) : null}
        </div>

        <div className="min-w-0 lg:col-span-7 space-y-5">
          <p className="editorial-lead break-words text-lg sm:text-[20px] text-ink">
            {entry.detailed_description}
          </p>

          {/* Indicado para — apresentado UMA única vez, sem duplicar lista + tags */}
          {recommendedText ? (
            <div className="border-t border-line-subtle pt-4 space-y-2">
              <h3 className="editorial-eyebrow">Indicado para</h3>
              <p className="break-words text-sm leading-relaxed text-ink-secondary">{recommendedText}</p>
            </div>
          ) : null}
        </div>
      </div>

      {/* Resumo Simples e Resumo Técnico com a MESMA voz tipográfica editorial */}
      <div className="grid grid-cols-1 gap-8 border-t border-line-subtle pt-8 md:grid-cols-2 md:gap-12">
        <div className="min-w-0">
          <h3 className="editorial-eyebrow mb-3">Resumo Simples</h3>
          <p className="break-words text-sm leading-relaxed text-ink-secondary">
            {entry.simple_summary || entry.summary || "Não avaliado."}
          </p>
        </div>
        <div className="min-w-0 md:border-l md:border-line-subtle md:pl-10">
          <h3 className="editorial-eyebrow mb-3">Resumo Técnico</h3>
          <p className="break-words text-sm leading-relaxed text-ink-secondary">
            {renderInlineTechnicalText(entry.technical_summary || "Não avaliado.")}
          </p>
        </div>
      </div>

      {/* Registro do Artefato Neural */}
      {entry.requires_saved_artifact ? (
        <ArtifactLedger
          model={entry.name}
          artifact={selectedArtifact}
          artifacts={artifacts.data?.artifacts ?? []}
          loading={artifacts.isLoading}
          error={artifacts.isError}
          emptyMessage={entry.availability_message}
        />
      ) : (
        <div className="border-t border-line-subtle pt-6">
          <p className="editorial-eyebrow mb-1.5">Dependência de Artefato</p>
          <p className="text-sm text-ink-secondary leading-relaxed max-w-3xl">
            Este modelo não depende de artefato neural salvo e permanece como padrão geral da plataforma para geração rápida, reprodutível e controlada por regras explícitas.
          </p>
        </div>
      )}

      {/* Apêndices Recolhíveis */}
      <div className="border-t border-line-subtle divide-y divide-line-subtle">
        <EditorialDisclosure
          title="Benefícios"
          count={entry.benefits.length}
          items={entry.benefits}
          open={showBenefits}
          onToggle={() => setShowBenefits((v) => !v)}
        />
        <EditorialDisclosure
          title="Limitações e Ressalvas"
          count={entry.limitations.length}
          items={entry.limitations}
          open={showLimitations}
          onToggle={() => setShowLimitations((v) => !v)}
        />
        <EditorialDisclosure
          title="Notas de Governança"
          count={entry.governance_notes.length}
          items={entry.governance_notes}
          open={showGovernance}
          onToggle={() => setShowGovernance((v) => !v)}
        />
      </div>
    </article>
  );
}

function EditorialDisclosure({
  title,
  count,
  items,
  open,
  onToggle
}: {
  title: string;
  count: number;
  items: string[];
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <div>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex w-full items-center justify-between py-4 text-left transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
      >
        <span className="flex items-baseline gap-3">
          <span className="text-base font-medium text-ink">{title}</span>
          <span className="font-mono-num text-xs text-ink-muted">{count}</span>
        </span>
        {open ? (
          <ChevronUp className="h-4 w-4 text-ink-muted" aria-hidden="true" />
        ) : (
          <ChevronDown className="h-4 w-4 text-ink-muted" aria-hidden="true" />
        )}
      </button>
      {open ? (
        <div className="pb-6 pl-0 sm:pl-4">
          {items.length > 0 ? (
            <ul className="space-y-2.5">
              {items.map((item) => (
                <li key={item} className="flex min-w-0 items-start gap-3 text-sm text-ink-secondary">
                  <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                  <span className="min-w-0 break-words leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-ink-muted">Não avaliado.</p>
          )}
        </div>
      ) : null}
    </div>
  );
}

function ArtifactLedger({
  model,
  artifact,
  artifacts,
  loading,
  error,
  emptyMessage
}: {
  model: ModelName;
  artifact: ModelArtifact | null;
  artifacts: ModelArtifact[];
  loading: boolean;
  error: boolean;
  emptyMessage: string | null;
}) {
  const [showOthers, setShowOthers] = useState(false);

  if (loading) {
    return (
      <div className="border-t border-line-subtle pt-8 flex items-center gap-2 text-sm text-ink-secondary">
        <Clock className="h-4 w-4 animate-pulse text-ink-muted" aria-hidden="true" />
        <span>Carregando artefatos válidos…</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="border-t border-line-subtle pt-8">
        <Callout tone="error">Não foi possível carregar os artefatos deste modelo.</Callout>
      </div>
    );
  }

  if (!artifact) {
    return (
      <div className="border-t border-line-subtle pt-8">
        <Callout tone="warning">
          {emptyMessage ?? `Nenhum artefato ${modelDisplayName(model)} válido encontrado.`}
        </Callout>
      </div>
    );
  }

  const warningText = visibleArtifactWarning(artifact.warning);

  return (
    <section className="min-w-0 border-t border-line-subtle pt-8 space-y-6">
      <div className="flex flex-wrap items-baseline justify-between gap-4">
        <div className="min-w-0">
          <p className="editorial-eyebrow">Registro de Artefato</p>
          <h3 className="mt-1 text-xl font-semibold text-ink">Artefato Selecionado</h3>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={artifact.approved ? "approved" : artifact.recommended ? "candidate" : "neutral"}>
            {statusDisplayName(artifact.status)}
          </Badge>
          {artifact.recommended_for_neural_generation ? (
            <Badge tone="approved" size="sm">
              Neural Recomendado
            </Badge>
          ) : null}
        </div>
      </div>

      {warningText ? (
        <Callout tone="warning">
          <AlertTriangle className="inline h-3.5 w-3.5 mr-1" aria-hidden="true" />
          {warningText}
        </Callout>
      ) : null}

      <div className="flex flex-wrap items-center gap-3 min-w-0 max-w-full">
        <span className="editorial-eyebrow text-[11px]">Identificador:</span>
        <TechnicalValue value={artifact.artifact_id} className="max-w-full" />
      </div>

      <dl className="grid grid-cols-1 gap-x-6 gap-y-5 rounded-lg border border-line bg-surface p-5 shadow-card sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        <LedgerStat label="Status" value={statusDisplayName(artifact.status)} />
        <LedgerStat label="Criado em" value={formatDate(artifact.created_at_utc)} mono />
        <LedgerStat label="Linhas de treino" value={formatNumber(artifact.train_rows)} mono />
        <LedgerStat
          label="Versões"
          value={`Voc v${artifact.vocabulary_version} · Renda v${artifact.income_model_version} · Geo v${artifact.geography_model_version}`}
          mono
        />
        <LedgerStat label="Duplicidade-base" value={formatRate(artifact.duplicate_base_row_rate)} mono />
        <LedgerStat label="Match treino" value={formatRate(artifact.exact_train_match_rate)} mono />
        <LedgerStat
          label="Realismo condicional"
          value={artifact.conditional_income_status ?? "Não avaliado"}
        />
        <LedgerStat label="Qualidade" value={artifact.quality_status ?? "Não avaliado"} />
        <LedgerStat label="Épocas" value={formatNumber(artifact.epochs)} mono />
        <LedgerStat label="Biblioteca" value={artifact.library ?? "Não avaliado"} />
        <LedgerStat label="Compatibilidade" value={artifact.compatibility} />
        <LedgerStat label="Tamanho" value={formatBytes(artifact.model_size_bytes)} mono />
      </dl>

      {artifacts.length > 1 ? (
        <div>
          <button
            type="button"
            onClick={() => setShowOthers((v) => !v)}
            aria-expanded={showOthers}
            className="flex w-full items-center justify-between py-2 text-left text-xs font-mono uppercase tracking-wider text-ink-secondary hover:text-accent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus rounded"
          >
            <span>Outros Artefatos Disponíveis ({artifacts.length - 1})</span>
            {showOthers ? (
              <ChevronUp className="h-4 w-4 text-ink-muted" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-4 w-4 text-ink-muted" aria-hidden="true" />
            )}
          </button>

          {showOthers ? (
            <div className="mt-3 divide-y divide-line-subtle border-t border-line-subtle">
              {artifacts
                .filter((a) => a.artifact_id !== artifact.artifact_id)
                .map((item) => (
                  <OtherArtifactRow key={item.artifact_id} artifact={item} />
                ))}
            </div>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}

function LedgerStat({ label, value, mono = false }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="min-w-0">
      <dt className="editorial-eyebrow text-[10px]">{label}</dt>
      <dd className={`mt-1 text-sm font-medium text-ink break-words ${mono ? "font-mono-num text-xs" : ""}`}>
        {value}
      </dd>
    </div>
  );
}

function OtherArtifactRow({ artifact }: { artifact: ModelArtifact }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div className="min-w-0 py-3.5 space-y-2">
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-3">
        <TechnicalValue value={artifact.artifact_id} className="max-w-full" />
        <div className="flex items-center gap-3">
          <Badge tone={artifact.approved ? "approved" : artifact.recommended ? "candidate" : "neutral"} size="sm">
            {statusDisplayName(artifact.status)}
          </Badge>
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
            className="font-mono text-[11px] text-accent hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus rounded"
          >
            {expanded ? "Recolher" : "Ver Detalhes"}
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-x-4 gap-y-1 font-mono text-[11px] text-ink-muted">
        <span>Criado em: {formatDate(artifact.created_at_utc)}</span>
        <span>Vocabulário v{artifact.vocabulary_version}</span>
        <span>Renda v{artifact.income_model_version}</span>
        <span>Geografia v{artifact.geography_model_version}</span>
      </div>

      {expanded ? (
        <dl className="mt-3 grid grid-cols-2 gap-4 border-l-2 border-l-line pl-4 py-1 sm:grid-cols-3">
          <LedgerStat label="Treino" value={formatNumber(artifact.train_rows)} mono />
          <LedgerStat label="Duplicidade-base" value={formatRate(artifact.duplicate_base_row_rate)} mono />
          <LedgerStat label="Match treino" value={formatRate(artifact.exact_train_match_rate)} mono />
        </dl>
      ) : null}
    </div>
  );
}

/**
 * Remove o prefixo redundante "Indicado para:" quando o título da seção já cumpre esse papel.
 */
function formatRecommendedFor(recommendedFor?: string | null, useCases?: string[]): string {
  const cleaned = (recommendedFor ?? "").trim().replace(/^indicado para:\s*/i, "");
  if (cleaned) return cleaned;
  if (useCases && useCases.length > 0) return useCases.join(", ");
  return "";
}

/**
 * Renderiza trechos entre crases (`ctgan`) em fonte monoespaçada pontual,
 * mantendo todo o restante do Resumo Técnico na mesma tipografia editorial do Resumo Simples.
 */
function renderInlineTechnicalText(text: string) {
  const parts = text.split(/(`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code
          key={idx}
          translate="no"
          className="break-words rounded border border-line-subtle bg-surface px-1.5 py-0.5 font-mono text-xs text-ink"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

function badgeForModel(entry: ModelEntry): {
  label: string;
  tone: "approved" | "recommended" | "experimental" | "neutral";
} {
  if (entry.name === "programmatic") return { label: "Padrão Geral", tone: "recommended" };
  if (entry.name === "simple_gan") return { label: "Experimental", tone: "experimental" };
  if (
    entry.recommended_artifact?.approved ||
    entry.recommended_artifact?.recommended_for_neural_generation
  ) {
    return { label: "Neural Recomendado", tone: "approved" };
  }
  return { label: "Artefato Neural", tone: "neutral" };
}
