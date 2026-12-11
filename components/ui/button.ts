// O Tailwind 4 tirou a mãozinha dos botões: `cursor-pointer` volta com ela.
const BASE =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl px-5 py-3 font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50";

const VARIANTS = {
  primary: "bg-primary text-white shadow-md shadow-primary/25 hover:bg-primary-strong",
  secondary:
    "border border-ink/10 bg-card text-ink hover:border-primary-soft hover:bg-primary/5 disabled:hover:border-ink/10 disabled:hover:bg-card",
  ghost: "text-ink/70 hover:bg-ink/5 hover:text-ink",
  /** Sobre fundo `night`: branco nos dois temas. */
  inverted: "bg-white text-night hover:bg-white/85",
  /** Sobre fundo `night`, para as ações secundárias. */
  "outline-inverted": "border border-white/30 text-white hover:border-white/60 hover:bg-white/10",
} as const;

export type ButtonVariant = keyof typeof VARIANTS;

/** Classes de botão, para `<button>` e `<Link>`. */
export function buttonClass(variant: ButtonVariant = "primary", className = ""): string {
  return `${BASE} ${VARIANTS[variant]} ${className}`.trim();
}
