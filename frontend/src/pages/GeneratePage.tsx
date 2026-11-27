import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  FileText,
  Loader2,
  RefreshCw
} from "lucide-react";

import {
  createGeneration,
  downloadDataset,
  downloadManifest,
  getColumns,
  getGeneration,
  getGenerationPreview,
  getHealth,
  getModelArtifacts,
  getModels
} from "../api";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { Callout } from "../components/ui/Callout";
import { isTechnicalValue, TechnicalValue } from "../components/ui/TechnicalValue";
import type { GenerationStatusResponse, ModelArtifact, ModelName, OutputFormat } from "../types/api";
import { formatNumber, safeFilename } from "../utils/format";
import {
  columnDisplayName,
  modelDisplayName,
  statusDisplayName,
  visibleArtifactWarning
} from "../utils/labels";

interface GeneratePageProps {
  sessionId: string;
}

const modelOrder: ModelName[] = ["programmatic", "ctgan", "simple_gan"];

const formats: Array<{ value: OutputFormat; label: string; extension: string; description: string }> = [
  { value: "csv", label: "CSV", extension: ".csv", description: "Planilhas, Python e ferramentas de análise tabular" },
  { value: "json", label: "JSON", extension: ".json", description: "APIs, integrações web e fluxos orientados a objetos" },
  { value: "parquet", label: "Parquet", extension: ".parquet", description: "Pipelines analíticos colunares com preservação de tipos" }
];

export function GeneratePage({ sessionId }: GeneratePageProps) {
  const health = useQuery({ queryKey: ["health"], queryFn: getHealth });
  const columns = useQuery({ queryKey: ["columns"], queryFn: getColumns });
  const models = useQuery({ queryKey: ["models"], queryFn: getModels });

  const [selectedModel, setSelectedModel] = useState<ModelName>("programmatic");
  const [selectedArtifactId, setSelectedArtifactId] = useState<string | null>(null);
  const [rows, setRows] = useState(1000);
  const [seed, setSeed] = useState(41);
  const [format, setFormat] = useState<OutputFormat>("csv");
  const [columnMode, setColumnMode] = useState<"preset" | "custom">("preset");
  const [preset, setPreset] = useState("completo");
  const [customColumns, setCustomColumns] = useState<string[]>([]);
  const [generationId, setGenerationId] = useState<string | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [showNoticeDetails, setShowNoticeDetails] = useState(false);

  const artifacts = useQuery({
    queryKey: ["artifacts", selectedModel],
    queryFn: () => getModelArtifacts(selectedModel),
    enabled: selectedModel !== "programmatic"
  });

  useEffect(() => {
    if (health.data) {
      setSelectedModel((current) => current ?? health.data.defaults.model);
      setRows((current) => current || health.data.defaults.rows);
      setSeed((current) => current || health.data.defaults.seed);
      setFormat((current) => current || health.data.defaults.format);
    }
  }, [health.data]);

  useEffect(() => {
    if (columns.data) {
      setPreset((current) => current || columns.data.default_preset);
      setCustomColumns((current) => (current.length > 0 ? current : columns.data.final_columns));
    }
  }, [columns.data]);

  useEffect(() => {
    if (selectedModel === "programmatic") {
      setSelectedArtifactId(null);
      return;
    }
    if (artifacts.data?.artifacts.length) {
      const recommended = artifacts.data.recommended_artifact_id;
      setSelectedArtifactId((current) => {
        if (current && artifacts.data.artifacts.some((artifact) => artifact.artifact_id === current)) {
          return current;
        }
        return recommended ?? artifacts.data.artifacts[0].artifact_id;
      });
    } else {
      setSelectedArtifactId(null);
    }
  }, [artifacts.data, selectedModel]);

  const modelMap = useMemo(() => {
    return new Map(models.data?.models.map((model) => [model.name, model]) ?? []);
  }, [models.data]);

  const selectedModelEntry = modelMap.get(selectedModel);
  const selectedArtifact =
    artifacts.data?.artifacts.find((artifact) => artifact.artifact_id === selectedArtifactId) ?? null;
  const selectedColumns =
    columnMode === "preset" ? columns.data?.presets.find((item) => item.name === preset)?.columns ?? [] : customColumns;

  const canGenerate =
    Boolean(columns.data && selectedModelEntry) &&
    rows >= 1 &&
    rows <= (selectedModelEntry?.row_limit ?? 0) &&
    selectedColumns.length > 0 &&
    (selectedModel === "programmatic" || Boolean(selectedArtifactId));

  const startGeneration = useMutation({
    mutationFn: () =>
      createGeneration(
        {
          model: selectedModel,
          artifact_id: selectedModel === "programmatic" ? null : selectedArtifactId,
          num_rows: rows,
          output_format: format,
          seed,
          selected_columns: columnMode === "custom" ? selectedColumns : null,
          column_preset: columnMode === "preset" ? preset : null
        },
        sessionId
      ),
    onSuccess: (response) => setGenerationId(response.generation_id)
  });

  const status = useQuery({
    queryKey: ["generation", generationId, sessionId],
    queryFn: () => getGeneration(generationId!, sessionId),
    enabled: Boolean(generationId),
    refetchInterval: (query) => {
      const data = query.state.data as GenerationStatusResponse | undefined;
      return data?.status === "completed" || data?.status === "failed" ? false : 1200;
    }
  });

  const preview = useQuery({
    queryKey: ["generation-preview", generationId, sessionId],
    queryFn: () => getGenerationPreview(generationId!, sessionId),
    enabled: Boolean(generationId && status.data?.status === "completed")
  });

  async function handleDownload(kind: "dataset" | "manifest") {
    if (!generationId) return;
    setDownloadError(null);
    try {
      const blob =
        kind === "dataset"
          ? await downloadDataset(generationId, sessionId)
          : await downloadManifest(generationId, sessionId);
      const extension = kind === "dataset" ? format : "manifest.json";
      const filename = safeFilename(`perfis-sinteticos-${selectedModel}-${rows}.${extension}`);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      link.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      setDownloadError(error instanceof Error ? error.message : "Falha ao baixar arquivo.");
    }
  }

  const isRunning =
    startGeneration.isPending || status.data?.status === "running" || status.data?.status === "queued";

  const quickRowOptions = Array.from(
    new Set([100, 500, selectedModelEntry?.row_limit ?? 1000].filter((val) => val <= (selectedModelEntry?.row_limit ?? 1000)))
  );

  const artifactWarning = visibleArtifactWarning(selectedArtifact?.warning);

  return (
    <div className="min-w-0 w-full space-y-10">
      {/* Cabeçalho Editorial Limpo e Integrado */}
      <header className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-end lg:gap-12">
        <div className="lg:col-span-6">
          <h1 className="editorial-display text-3xl sm:text-[44px]">
            Gerar Dados Sintéticos
          </h1>
        </div>

        <div className="lg:col-span-6">
          <p className="editorial-lead text-base sm:text-[18px]">
            Configure o modelo generativo, os parâmetros de reprodutibilidade e o esquema de exportação para gerar perfis sintéticos brasileiros prontos para uso técnico.
          </p>
        </div>
      </header>

      {/* Erro de API preservado */}
      {health.isError || models.isError || columns.isError ? (
        <Callout tone="error" title="Indisponibilidade parcial da API">
          Não foi possível carregar todas as configurações iniciais da API. Verifique se o serviço backend está acessível e tente recarregar a página.
        </Callout>
      ) : null}

      {/* Composição Editorial em Duas Regiões: Configuração (8 col) + Resumo Contextual (4 col) */}
      <div className="grid grid-cols-1 gap-12 border-t border-line-subtle pt-10 lg:grid-cols-12 items-start">
        {/* Coluna Principal de Configuração */}
        <div className="space-y-12 lg:col-span-8 min-w-0">
          {/* Região 01: Modelo Gerador */}
          <section aria-labelledby="sec-modelo">
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-6">
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-xs text-accent">01</span>
                <h2 id="sec-modelo" className="text-xl font-semibold tracking-tight text-ink">
                  Modelo Gerador
                </h2>
              </div>
              <span className="editorial-eyebrow">Arquitetura de amostragem</span>
            </div>

            <div className="grid gap-5 md:grid-cols-3">
              {modelOrder.map((modelName) => {
                const model = modelMap.get(modelName);
                const active = selectedModel === modelName;
                const badge = generationModelBadge(modelName, Boolean(model?.recommended_artifact));

                return (
                  <button
                    key={modelName}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedModel(modelName)}
                    className={`group flex min-w-0 w-full flex-col justify-between rounded-lg border p-4 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus ${
                      active
                        ? "border-accent border-t-2 border-t-accent bg-surface-active shadow-active"
                        : "border-line bg-surface shadow-card hover:border-line-strong hover:bg-elevated/60"
                    }`}
                  >
                    <div className="min-w-0 w-full">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <Badge tone={badge.tone} size="sm">
                          {badge.label}
                        </Badge>
                        {active ? (
                          <span className="h-2 w-2 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                        ) : null}
                      </div>

                      <h3 className="mt-3.5 break-words text-base font-semibold text-ink leading-snug">
                        {modelDisplayName(modelName)}
                      </h3>
                      <p className="mt-2 break-words text-xs text-ink-secondary leading-relaxed line-clamp-3">
                        {model?.short_description ?? "Carregando descrição…"}
                      </p>
                    </div>

                    <div className="mt-5 pt-3 border-t border-line-subtle flex flex-wrap items-baseline justify-between gap-2 text-[11px] font-mono-num">
                      <span className="text-ink-muted">Limite</span>
                      <span className="font-medium text-ink">{formatNumber(model?.row_limit)} reg.</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {selectedModelEntry?.availability_message ? (
              <div className="mt-5">
                <Callout tone="info">{selectedModelEntry.availability_message}</Callout>
              </div>
            ) : null}

            {/* Sub-região de Artefato Neural */}
            {selectedModel !== "programmatic" ? (
              <div className="mt-6 rounded-lg border border-line border-l-[3px] border-l-accent bg-surface p-5 shadow-card space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="editorial-eyebrow text-ink">
                    {selectedArtifact?.recommended_for_neural_generation
                      ? "Artefato Neural Recomendado"
                      : "Artefato Selecionado"}
                  </span>
                  {selectedArtifact ? (
                    <Badge
                      tone={statusDisplayName(selectedArtifact.status) === "Aprovado" ? "approved" : "candidate"}
                      size="sm"
                    >
                      {statusDisplayName(selectedArtifact.status)}
                    </Badge>
                  ) : null}
                </div>

                <div>
                  <label
                    className="block font-mono text-[11px] uppercase tracking-wider text-ink-muted"
                    htmlFor="artifact-select"
                  >
                    Alterar Artefato
                  </label>
                  <div className="mt-1.5 relative">
                    <select
                      id="artifact-select"
                      name="artifact_id"
                      className="w-full appearance-none rounded-md border border-line-strong bg-surface px-3 py-2.5 pr-9 text-xs font-mono text-ink shadow-subtle transition-colors hover:border-accent/60 focus-visible:border-focus focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus disabled:opacity-50"
                      value={selectedArtifactId ?? ""}
                      onChange={(event) => setSelectedArtifactId(event.target.value)}
                      disabled={!artifacts.data?.artifacts.length}
                    >
                      {artifacts.data?.artifacts.map((artifact) => (
                        <option key={artifact.artifact_id} value={artifact.artifact_id}>
                          {artifact.label}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted"
                      aria-hidden="true"
                    />
                  </div>
                </div>

                {selectedArtifact ? (
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1 text-xs">
                    <TechnicalValue value={selectedArtifact.artifact_id} />
                    <span className="font-mono text-[11px] text-ink-muted">
                      Vocabulário v{selectedArtifact.categorical_vocabulary_version} · Renda v
                      {selectedArtifact.income_model_version} · Geografia v
                      {selectedArtifact.geography_model_version}
                    </span>
                  </div>
                ) : null}

                {artifactWarning ? (
                  <p className="text-xs text-status-warning-text border-l-2 border-l-status-warning-dot pl-3">
                    {artifactWarning}
                  </p>
                ) : null}
              </div>
            ) : null}
          </section>

          {/* Região 02: Amostragem e Reprodutibilidade */}
          <section className="border-t border-line-subtle pt-10" aria-labelledby="sec-amostragem">
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-6">
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-xs text-accent">02</span>
                <h2 id="sec-amostragem" className="text-xl font-semibold tracking-tight text-ink">
                  Amostragem e Reprodutibilidade
                </h2>
              </div>
              <span className="editorial-eyebrow">Parâmetros de execução</span>
            </div>

            <div className="grid gap-8 sm:grid-cols-2">
              <div>
                <div className="flex items-baseline justify-between mb-2">
                  <label
                    className="font-mono text-[11px] uppercase tracking-wider text-ink-muted"
                    htmlFor="rows"
                  >
                    Quantidade de Registros
                  </label>
                  <span className="text-[11px] font-mono-num text-ink-muted">
                    Máx. {formatNumber(selectedModelEntry?.row_limit ?? 1000)}
                  </span>
                </div>
                <input
                  id="rows"
                  name="rows"
                  type="number"
                  inputMode="numeric"
                  autoComplete="off"
                  min={1}
                  max={selectedModelEntry?.row_limit ?? 1000}
                  value={rows}
                  onChange={(event) => setRows(Number(event.target.value))}
                  className="w-full rounded-md border border-line-strong bg-surface px-3.5 py-2.5 text-sm font-mono-num text-ink shadow-subtle transition-colors hover:border-accent/60 focus-visible:border-focus focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                />
                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  {quickRowOptions.map((presetRows) => (
                    <button
                      key={presetRows}
                      type="button"
                      onClick={() => setRows(presetRows)}
                      className={`rounded-md px-2.5 py-1 text-[11px] font-mono-num transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus ${
                        rows === presetRows
                          ? "bg-accent-soft text-accent-ink border border-accent font-semibold shadow-subtle"
                          : "bg-surface border border-line text-ink-secondary hover:border-line-strong hover:bg-elevated hover:text-ink"
                      }`}
                    >
                      {formatNumber(presetRows)}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-baseline justify-between mb-2">
                  <label
                    className="font-mono text-[11px] uppercase tracking-wider text-ink-muted"
                    htmlFor="seed"
                  >
                    Seed de Reprodutibilidade
                  </label>
                  <button
                    type="button"
                    onClick={() => setSeed(Math.floor(Math.random() * 99999) + 1)}
                    className="font-mono text-[11px] uppercase tracking-wider font-medium text-accent-ink hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus rounded"
                    title="Gerar seed aleatória"
                  >
                    Aleatória
                  </button>
                </div>
                <input
                  id="seed"
                  name="seed"
                  type="number"
                  inputMode="numeric"
                  autoComplete="off"
                  min={0}
                  value={seed}
                  onChange={(event) => setSeed(Number(event.target.value))}
                  className="w-full rounded-md border border-line-strong bg-surface px-3.5 py-2.5 text-sm font-mono-num text-ink shadow-subtle transition-colors hover:border-accent/60 focus-visible:border-focus focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                />
                <p className="mt-2.5 text-xs text-ink-muted leading-relaxed">
                  Controla a amostragem determinística sempre que suportado pelo backend selecionado.
                </p>
              </div>
            </div>
          </section>

          {/* Região 03: Esquema de Colunas */}
          <section className="border-t border-line-subtle pt-10" aria-labelledby="sec-colunas">
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-6">
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-xs text-accent">03</span>
                <h2 id="sec-colunas" className="text-xl font-semibold tracking-tight text-ink">
                  Colunas e Esquema de Dados
                </h2>
              </div>
              <span className="font-mono-num text-xs text-ink-muted">
                {selectedColumns.length} colunas selecionadas
              </span>
            </div>

            {/* Seletor de Preset em Linha Editorial */}
            <div className="flex flex-wrap items-center gap-2 border-b border-line-subtle pb-4">
              {columns.data?.presets.map((item) => {
                const isSelected = columnMode === "preset" && preset === item.name;
                return (
                  <button
                    key={item.name}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => {
                      setColumnMode("preset");
                      setPreset(item.name);
                    }}
                    className={`rounded-full px-3.5 py-1.5 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus ${
                      isSelected
                        ? "bg-accent-soft text-accent-ink border border-accent font-semibold shadow-subtle"
                        : "bg-surface border border-line text-ink-secondary font-medium hover:border-line-strong hover:bg-elevated hover:text-ink"
                    }`}
                  >
                    {presetLabel(item.name)}
                  </button>
                );
              })}
              <button
                type="button"
                aria-pressed={columnMode === "custom"}
                onClick={() => setColumnMode("custom")}
                className={`rounded-full px-3.5 py-1.5 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus ${
                  columnMode === "custom"
                    ? "bg-accent-soft text-accent-ink border border-accent font-semibold shadow-subtle"
                    : "bg-surface border border-line text-ink-secondary font-medium hover:border-line-strong hover:bg-elevated hover:text-ink"
                }`}
              >
                Personalizado
              </button>
            </div>

            {columnMode === "preset" ? (
              <div className="mt-4 flex flex-wrap gap-2">
                {selectedColumns.map((colName) => (
                  <span
                    key={colName}
                    className="inline-flex items-center rounded-md border border-line bg-surface px-2.5 py-1 text-xs font-medium text-ink shadow-subtle"
                  >
                    {columnDisplayName(colName)}
                  </span>
                ))}
              </div>
            ) : (
              <div className="mt-5 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono-num text-xs text-ink-secondary">
                    {customColumns.length} de {columns.data?.final_columns.length ?? 0} campos ativos
                  </span>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => setCustomColumns(columns.data?.final_columns ?? [])}
                      className="font-mono text-xs text-accent hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus rounded"
                    >
                      Selecionar Todas
                    </button>
                    <button
                      type="button"
                      onClick={() => setCustomColumns([])}
                      className="font-mono text-xs text-ink-muted hover:text-ink hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus rounded"
                    >
                      Limpar Seleção
                    </button>
                  </div>
                </div>

                <div className="grid gap-8 md:grid-cols-2">
                  {columns.data?.groups.map((group) => (
                    <fieldset key={group} className="border-t border-line-subtle pt-4">
                      <legend className="editorial-eyebrow pr-2">{group}</legend>
                      <div className="mt-3 space-y-2">
                        {columns.data.columns
                          .filter((column) => column.group === group)
                          .map((column) => (
                            <label
                              key={column.name}
                              htmlFor={`col-check-${column.name}`}
                              className="flex items-start gap-2.5 rounded-md py-1.5 px-2 -mx-2 hover:bg-surface/60 transition-colors cursor-pointer text-xs"
                            >
                              <input
                                id={`col-check-${column.name}`}
                                name={`column_${column.name}`}
                                type="checkbox"
                                className="mt-0.5 h-4 w-4 rounded border-line-strong bg-surface text-accent focus-visible:ring-2 focus-visible:ring-focus"
                                checked={customColumns.includes(column.name)}
                                onChange={(event) => {
                                  setCustomColumns((current) =>
                                    event.target.checked
                                      ? columns.data!.final_columns.filter((name) =>
                                          [...current, column.name].includes(name)
                                        )
                                      : current.filter((name) => name !== column.name)
                                  );
                                }}
                              />
                              <div className="min-w-0">
                                <div className="font-medium text-ink">
                                  {columnDisplayName(column.name, column.label)}
                                </div>
                                <div className="text-[11px] text-ink-muted leading-snug mt-0.5">
                                  {column.description}
                                </div>
                              </div>
                            </label>
                          ))}
                      </div>
                    </fieldset>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* Região 04: Formato de Exportação */}
          <section className="border-t border-line-subtle pt-10" aria-labelledby="sec-formato">
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-6">
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-xs text-accent">04</span>
                <h2 id="sec-formato" className="text-xl font-semibold tracking-tight text-ink">
                  Formato de Exportação
                </h2>
              </div>
              <span className="editorial-eyebrow">Serialização do arquivo</span>
            </div>

            <div className="grid gap-5 md:grid-cols-3">
              {formats.map((item) => {
                const active = format === item.value;
                return (
                  <button
                    key={item.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setFormat(item.value)}
                    className={`flex min-w-0 w-full flex-col justify-between rounded-lg border p-4 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus ${
                      active
                        ? "border-accent border-t-2 border-t-accent bg-surface-active shadow-active"
                        : "border-line bg-surface shadow-card hover:border-line-strong hover:bg-elevated/60"
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-base font-semibold text-ink">{item.label}</span>
                      <span translate="no" className="font-mono text-xs text-ink-muted">
                        {item.extension}
                      </span>
                    </div>
                    <p className="mt-2 text-xs text-ink-secondary leading-relaxed">{item.description}</p>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* Coluna Direita: Ficha Contextual de Especificação */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 min-w-0">
          <div className="rounded-xl border border-line bg-surface p-6 shadow-card space-y-6">
            <div className="flex items-center justify-between gap-2">
              <h3 className="editorial-eyebrow text-ink">Resumo da Geração</h3>
              <Badge tone={canGenerate ? "approved" : "warning"} size="sm">
                {canGenerate ? "Pronto" : "Ajustes"}
              </Badge>
            </div>

            <dl className="divide-y divide-line-subtle border-y border-line-subtle text-xs">
              <div className="flex items-baseline justify-between gap-3 py-3">
                <dt className="text-ink-muted">Modelo</dt>
                <dd className="font-semibold text-ink text-right">{modelDisplayName(selectedModel)}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-3 py-3">
                <dt className="text-ink-muted">Artefato</dt>
                <dd
                  translate="no"
                  className="font-mono text-ink-secondary text-[11px] truncate max-w-[190px] text-right"
                  title={selectedArtifact?.artifact_id ?? "Geração direta"}
                >
                  {selectedArtifact?.artifact_id ?? "Geração direta"}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-3 py-3">
                <dt className="text-ink-muted">Registros</dt>
                <dd className="font-mono-num text-sm font-semibold text-ink">{formatNumber(rows)}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-3 py-3">
                <dt className="text-ink-muted">Seed</dt>
                <dd className="font-mono-num text-ink-secondary">{formatNumber(seed)}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-3 py-3">
                <dt className="text-ink-muted">Colunas exportadas</dt>
                <dd className="font-mono-num font-semibold text-ink">{formatNumber(selectedColumns.length)}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-3 py-3">
                <dt className="text-ink-muted">Formato</dt>
                <dd className="font-mono font-semibold text-accent-ink">{format.toUpperCase()}</dd>
              </div>
            </dl>

            <div className="space-y-3" aria-live="polite">
              <Button
                variant="primary"
                size="lg"
                className="w-full py-3 text-sm font-semibold"
                disabled={!canGenerate || isRunning}
                onClick={() => startGeneration.mutate()}
              >
                {isRunning ? (
                  <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
                ) : (
                  <RefreshCw className="h-4 w-4 shrink-0" aria-hidden="true" />
                )}
                <span>Gerar Dados Sintéticos</span>
              </Button>

              {!canGenerate ? (
                <p className="text-xs text-status-warning-text border-l-2 border-l-status-warning-dot pl-3 py-0.5">
                  Revise modelo, artefato e colunas selecionadas.
                </p>
              ) : null}

              {isRunning ? (
                <div className="flex items-center gap-2 text-xs font-mono text-accent">
                  <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" aria-hidden="true" />
                  <span>Processando geração assíncrona…</span>
                </div>
              ) : null}

              {startGeneration.error ? (
                <p className="text-xs text-status-error-text border-l-2 border-l-status-error-dot pl-3 py-1">
                  {startGeneration.error.message}
                </p>
              ) : null}
            </div>

            <p className="text-[11px] leading-relaxed text-ink-muted">
              Sessão efêmera ativa. Os arquivos produzidos permanecem isolados nesta sessão e não são persistidos em repositórios remotos.
            </p>
          </div>
        </aside>
      </div>

      {/* Área de Resultados e Prévia */}
      {status.data ? (
        <ResultPanel
          generation={status.data}
          preview={preview.data}
          selectedArtifact={selectedArtifact}
          downloadError={downloadError}
          onDownloadDataset={() => handleDownload("dataset")}
          onDownloadManifest={() => handleDownload("manifest")}
        />
      ) : null}

      {/* Uso Responsável e Aviso Metodológico (Posição Discreta e Acessível no Rodapé do Fluxo) */}
      <section
        aria-labelledby="sec-uso-responsavel"
        className="rounded-lg border border-status-warning-border border-l-[3px] border-l-status-warning-dot bg-status-warning-bg/60 px-5 py-4 shadow-subtle"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div className="min-w-0 max-w-4xl">
            <h2
              id="sec-uso-responsavel"
              className="text-xs font-semibold uppercase tracking-wider font-mono text-status-warning-text"
            >
              Uso responsável e aviso metodológico
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-ink">
              Os dados gerados são sintéticos e não foram validados em bases oficiais. A validade estrutural de documentos não comprova pessoa real e o uso é vedado para fraude, autenticação ou identificação real.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowNoticeDetails((prev) => !prev)}
            aria-expanded={showNoticeDetails}
            className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-accent-ink hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus rounded shrink-0"
          >
            <span>{showNoticeDetails ? "Ocultar" : "Ver detalhes"}</span>
            {showNoticeDetails ? (
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
        </div>

        {showNoticeDetails ? (
          <div className="mt-4 max-w-4xl space-y-2.5 border-l-2 border-l-status-warning-border pl-4 text-xs leading-relaxed text-ink-secondary">
            <p>
              Os dados não devem ser utilizados para fraude, autenticação, identificação real ou acesso a serviços. A plataforma destina-se a desenvolvimento de software, testes funcionais, engenharia de requisitos, demonstrações técnicas, pesquisa acadêmica, treinamento de modelos de Inteligência Artificial e validação de pipelines de dados.
            </p>
            <p>
              Embora utilize técnicas de geração de dados sintéticos, a plataforma não oferece garantia absoluta de anonimização nem elimina completamente a possibilidade de coincidências estatísticas com informações reais.
            </p>
          </div>
        ) : null}
      </section>
    </div>
  );
}

function ResultPanel({
  generation,
  preview,
  selectedArtifact,
  downloadError,
  onDownloadDataset,
  onDownloadManifest
}: {
  generation: GenerationStatusResponse;
  preview?: { columns: string[]; rows: Array<Record<string, unknown>> };
  selectedArtifact: ModelArtifact | null;
  downloadError: string | null;
  onDownloadDataset: () => void;
  onDownloadManifest: () => void;
}) {
  const completed = generation.status === "completed";
  const resultBadge = resolveGenerationResultBadge(generation);

  return (
    <section className="border-t border-line pt-10 space-y-8" aria-live="polite">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="editorial-eyebrow">Resultado da Amostragem</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            {completed ? "Dados Gerados com Sucesso" : "Resultado da Geração"}
          </h2>
          <p className="mt-1 text-xs text-ink-muted">
            Status da execução: <strong className="text-ink">{statusDisplayName(generation.status)}</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {completed ? (
            <>
              <Badge tone={resultBadge.tone}>
                {resultBadge.showCheckIcon ? (
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                ) : null}
                {resultBadge.label}
              </Badge>
              <Button onClick={onDownloadDataset} variant="primary" size="sm">
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Baixar Dados ({generation.output_format.toUpperCase()})</span>
              </Button>
              <Button variant="secondary" size="sm" onClick={onDownloadManifest}>
                <FileText className="h-4 w-4" aria-hidden="true" />
                <span>Baixar Manifesto</span>
              </Button>
            </>
          ) : (
            <Badge tone={resultBadge.tone} dot={resultBadge.dot}>
              {resultBadge.label}
            </Badge>
          )}
        </div>
      </div>

      {generation.error ? <Callout tone="error">{generation.error.message}</Callout> : null}
      {downloadError ? <Callout tone="error">{downloadError}</Callout> : null}

      <dl className="grid grid-cols-2 gap-6 border-y border-line-subtle py-6 sm:grid-cols-3 lg:grid-cols-6">
        <SummaryStat label="Modelo" value={modelDisplayName(generation.model)} />
        <SummaryStat label="Artefato" value={selectedArtifact?.artifact_id ?? "Geração direta"} isMono />
        <SummaryStat label="Registros" value={formatNumber(generation.num_rows)} isMono />
        <SummaryStat label="Colunas" value={formatNumber(generation.exported_columns.length)} isMono />
        <SummaryStat label="Formato" value={generation.output_format.toUpperCase()} isMono />
        <SummaryStat
          label="Duração"
          value={generation.duration_seconds ? `${generation.duration_seconds.toFixed(2)} s` : "Em andamento"}
          isMono
        />
      </dl>

      {preview ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-base font-semibold text-ink">Prévia dos Dados Sintéticos</h3>
            <span className="editorial-eyebrow font-mono-num">
              {preview.rows.length} registros amostrados
            </span>
          </div>

          <div className="overflow-x-auto max-h-[420px] rounded-lg border border-line bg-surface shadow-card">
            <table className="min-w-full border-collapse text-left text-xs font-mono-num">
              <thead className="sticky top-0 z-10 bg-elevated border-b border-line-strong">
                <tr>
                  {preview.columns.map((column) => (
                    <th
                      key={column}
                      className="px-3.5 py-3 font-sans text-xs font-semibold text-ink whitespace-nowrap"
                    >
                      {columnDisplayName(column)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line-subtle">
                {preview.rows.map((row, index) => (
                  <tr key={index} className="transition-colors hover:bg-surface-active/55">
                    {preview.columns.map((column) => (
                      <td
                        key={column}
                        className="px-3.5 py-3 text-ink-secondary whitespace-nowrap"
                      >
                        {String(row[column] ?? "")}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}
    </section>
  );
}

function SummaryStat({ label, value, isMono = false }: { label: string; value: string; isMono?: boolean }) {
  const technical = isTechnicalValue(label, value);

  return (
    <div className="min-w-0">
      <dt className="editorial-eyebrow text-[10px]">{label}</dt>
      <dd className={`mt-1.5 min-w-0 font-semibold text-ink ${isMono ? "font-mono-num text-sm" : "text-sm"}`}>
        {technical ? (
          <TechnicalValue value={value} />
        ) : (
          <span className="truncate block" title={value}>
            {value}
          </span>
        )}
      </dd>
    </div>
  );
}

function resolveGenerationResultBadge(generation: GenerationStatusResponse): {
  label: string;
  tone: "approved" | "warning" | "error" | "candidate";
  showCheckIcon?: boolean;
  dot?: boolean;
} {
  if (generation.status === "failed") {
    return { label: "Falha", tone: "error" };
  }

  if (generation.status !== "completed") {
    return { label: "Em processamento", tone: "candidate", dot: true };
  }

  const validation = generation.validation ?? {};
  const qualityGates =
    typeof validation.quality_gates === "object" && validation.quality_gates !== null
      ? (validation.quality_gates as Record<string, unknown>)
      : null;

  const statusCandidates = [
    validation.quality_status,
    validation.evaluation_status,
    validation.approval_status,
    qualityGates?.status
  ]
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim().toLowerCase());

  if (
    validation.quarantined === true ||
    qualityGates?.quarantined === true ||
    statusCandidates.some((value) => value.includes("quarantin") || value.includes("quarentena"))
  ) {
    return { label: "Quarentena", tone: "warning" };
  }

  if (
    validation.quality_gates_passed === false ||
    qualityGates?.passed === false ||
    qualityGates?.approved === false ||
    statusCandidates.some((value) => value.includes("reject") || value.includes("reprov") || value.includes("fail"))
  ) {
    return { label: "Reprovado", tone: "error" };
  }

  const confirmedQualityApproval =
    validation.quality_gates_passed === true ||
    validation.approved === true ||
    qualityGates?.passed === true ||
    qualityGates?.approved === true ||
    statusCandidates.some((value) => value === "approved" || value === "aprovado");

  if (confirmedQualityApproval) {
    return { label: "Aprovado", tone: "approved", showCheckIcon: true };
  }

  return { label: "Concluído", tone: "approved", showCheckIcon: true };
}

function generationModelBadge(
  model: ModelName,
  hasRecommendedArtifact: boolean
): { label: string; tone: "approved" | "recommended" | "experimental" | "neutral" } {
  if (model === "programmatic") return { label: "Padrão Geral", tone: "recommended" };
  if (model === "simple_gan") return { label: "Experimental", tone: "experimental" };
  return hasRecommendedArtifact ? { label: "Neural Recomendado", tone: "approved" } : { label: "Artefato Neural", tone: "neutral" };
}

function presetLabel(name: string): string {
  const labels: Record<string, string> = {
    completo: "Completo",
    demografico: "Demográfico",
    contato: "Contato",
    documentos: "Documentos",
    minimo: "Mínimo"
  };
  return labels[name] ?? name;
}
