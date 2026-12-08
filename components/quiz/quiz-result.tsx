import Link from "next/link";
import { buttonClass } from "@/components/ui/button";

interface QuizResultProps {
  score: number;
  total: number;
  onRetry: () => void;
}

function feedback(percent: number): string {
  if (percent >= 80) return "Excelente! Você domina este conteúdo.";
  if (percent >= 60) return "Bom trabalho! Revise as questões que errou para fixar.";
  return "Continue firme: leia as explicações abaixo e tente de novo.";
}

export function QuizResult({ score, total, onRetry }: QuizResultProps) {
  const percent = Math.round((score / total) * 100);
  return (
    <section
      aria-live="polite"
      className="relative mt-8 overflow-hidden rounded-3xl bg-ink p-6 text-white sm:p-8"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 -right-10 size-56 rounded-full bg-primary/40 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-20 -left-10 size-48 rounded-full bg-energy/25 blur-3xl"
      />
      <div className="relative">
        <p className="text-sm font-semibold tracking-wide text-primary-soft uppercase">Resultado</p>
        <p className="mt-2 font-display text-5xl font-extrabold">
          {score}
          <span className="text-2xl text-white/60">/{total}</span>
        </p>
        <p className="mt-1 text-lg font-semibold text-energy">{percent}% de acertos</p>
        <p className="mt-3 text-white/80">{feedback(percent)}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" onClick={onRetry} className={buttonClass("inverted")}>
            Refazer simulado
          </button>
          <Link href="/" className={buttonClass("primary")}>
            Novo simulado
          </Link>
        </div>
      </div>
    </section>
  );
}
