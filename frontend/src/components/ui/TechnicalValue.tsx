import { Check, Copy } from "lucide-react";
import { useState } from "react";

interface TechnicalValueProps {
  value: unknown;
  source?: string | null;
  className?: string;
  copyable?: boolean;
  maxLength?: number;
}

const TRIVIAL_WORDS = new Set([
  "sim",
  "não",
  "nao",
  "true",
  "false",
  "disponível",
  "não disponível",
  "aprovado",
  "reprovado",
  "quarentena",
  "experimental",
  "não avaliado"
]);

export function TechnicalValue({
  value,
  source,
  className = "",
  copyable = true,
  maxLength = 24
}: TechnicalValueProps) {
  const [copied, setCopied] = useState(false);
  const full = stringifyValue(value);
  const short = shortenMiddle(full, maxLength);
  const hasValue = full !== "Não avaliado";
  const isTrivial =
    typeof value === "string" &&
    (TRIVIAL_WORDS.has(value.trim().toLowerCase()) || /^\d+$/.test(value.trim()));
  const isCopyable = copyable && hasValue && !isTrivial;

  async function copyValue() {
    if (!hasValue || isTrivial) return;
    await navigator.clipboard?.writeText(full);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  return (
    <span className={`block min-w-0 ${className}`}>
      <span className="inline-flex max-w-full min-w-0 items-center gap-2">
        <code
          translate="no"
          className="min-w-0 truncate rounded border border-line-subtle bg-surface px-2 py-0.5 font-mono text-xs font-medium text-ink"
          title={full}
          aria-label={hasValue ? `Valor completo: ${full}` : undefined}
        >
          {short}
        </code>
        {isCopyable ? (
          <button
            type="button"
            className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded border border-line-subtle bg-transparent text-ink-muted transition-colors hover:border-accent hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
            onClick={copyValue}
            aria-label={`Copiar valor completo ${full}`}
            title="Copiar valor completo"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
        ) : null}
      </span>
      {source ? <span className="mt-1 block text-xs font-normal text-ink-muted">Fonte: {source}</span> : null}
    </span>
  );
}

export function isTechnicalValue(label: string, value: unknown): boolean {
  if (typeof value !== "string") return false;
  const str = value.trim();
  if (str.length === 0 || TRIVIAL_WORDS.has(str.toLowerCase()) || /^\d+$/.test(str)) {
    return false;
  }

  const isHashOrChecksum = /^[a-f0-9]{12,}$/i.test(str);
  const isArtifactOrPath =
    !/\s/.test(str) &&
    (str.includes("/") || str.includes("\\") || str.includes("-") || str.includes(".")) &&
    str.length >= 8;
  const isCommit = /^[a-f0-9]{6,40}$/i.test(str);

  const normalized = label.toLowerCase();
  const isTechnicalLabel =
    normalized.includes("checksum") ||
    normalized.includes("hash") ||
    normalized.includes("artefato") ||
    normalized.includes("benchmark") ||
    normalized.includes("commit") ||
    normalized.includes("identificador");

  if (isTechnicalLabel) {
    return isHashOrChecksum || isArtifactOrPath || isCommit || str.length >= 10;
  }

  return isHashOrChecksum || (isArtifactOrPath && str.length >= 24);
}

function stringifyValue(value: unknown): string {
  if (value === null || value === undefined || value === "") return "Não avaliado";
  if (Array.isArray(value)) return value.length ? value.map(stringifyValue).join(", ") : "Não avaliado";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

function shortenMiddle(value: string, maxLength: number): string {
  if (value.length <= maxLength) return value;
  const edge = Math.max(6, Math.floor((maxLength - 1) / 2));
  return `${value.slice(0, edge)}…${value.slice(-edge)}`;
}
