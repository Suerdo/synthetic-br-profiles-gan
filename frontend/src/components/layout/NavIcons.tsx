interface NavIconProps {
  className?: string;
}

/**
 * Gerar Dados — registros estruturados sendo sintetizados em esquema tabular.
 */
export function GenerateNavIcon({ className = "h-[18px] w-[18px] shrink-0" }: NavIconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="2.75"
        y="3.25"
        width="14.5"
        height="13.5"
        rx="2.5"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path d="M2.75 7.5H17.25" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M5.75 10.75H10.5M5.75 13.75H9.25"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M13.5 10.75V14.25M11.75 12.5H15.25"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Modelos — arquitetura de nós conectados representando estratégias generativas.
 */
export function ModelsNavIcon({ className = "h-[18px] w-[18px] shrink-0" }: NavIconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="4.75" cy="10" r="2.1" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="15" cy="5.5" r="2.1" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="15" cy="14.5" r="2.1" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M6.7 9.15L13.05 6.35M6.7 10.85L13.05 13.65M15 7.6V12.4"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Governança — escudo geométrico minimalista de verificação e rastreabilidade.
 */
export function GovernanceNavIcon({ className = "h-[18px] w-[18px] shrink-0" }: NavIconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M10 2.75L16 5.1V9.8C16 13.55 13.45 16.05 10 17.25C6.55 16.05 4 13.55 4 9.8V5.1L10 2.75Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7.4 10.1L9.2 11.9L12.8 8.2"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
