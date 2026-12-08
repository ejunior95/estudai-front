import { useRef, type ReactNode, type Ref } from "react";
import { CheckIcon, XIcon } from "@/components/ui/icons";
import { scrollBehavior } from "@/lib/motion";
import type { OptionId, QuizQuestion } from "@/types/quiz";

interface QuestionCardProps {
  number: number;
  total: number;
  question: QuizQuestion;
  /** A alternativa escolhida, se houver. */
  answer: OptionId | undefined;
  /** Simulado finalizado: mostra a correção mesmo sem resposta. */
  finished: boolean;
  onAnswer: (optionId: OptionId) => void;
}

type OptionState = "idle" | "correct" | "wrong" | "dimmed";

const OPTION_BASE =
  "flex w-full items-start gap-3 rounded-xl border p-3 text-left transition-colors";

const OPTION_STYLES: Record<OptionState, { box: string; letter: string }> = {
  idle: {
    box: "cursor-pointer border-ink/10 hover:border-primary-soft hover:bg-primary/5 active:scale-99",
    letter: "bg-ink/5 text-ink/70",
  },
  correct: {
    box: "border-emerald-500 bg-emerald-50 dark:bg-emerald-500/10",
    letter: "bg-emerald-500 text-white",
  },
  wrong: {
    box: "border-rose-500 bg-rose-50 dark:bg-rose-500/10",
    letter: "bg-rose-500 text-white",
  },
  dimmed: { box: "border-ink/10 opacity-60", letter: "bg-ink/5 text-ink/60" },
};

/**
 * Uma questão. Sem resposta, as alternativas são botões; ao escolher uma, a
 * questão trava e mostra a correção com a explicação.
 */
export function QuestionCard({
  number,
  total,
  question,
  answer,
  finished,
  onAnswer,
}: QuestionCardProps) {
  const feedbackRef = useRef<HTMLDivElement>(null);
  const revealed = answer !== undefined || finished;
  const titleId = `questao-${question.id}`;

  function stateOf(optionId: OptionId): OptionState {
    if (!revealed) return "idle";
    if (optionId === question.correctOptionId) return "correct";
    return optionId === answer ? "wrong" : "dimmed";
  }

  function choose(optionId: OptionId) {
    onAnswer(optionId);
    // O botão clicado some com a resposta: o foco vai para a correção, que
    // também entra na tela (no celular ela fica abaixo das alternativas).
    requestAnimationFrame(() => {
      const feedback = feedbackRef.current;
      if (!feedback) return;
      feedback.focus({ preventScroll: true });
      feedback.scrollIntoView({ block: "nearest", behavior: scrollBehavior() });
    });
  }

  return (
    <article
      aria-labelledby={titleId}
      className="rounded-2xl border border-ink/5 bg-card p-5 shadow-sm sm:p-6 dark:border-ink/10"
    >
      <h2
        id={titleId}
        tabIndex={-1}
        data-question-title
        className="flex items-start gap-3 rounded-lg text-lg leading-snug font-medium"
      >
        <span
          aria-hidden="true"
          className="flex size-14 shrink-0 items-center justify-center rounded-lg bg-night font-display text-2xl font-bold text-white"
        >
          {number}
        </span>
        <span className="pt-0.5">
          <span className="sr-only">
            Questão {number} de {total}:{" "}
          </span>
          {question.statement}
        </span>
      </h2>

      <ul className="mt-5 space-y-2">
        {question.options.map((option) => {
          const state = stateOf(option.id);
          const styles = OPTION_STYLES[state];
          const content = (
            <>
              <span
                className={`flex size-7 shrink-0 items-center justify-center rounded-lg text-sm font-semibold ${styles.letter}`}
              >
                {option.id}
              </span>
              <span className="flex-1 pt-0.5">
                {option.text}
                <span className="sr-only">{srLabel(state, option.id === answer)}</span>
              </span>
              {state === "correct" && (
                <CheckIcon className="mt-0.5 size-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
              )}
              {state === "wrong" && (
                <XIcon className="mt-0.5 size-5 shrink-0 text-rose-600 dark:text-rose-400" />
              )}
            </>
          );
          return (
            <li key={option.id}>
              {revealed ? (
                <div className={`${OPTION_BASE} ${styles.box}`}>{content}</div>
              ) : (
                <button
                  type="button"
                  onClick={() => choose(option.id)}
                  className={`${OPTION_BASE} ${styles.box}`}
                >
                  {content}
                </button>
              )}
            </li>
          );
        })}
      </ul>

      {revealed && <Feedback ref={feedbackRef} question={question} answer={answer} />}
    </article>
  );
}

function srLabel(state: OptionState, chosen: boolean): string {
  if (state === "correct") return chosen ? " (sua resposta, correta)" : " (resposta correta)";
  if (state === "wrong") return " (sua resposta, incorreta)";
  return "";
}

interface FeedbackProps {
  question: QuizQuestion;
  answer: OptionId | undefined;
  ref: Ref<HTMLDivElement>;
}

function Feedback({ question, answer, ref }: FeedbackProps) {
  const correct = answer === question.correctOptionId;
  let tone: string;
  let icon: ReactNode;
  let headline: string;
  if (correct) {
    tone = "bg-emerald-50 text-emerald-900 dark:bg-emerald-500/10 dark:text-emerald-100";
    icon = <CheckIcon className="mt-0.5 size-5 shrink-0" />;
    headline = "Você acertou!";
  } else if (answer) {
    tone = "bg-rose-50 text-rose-900 dark:bg-rose-500/10 dark:text-rose-100";
    icon = <XIcon className="mt-0.5 size-5 shrink-0" />;
    headline = `Não foi dessa vez. A correta é a ${question.correctOptionId}.`;
  } else {
    tone = "bg-energy/10 text-ink";
    icon = null;
    headline = `Sem resposta. A correta é a ${question.correctOptionId}.`;
  }

  return (
    <div
      ref={ref}
      tabIndex={-1}
      className={`mt-5 scroll-mb-28 rounded-xl p-4 motion-safe:animate-rise-in ${tone}`}
    >
      <p className="flex items-start gap-2 font-semibold">
        {icon}
        {headline}
      </p>
      <p className="mt-1.5 text-sm leading-relaxed">{question.explanation}</p>
    </div>
  );
}
