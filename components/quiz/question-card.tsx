import type { OptionId, QuizQuestion } from "@/types/quiz";

interface QuestionCardProps {
  number: number;
  question: QuizQuestion;
  selected: OptionId | undefined;
  /** Depois de finalizar: mostra a correta, a marcada e a explicação. */
  revealed: boolean;
  onSelect: (optionId: OptionId) => void;
}

type OptionState = "idle" | "selected" | "correct" | "wrong" | "dimmed";

const OPTION_STYLES: Record<OptionState, { box: string; letter: string }> = {
  idle: {
    box: "border-ink/10 hover:border-primary-soft hover:bg-primary/5",
    letter: "bg-ink/5 text-ink/70",
  },
  selected: {
    box: "border-primary bg-primary/5 ring-1 ring-primary",
    letter: "bg-primary text-white",
  },
  correct: {
    box: "border-emerald-500 bg-emerald-50",
    letter: "bg-emerald-500 text-white",
  },
  wrong: {
    box: "border-rose-500 bg-rose-50",
    letter: "bg-rose-500 text-white",
  },
  dimmed: { box: "border-ink/10 opacity-60", letter: "bg-ink/5 text-ink/60" },
};

export function QuestionCard({ number, question, selected, revealed, onSelect }: QuestionCardProps) {
  function stateOf(optionId: OptionId): OptionState {
    if (!revealed) return optionId === selected ? "selected" : "idle";
    if (optionId === question.correctOptionId) return "correct";
    return optionId === selected ? "wrong" : "dimmed";
  }

  return (
    <fieldset
      disabled={revealed}
      className="rounded-2xl border border-ink/5 bg-white p-5 shadow-sm sm:p-6"
    >
      <legend className="float-left flex w-full items-start gap-3 font-medium">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-ink font-display text-sm font-bold text-white">
          {number}
        </span>
        <span className="pt-1">{question.statement}</span>
      </legend>

      <div className="clear-both space-y-2 pt-4">
        {question.options.map((option) => {
          const state = stateOf(option.id);
          const styles = OPTION_STYLES[state];
          return (
            <label
              key={option.id}
              className={`flex items-start gap-3 rounded-xl border p-3 transition-colors has-focus-visible:ring-2 has-focus-visible:ring-primary ${styles.box} ${revealed ? "" : "cursor-pointer"}`}
            >
              <input
                type="radio"
                name={`questao-${question.id}`}
                value={option.id}
                checked={selected === option.id}
                onChange={() => onSelect(option.id)}
                className="sr-only"
              />
              <span
                className={`flex size-7 shrink-0 items-center justify-center rounded-lg text-sm font-semibold ${styles.letter}`}
              >
                {option.id}
              </span>
              <span className="pt-0.5">
                {option.text}
                {state === "correct" && <span className="sr-only"> (resposta correta)</span>}
                {state === "wrong" && <span className="sr-only"> (sua resposta, incorreta)</span>}
              </span>
            </label>
          );
        })}
      </div>

      {revealed && <Feedback question={question} selected={selected} />}
    </fieldset>
  );
}

function Feedback({ question, selected }: { question: QuizQuestion; selected: OptionId | undefined }) {
  const correct = selected === question.correctOptionId;
  const [tone, headline] = correct
    ? ["bg-emerald-50 text-emerald-900", "Você acertou!"]
    : selected
      ? ["bg-rose-50 text-rose-900", `Resposta correta: ${question.correctOptionId}`]
      : ["bg-energy/10 text-ink", `Sem resposta. A correta é a ${question.correctOptionId}.`];

  return (
    <div className={`mt-4 rounded-xl p-4 ${tone}`}>
      <p className="font-semibold">{headline}</p>
      <p className="mt-1 text-sm leading-relaxed opacity-90">{question.explanation}</p>
    </div>
  );
}
