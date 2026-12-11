import type { ReactNode, Ref } from "react";
import { FlameIcon, LightbulbIcon } from "@/components/ui/icons";
import { plural } from "@/lib/format";

interface QuizResultProps {
  score: number;
  total: number;
  /** Maior sequência de acertos seguidos. */
  bestStreak: number;
  /** Questões em que o aluno abriu a dica. */
  hintsUsed: number;
  /** O título recebe o foco quando o resultado aparece. */
  titleRef?: Ref<HTMLHeadingElement>;
  /** As ações (`ResultActions`). */
  children: ReactNode;
}

function feedback(percent: number): string {
  if (percent >= 80) return "Excelente! Você domina este conteúdo.";
  if (percent >= 60) return "Bom trabalho! Revise abaixo as questões que errou para fixar.";
  return "Continue firme: revise as explicações abaixo e tente de novo.";
}

export function QuizResult({
  score,
  total,
  bestStreak,
  hintsUsed,
  titleRef,
  children,
}: QuizResultProps) {
  const percent = Math.round((score / total) * 100);
  return (
    <section className="relative mt-8 overflow-clip rounded-3xl bg-night p-6 text-white motion-safe:animate-rise-in sm:p-8 dark:ring-1 dark:ring-white/10">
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
        <p className="mt-2 font-display text-6xl font-extrabold">
          {score}
          <span className="text-3xl text-white/60">/{total}</span>
        </p>
        <p className="mt-1 text-lg font-semibold text-energy">{percent}% de acertos</p>
        {(bestStreak >= 2 || hintsUsed > 0) && (
          <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-white/80">
            {bestStreak >= 2 && (
              <li className="flex items-center gap-1.5">
                <FlameIcon className="size-8 text-energy" />
                Maior sequência: {plural(bestStreak, "acerto seguido", "acertos seguidos")}
              </li>
            )}
            {hintsUsed > 0 && (
              <li className="flex items-center gap-1.5">
                <LightbulbIcon className="size-6 text-accent" />
                Dicas usadas: {hintsUsed}
              </li>
            )}
          </ul>
        )}
        <p className="mt-3 text-white/80">{feedback(percent)}</p>
        {children}
      </div>
    </section>
  );
}
