import type { ReactNode } from "react";
import { CheckIcon, FlameIcon, XIcon } from "@/components/ui/icons";
import type { OptionId, QuizQuestion } from "@/types/quiz";

interface QuizProgressProps {
  questions: QuizQuestion[];
  answers: ReadonlyMap<number, OptionId>;
  index: number;
  /** Acertos seguidos agora. */
  streak: number;
  onSelect: (index: number) => void;
}

type Status = "pending" | "correct" | "wrong";

const STATUS_LABELS: Record<Status, string> = {
  pending: "sem resposta",
  correct: "certa",
  wrong: "errada",
};

const SEGMENT_COLORS: Record<Status, string> = {
  pending: "bg-ink/10 group-hover:bg-ink/25",
  correct: "bg-emerald-500",
  wrong: "bg-rose-500",
};

/** Posição no carrossel, placar e um segmento por questão, que leva a ela. */
export function QuizProgress({ questions, answers, index, streak, onSelect }: QuizProgressProps) {
  const statuses = questions.map((question): Status => {
    const answer = answers.get(question.id);
    if (!answer) return "pending";
    return answer === question.correctOptionId ? "correct" : "wrong";
  });
  const correct = statuses.filter((status) => status === "correct").length;
  const wrong = statuses.filter((status) => status === "wrong").length;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <p className="font-display font-semibold">
          Questão {index + 1} <span className="text-ink/60">de {questions.length}</span>
        </p>
        <ul aria-label="Placar" className="flex items-center gap-2 text-sm font-semibold tabular-nums">
          <Stat
            label="Acertos"
            value={correct}
            icon={<CheckIcon className="size-8" />}
            className="bg-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-lg"
          />
          <Stat
            label="Erros"
            value={wrong}
            icon={<XIcon className="size-8" />}
            className="bg-rose-500/30 text-rose-700 dark:text-rose-300 text-lg"
          />
          <Stat
            label="Acertos seguidos"
            value={streak}
            icon={<FlameIcon className="size-8 text-energy" />}
            className="bg-energy/30 text-ink text-lg"
          />
        </ul>
      </div>

      <ol aria-label="Mapa das questões" className="mt-2 flex gap-1">
        {questions.map((question, position) => {
          const status = statuses[position];
          const current = position === index;
          return (
            <li key={question.id} className="flex-1">
              <button
                type="button"
                onClick={() => onSelect(position)}
                aria-label={`Questão ${position + 1}, ${STATUS_LABELS[status]}`}
                aria-current={current ? "step" : undefined}
                title={`Questão ${position + 1}`}
                className="group flex h-6 w-full cursor-pointer items-center rounded-sm"
              >
                <span
                  className={`block w-full rounded-full transition-all ${current ? "h-2.5" : "h-1.5"} ${
                    current && status === "pending" ? "bg-primary" : SEGMENT_COLORS[status]
                  }`}
                />
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

interface StatProps {
  label: string;
  value: number;
  icon: ReactNode;
  className: string;
}

function Stat({ label, value, icon, className }: StatProps) {
  return (
    <li title={label} className={`flex items-center gap-1 rounded-full px-2.5 py-1 ${className}`}>
      {icon}
      <span className="sr-only">{label}: </span>
      {value}
    </li>
  );
}
