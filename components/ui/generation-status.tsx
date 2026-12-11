import { buttonClass } from "@/components/ui/button";

/** Mensagens enquanto a IA trabalha, pelos segundos decorridos. */
const MESSAGES = {
  files: [
    { from: 0, text: "Enviando o material…" },
    { from: 3, text: "Lendo o seu material…" },
    { from: 8, text: "A IA está criando as questões…" },
    { from: 30, text: "Revisando alternativas e explicações…" },
    { from: 75, text: "Materiais grandes levam mais tempo. Falta pouco…" },
  ],
  topic: [
    { from: 0, text: "Avaliando o assunto…" },
    { from: 4, text: "A IA está criando as questões…" },
    { from: 30, text: "Revisando alternativas e explicações…" },
    { from: 75, text: "Simulados maiores levam mais tempo. Falta pouco…" },
  ],
} as const;

const TONES = {
  /** Sobre `card` ou `surface`. */
  default: {
    box: "bg-primary/5",
    spinner: "border-primary",
    elapsed: "text-ink/60",
    cancel: buttonClass(
      "secondary",
      "mt-3 w-full py-2 text-sm text-red-500 border-red-500 hover:border-red-500 hover:bg-red-500/5",
    ),
  },
  /** Sobre o fundo `night`. */
  inverted: {
    box: "bg-white/10 text-white",
    spinner: "border-white",
    elapsed: "text-white/70",
    cancel: buttonClass("outline-inverted", "mt-3 w-full py-2 text-sm"),
  },
} as const;

interface GenerationStatusProps {
  source: keyof typeof MESSAGES;
  /** Segundos desde o início. */
  elapsed: number;
  onCancel: () => void;
  tone?: keyof typeof TONES;
  className?: string;
}

/** Carregamento da geração: o que a IA está fazendo, o cronômetro e Cancelar. */
export function GenerationStatus({
  source,
  elapsed,
  onCancel,
  tone = "default",
  className = "",
}: GenerationStatusProps) {
  const styles = TONES[tone];
  const steps = MESSAGES[source];
  // Com um valor inesperado (negativo), fica a primeira mensagem.
  const message = (steps.findLast((step) => elapsed >= step.from) ?? steps[0]).text;
  return (
    <div className={`rounded-2xl p-4 ${styles.box} ${className}`}>
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className={`size-5 shrink-0 animate-spin rounded-full border-2 border-t-transparent ${styles.spinner}`}
        />
        {/* Só a mensagem é anunciada: o cronômetro muda a cada segundo. */}
        <p role="status" className="flex-1 text-sm font-medium">
          {message}
        </p>
        <span aria-hidden="true" className={`text-sm tabular-nums ${styles.elapsed}`}>
          {elapsed}s
        </span>
      </div>
      <button type="button" onClick={onCancel} className={styles.cancel}>
        Cancelar
      </button>
    </div>
  );
}
