import { Fragment, useRef, useState, type KeyboardEvent, type ReactNode, type Ref } from "react";
import { BookIcon, CheckIcon, LightbulbIcon, XIcon } from "@/components/ui/icons";
import { splitStatement } from "@/lib/key-terms";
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
  /** O aluno abriu a dica desta questão. */
  hintShown: boolean;
  onAnswer: (optionId: OptionId) => void;
  onShowHint: () => void;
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
 * Depois de abrir ou fechar o painel de um termo, os toques nas alternativas
 * são ignorados por este tempo. Fechar sobe as alternativas para o lugar do
 * botão de fechar, e o segundo toque de um duplo toque cairia numa delas, que
 * trava a resposta.
 */
const PANEL_TAP_GUARD_MS = 500;

/**
 * O termo-chave no enunciado. É um botão, que não quebra linha no meio do
 * texto: por isso o back limita o tamanho do termo. `primary` marca o termo, e
 * `accent` fica com a dica.
 */
const TERM_BUTTON =
  "-mx-0.5 cursor-pointer rounded-md bg-primary/10 px-0.5 text-left underline decoration-primary decoration-dotted decoration-2 underline-offset-4 transition-colors hover:bg-primary/20 aria-expanded:bg-primary/20 aria-expanded:decoration-solid dark:decoration-primary-soft";

/**
 * Uma questão. Sem resposta, as alternativas são botões; ao escolher uma, a
 * questão trava e mostra a correção com a explicação. Antes disso, o aluno
 * pode abrir a dica, que fica aberta dali em diante. Os termos-chave do
 * enunciado abrem a explicação num painel entre o enunciado e as alternativas,
 * antes e depois da resposta.
 */
export function QuestionCard({
  number,
  total,
  question,
  answer,
  finished,
  hintShown,
  onAnswer,
  onShowHint,
}: QuestionCardProps) {
  const feedbackRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const revealed = answer !== undefined || finished;
  const titleId = `questao-${question.id}`;

  // O termo aberto, pelo texto (cada um aparece uma vez no enunciado). O cartão
  // remonta a cada questão, então o painel fecha sozinho ao trocar de questão.
  const [openTermText, setOpenTermText] = useState<string | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const openerRef = useRef<HTMLButtonElement | null>(null);
  // Quando o painel abriu ou fechou, pelo `timeStamp` do evento (o React Compiler
  // não aceita `performance.now()` aqui, e o do evento está na mesma escala).
  const panelChangedAt = useRef(-Infinity);
  const parts = splitStatement(question.statement, question.keyTerms);
  const openTerm = parts.find((part) => part.keyTerm?.term === openTermText)?.keyTerm;
  const panelId = `explicacao-${question.id}`;

  function stateOf(optionId: OptionId): OptionState {
    if (!revealed) return "idle";
    if (optionId === question.correctOptionId) return "correct";
    return optionId === answer ? "wrong" : "dimmed";
  }

  function choose(optionId: OptionId, timeStamp: number) {
    if (timeStamp - panelChangedAt.current < PANEL_TAP_GUARD_MS) return;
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

  function showHint() {
    onShowHint();
    // O botão dá lugar à dica: o foco vai para ela, que o leitor de tela lê,
    // e ela entra na tela, como a correção.
    requestAnimationFrame(() => {
      const hint = hintRef.current;
      if (!hint) return;
      hint.focus({ preventScroll: true });
      hint.scrollIntoView({ block: "nearest", behavior: scrollBehavior() });
    });
  }

  function toggleTerm(term: string, button: HTMLButtonElement, timeStamp: number) {
    panelChangedAt.current = timeStamp;
    if (openTermText === term) {
      setOpenTermText(null);
      return;
    }
    openerRef.current = button;
    setOpenTermText(term);
    // O foco fica no termo, que continua na tela. O painel só entra na tela:
    // no celular ele pode ficar atrás da barra de baixo.
    requestAnimationFrame(() => {
      panelRef.current?.scrollIntoView({ block: "nearest", behavior: scrollBehavior() });
    });
  }

  function closePanel(timeStamp: number) {
    panelChangedAt.current = timeStamp;
    // O botão de fechar some com o painel: o foco volta ao termo que o abriu.
    if (panelRef.current?.contains(document.activeElement)) {
      openerRef.current?.focus({ preventScroll: true });
    }
    setOpenTermText(null);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key !== "Escape" || openTermText === null) return;
    event.preventDefault();
    closePanel(event.timeStamp);
  }

  return (
    <article
      aria-labelledby={titleId}
      onKeyDown={handleKeyDown}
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
          {parts.map((part, partIndex) => {
            const { keyTerm } = part;
            if (!keyTerm) return <Fragment key={partIndex}>{part.text}</Fragment>;
            return (
              <button
                key={partIndex}
                type="button"
                aria-expanded={openTermText === keyTerm.term}
                aria-controls={panelId}
                onClick={(event) =>
                  toggleTerm(keyTerm.term, event.currentTarget, event.timeStamp)
                }
                className={TERM_BUTTON}
              >
                {part.text}
              </button>
            );
          })}
        </span>
      </h2>

      {/* Sempre montado, para o aria-controls apontar para algo que existe e o
          role="status" anunciar a explicação sem tirar o foco do termo. Fica
          fora do <h2>: lá, o texto entraria no nome do <article>. */}
      <div
        ref={panelRef}
        id={panelId}
        className={
          openTerm
            ? "mt-4 flex scroll-mb-28 items-start gap-2 rounded-xl border border-primary/25 bg-primary/10 p-4 motion-safe:animate-rise-in"
            : "scroll-mb-28"
        }
      >
        <div role="status" className="min-w-0 flex-1">
          {openTerm && (
            <>
              <p className="flex items-center gap-2 font-semibold">
                <BookIcon className="size-5 shrink-0 text-primary dark:text-primary-soft" />
                {openTerm.term}
              </p>
              <p className="mt-1.5 text-sm leading-relaxed">{openTerm.definition}</p>
            </>
          )}
        </div>
        {openTerm && (
          <button
            type="button"
            onClick={(event) => closePanel(event.timeStamp)}
            aria-label="Fechar explicação"
            className="-mt-1 -mr-1 shrink-0 cursor-pointer rounded-lg p-1.5 text-ink/60 transition-colors hover:bg-primary/10 hover:text-ink"
          >
            <XIcon className="size-5" />
          </button>
        )}
      </div>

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
                  onClick={(event) => choose(option.id, event.timeStamp)}
                  className={`${OPTION_BASE} ${styles.box}`}
                >
                  {content}
                </button>
              )}
            </li>
          );
        })}
      </ul>

      {question.hint &&
        (hintShown ? (
          <div
            ref={hintRef}
            tabIndex={-1}
            className="mt-5 flex scroll-mb-28 items-start gap-3 rounded-xl border border-accent/30 bg-accent/10 p-4 motion-safe:animate-rise-in"
          >
            <LightbulbIcon className="mt-0.5 size-5 shrink-0 text-accent" />
            <p className="text-sm leading-relaxed">
              <span className="font-semibold">Dica: </span>
              {question.hint}
            </p>
          </div>
        ) : (
          !revealed && (
            <button
              type="button"
              onClick={showHint}
              className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-ink/70 transition-colors hover:bg-accent/10 hover:text-ink"
            >
              <LightbulbIcon className="size-5 text-accent" />
              Ver dica
            </button>
          )
        ))}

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
