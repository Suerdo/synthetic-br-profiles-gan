/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          '"Segoe UI"',
          "Roboto",
          "sans-serif"
        ],
        serif: [
          '"Newsreader"',
          "Georgia",
          "Cambria",
          '"Times New Roman"',
          "Times",
          "serif"
        ],
        mono: [
          '"JetBrains Mono"',
          '"Fira Code"',
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "Monaco",
          "Consolas",
          "monospace"
        ]
      },
      colors: {
        // Paleta Editorial Aço de Petróleo (Dark) & Light Editorial Teal (Light)
        canvas: "rgb(var(--rgb-canvas) / <alpha-value>)",
        header: "rgb(var(--rgb-header) / <alpha-value>)",
        surface: {
          DEFAULT: "rgb(var(--rgb-surface) / <alpha-value>)",
          alt: "rgb(var(--rgb-surface-alt) / <alpha-value>)",
          active: "rgb(var(--rgb-surface-active) / <alpha-value>)"
        },
        elevated: "rgb(var(--rgb-elevated) / <alpha-value>)",
        steel: "rgb(var(--rgb-steel) / <alpha-value>)",
        accent: {
          DEFAULT: "rgb(var(--rgb-accent) / <alpha-value>)",
          hover: "rgb(var(--rgb-accent-hover) / <alpha-value>)",
          active: "rgb(var(--rgb-accent-active) / <alpha-value>)",
          soft: "rgb(var(--rgb-accent-soft) / <alpha-value>)",
          ink: "rgb(var(--rgb-accent-ink) / <alpha-value>)"
        },
        ice: {
          DEFAULT: "rgb(var(--rgb-text-primary) / <alpha-value>)",
          hover: "rgb(var(--rgb-text-secondary) / <alpha-value>)",
          active: "rgb(var(--rgb-text-secondary) / <alpha-value>)"
        },
        ink: {
          DEFAULT: "rgb(var(--rgb-text-primary) / <alpha-value>)",
          secondary: "rgb(var(--rgb-text-secondary) / <alpha-value>)",
          muted: "rgb(var(--rgb-text-muted) / <alpha-value>)",
          inverse: "rgb(var(--rgb-text-inverse) / <alpha-value>)"
        },
        line: {
          subtle: "var(--color-border-subtle)",
          DEFAULT: "var(--color-border-default)",
          strong: "var(--color-border-strong)"
        },
        focus: "rgb(var(--rgb-focus) / <alpha-value>)",

        // Estados semânticos refinados para ambiente editorial escuro
        status: {
          approved: {
            bg: "var(--status-approved-bg)",
            border: "var(--status-approved-border)",
            text: "var(--status-approved-text)",
            dot: "var(--status-approved-dot)"
          },
          recommended: {
            bg: "var(--status-recommended-bg)",
            border: "var(--status-recommended-border)",
            text: "var(--status-recommended-text)",
            dot: "var(--status-recommended-dot)"
          },
          candidate: {
            bg: "var(--status-candidate-bg)",
            border: "var(--status-candidate-border)",
            text: "var(--status-candidate-text)",
            dot: "var(--status-candidate-dot)"
          },
          warning: {
            bg: "var(--status-warning-bg)",
            border: "var(--status-warning-border)",
            text: "var(--status-warning-text)",
            dot: "var(--status-warning-dot)"
          },
          error: {
            bg: "var(--status-error-bg)",
            border: "var(--status-error-border)",
            text: "var(--status-error-text)",
            dot: "var(--status-error-dot)"
          },
          legacy: {
            bg: "var(--status-legacy-bg)",
            border: "var(--status-legacy-border)",
            text: "var(--status-legacy-text)",
            dot: "var(--status-legacy-dot)"
          },
          neutral: {
            bg: "var(--status-neutral-bg)",
            border: "var(--status-neutral-border)",
            text: "var(--status-neutral-text)",
            dot: "var(--status-neutral-dot)"
          }
        },
        notice: {
          bg: "var(--notice-bg)",
          border: "var(--notice-border)",
          accent: "var(--notice-accent)",
          title: "var(--notice-title)",
          text: "var(--notice-text)",
          icon: "var(--notice-icon)"
        },

        // Aliases de retrocompatibilidade
        slateInk: "rgb(var(--rgb-text-primary) / <alpha-value>)",
        navy: "rgb(var(--rgb-elevated) / <alpha-value>)",
        blueAction: "rgb(var(--rgb-accent) / <alpha-value>)",
        panel: "rgb(var(--rgb-surface) / <alpha-value>)",
        app: "rgb(var(--rgb-canvas) / <alpha-value>)",
        borderSoft: "var(--color-border-default)",
        borderStrong: "var(--color-border-strong)"
      },
      boxShadow: {
        card: "var(--shadow-card)",
        panel: "var(--shadow-panel)",
        cardHover: "var(--shadow-card-hover)",
        subtle: "var(--shadow-subtle)",
        nav: "var(--shadow-nav)",
        cta: "var(--shadow-cta)",
        active: "var(--shadow-active)"
      },
      borderRadius: {
        sm: "4px",
        DEFAULT: "6px",
        md: "8px",
        lg: "10px",
        xl: "12px"
      }
    }
  },
  plugins: []
};
