import Link from "next/link";
import type { Ref } from "react";
import { buttonClass } from "@/components/ui/button";
import { FlameIcon } from "@/components/ui/icons";
import { plural } from "@/lib/format";

interface QuizResultProps {
  score: number;
  total: number;
  /** Maior sequência de acertos seguidos. */
  bestStreak: number;
  onRetry: () => void;
  /** O título recebe o foco quando o resultado aparece. */
  titleRef?: Ref<HTMLHeadingElement>;
}

function feedback(percent: number): string {
  if (percent >= 80) return "Excelente! Você domina este conteúdo.";
  if (percent >= 60) return "Bom trabalho! Revise abaixo as questões que errou para fixar.";
  return "Continue firme: revise as explicações abaixo e tente de novo.";
}

export function QuizResult({ score, total, bestStreak, onRetry, titleRef }: QuizResultProps) {
  const percent = Math.round((score / total) * 100);
  return (
    <section className="relative mt-8 overflow-hidden rounded-3xl bg-night p-6 text-white motion-safe:animate-rise-in sm:p-8 dark:ring-1 dark:ring-white/10">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 -right-10 size-56 rounded-full bg-primary/40 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-20 -left-10 size-48 rounded-full bg-energy/25 blur-3xl"
      />
      <div className="relative">
        <h2
          ref={titleRef}
          tabIndex={-1}
          className="rounded-sm text-sm font-semibold tracking-wide text-primary-soft uppercase"
        >
          Resultado
        </h2>
        <p className="mt-2 font-display text-5xl font-extrabold">
          {score}
          <span className="text-2xl text-white/60">/{total}</span>
        </p>
        <p className="mt-1 text-lg font-semibold text-energy">{percent}% de acertos</p>
        {bestStreak >= 2 && (
          <p className="mt-2 flex items-center gap-1.5 text-sm text-white/80">
            <FlameIcon className="size-4 text-energy" />
            Maior sequência: {plural(bestStreak, "acerto seguido", "acertos seguidos")}
          </p>
        )}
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
