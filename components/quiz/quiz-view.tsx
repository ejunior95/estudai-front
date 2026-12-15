"use client";

import Image from "next/image";
import Link from "next/link";
import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type PointerEvent,
  type RefObject,
} from "react";
import { QuestionCard } from "@/components/quiz/question-card";
import { QuizProgress } from "@/components/quiz/quiz-progress";
import { QuizResult } from "@/components/quiz/quiz-result";
import { ResultActions } from "@/components/quiz/result-actions";
import { StreakCelebration, type Celebration } from "@/components/quiz/streak-celebration";
import { VideoSuggestions } from "@/components/quiz/video-suggestions";
import { SupportCard } from "@/components/support/support-card";
import { buttonClass, type ButtonVariant } from "@/components/ui/button";
import { ArrowLeftIcon, ArrowRightIcon } from "@/components/ui/icons";
import {
  emptyAttempt,
  updateQuizAttempt,
  useQuizAttempt,
  type AnswerEntry,
  type QuizAttempt,
} from "@/lib/attempt-storage";
import { plural } from "@/lib/format";
import { scrollBehavior } from "@/lib/motion";
import { useStoredQuiz } from "@/lib/quiz-storage";
import { DIFFICULTY_LABELS } from "@/lib/upload-rules";
import type { OptionId, Quiz, QuizQuestion } from "@/types/quiz";

/** A cada quantos acertos seguidos o aluno recebe parabéns. */
const STREAK_MILESTONE = 3;
const CELEBRATION_MS = 3500;
/** Deslize horizontal mínimo, em px, para trocar de questão no toque. */
const SWIPE_MIN_DISTANCE = 60;

/** O simulado salvo pela tela de upload (sessionStorage). */
export function QuizView() {
  const quiz = useStoredQuiz();
  // O título do simulado. Fica aqui, e não no `QuizRunner`, porque "Gerar outro
  // simulado" troca o simulado: o runner remonta e o foco vai para o título novo.
  const titleRef = useRef<HTMLHeadingElement>(null);
  if (quiz === undefined) return <QuizSkeleton />;
  if (quiz === null) return <EmptyState />;

  function showRegenerated() {
    window.scrollTo({ top: 0, behavior: scrollBehavior() });
    // Depois do render do simulado novo.
    requestAnimationFrame(() => titleRef.current?.focus({ preventScroll: true }));
  }

  // key: cada simulado tem a sua tentativa e o seu estado local.
  return (
    <QuizRunner key={quiz.id} quiz={quiz} titleRef={titleRef} onRegenerated={showRegenerated} />
  );
}

interface QuizRunnerProps {
  quiz: Quiz;
  titleRef: RefObject<HTMLHeadingElement | null>;
  onRegenerated: () => void;
}

/**
 * O simulado em carrossel: uma questão por vez, com a correção assim que o
 * aluno escolhe a alternativa e parabéns a cada 3 acertos seguidos. A
 * tentativa (respostas, dicas, questão na tela e fim) fica no sessionStorage e
 * sobrevive a recarregar a página.
 */
function QuizRunner({ quiz, titleRef, onRegenerated }: QuizRunnerProps) {
  const { questions } = quiz;
  const total = questions.length;
  const attempt = useQuizAttempt(quiz.id);
  const { log, finished, hintsUsed } = attempt;
  const index = Math.min(Math.max(attempt.index, 0), total - 1);
  // Lado de onde a questão entra na animação. Depois de recarregar, a direita.
  const [direction, setDirection] = useState<"next" | "prev">("next");
  const [celebration, setCelebration] = useState<Celebration | null>(null);
  const carouselRef = useRef<HTMLElement>(null);
  const resultTitleRef = useRef<HTMLHeadingElement>(null);
  const swipeStart = useRef<{ x: number; y: number } | null>(null);

  const question = questions[index];
  const answers = new Map(log.map((entry) => [entry.questionId, entry.optionId]));
  const score = log.filter((entry) => entry.correct).length;
  const isLast = index === total - 1;

  // Os parabéns somem sozinhos.
  useEffect(() => {
    if (!celebration) return;
    const timer = window.setTimeout(() => setCelebration(null), CELEBRATION_MS);
    return () => window.clearTimeout(timer);
  }, [celebration]);

  // As setas do teclado trocam de questão (fora de campos de texto).
  const handleKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
      return;
    }
    // Com uma janela aberta por cima (a do Pix), a questão não muda por trás.
    if (document.querySelector("dialog:modal")) return;
    if (
      event.target instanceof Element &&
      event.target.closest("input, select, textarea, [contenteditable]")
    ) {
      return;
    }
    if (event.key === "ArrowRight") goTo(index + 1);
    if (event.key === "ArrowLeft") goTo(index - 1);
  });
  useEffect(() => {
    const listener = (event: KeyboardEvent) => handleKeyDown(event);
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);

  function update(change: (current: QuizAttempt) => QuizAttempt) {
    updateQuizAttempt(quiz.id, change);
  }

  function focusQuestion() {
    carouselRef.current
      ?.querySelector<HTMLElement>("[data-question-title]")
      ?.focus({ preventScroll: true });
  }

  function goTo(target: number) {
    if (target < 0 || target >= total || target === index) return;
    setDirection(target > index ? "next" : "prev");
    update((current) => ({ ...current, index: target }));
    // Depois da troca: traz o topo do carrossel de volta, se ele ficou acima da
    // tela, e põe o foco no enunciado novo, que o leitor de tela lê.
    requestAnimationFrame(() => {
      const carousel = carouselRef.current;
      if (!carousel) return;
      const margin = parseFloat(getComputedStyle(carousel).scrollMarginTop) || 0;
      if (carousel.getBoundingClientRect().top < margin) {
        carousel.scrollIntoView({ block: "start", behavior: scrollBehavior() });
      }
      focusQuestion();
    });
  }

  function answer(target: QuizQuestion, optionId: OptionId) {
    if (finished || answers.has(target.id)) return;
    const correct = optionId === target.correctOptionId;
    const nextLog: AnswerEntry[] = [...log, { questionId: target.id, optionId, correct }];
    update((current) => ({ ...current, log: nextLog }));
    const nextStreak = currentStreak(nextLog);
    if (correct && nextStreak % STREAK_MILESTONE === 0) {
      setCelebration({ id: nextLog.length, streak: nextStreak });
    }
  }

  function showHint(target: QuizQuestion) {
    update((current) =>
      current.hintsUsed.includes(target.id)
        ? current
        : { ...current, hintsUsed: [...current.hintsUsed, target.id] },
    );
  }

  function finish() {
    const missing = total - log.length;
    if (
      missing > 0 &&
      !window.confirm(
        `Você deixou ${plural(missing, "questão", "questões")} sem resposta. Ver o resultado mesmo assim?`,
      )
    ) {
      return;
    }
    setCelebration(null);
    // A revisão começa pela primeira questão.
    setDirection("prev");
    update((current) => ({ ...current, finished: true, index: 0 }));
    window.scrollTo({ top: 0, behavior: scrollBehavior() });
    requestAnimationFrame(() => resultTitleRef.current?.focus({ preventScroll: true }));
  }

  function retry() {
    setCelebration(null);
    setDirection("next");
    update(() => emptyAttempt(quiz.id));
    window.scrollTo({ top: 0, behavior: scrollBehavior() });
    requestAnimationFrame(focusQuestion);
  }

  // Deslize no toque. Com `touch-pan-y`, o navegador cuida da rolagem vertical
  // e o gesto horizontal chega aqui.
  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    swipeStart.current =
      event.pointerType === "touch" && event.isPrimary
        ? { x: event.clientX, y: event.clientY }
        : null;
  }

  function handlePointerUp(event: PointerEvent<HTMLDivElement>) {
    const start = swipeStart.current;
    swipeStart.current = null;
    if (!start) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) >= SWIPE_MIN_DISTANCE && Math.abs(dx) > Math.abs(dy) * 1.5) {
      goTo(index + (dx < 0 ? 1 : -1));
    }
  }

  const next: { label: string; variant: ButtonVariant; arrow: boolean; onClick: () => void } =
    finished
      ? { label: "Próxima", variant: "secondary", arrow: true, onClick: () => goTo(index + 1) }
      : log.length === total || isLast
        ? { label: "Ver resultado", variant: "primary", arrow: false, onClick: finish }
        : answers.has(question.id)
          ? { label: "Próxima", variant: "primary", arrow: true, onClick: () => goTo(index + 1) }
          : { label: "Pular", variant: "secondary", arrow: true, onClick: () => goTo(index + 1) };

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <header>
        <p className="text-sm font-semibold tracking-wide text-primary uppercase dark:text-primary-soft">
          Simulado
        </p>
        <h1
          ref={titleRef}
          tabIndex={-1}
          className="mt-1 rounded-lg font-display text-3xl font-extrabold tracking-tight sm:text-4xl"
        >
          {quiz.title}
        </h1>
        <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink/60">
          {quiz.topic !== null ? (
            <span className="wrap-break-word">Assunto: {quiz.topic}</span>
          ) : (
            <span className="break-all">
              {quiz.sourceFileNames.length === 1 ? "Arquivo" : "Arquivos"}:{" "}
              {quiz.sourceFileNames.join(", ")}
            </span>
          )}
          <span>{plural(total, "questão", "questões")}</span>
          <span>Dificuldade: {DIFFICULTY_LABELS[quiz.difficulty]}</span>
        </p>
        {quiz.truncated && (
          <p className="mt-4 rounded-xl bg-energy/10 px-4 py-3 text-sm">
            {quiz.sourceFileNames.length === 1
              ? "Seu material era longo, então as questões cobrem só a primeira parte dele."
              : "Seu material era longo, então as questões cobrem só o início dos arquivos maiores."}{" "}
            Para treinar o restante, envie as outras partes separadamente.
          </p>
        )}
      </header>

      {finished && (
        <>
          <QuizResult
            score={score}
            total={total}
            bestStreak={longestStreak(log)}
            hintsUsed={hintsUsed.length}
            titleRef={resultTitleRef}
          >
            <ResultActions quiz={quiz} onRetry={retry} onRegenerated={onRegenerated} />
          </QuizResult>
          <SupportCard />
          <VideoSuggestions quiz={quiz} />
        </>
      )}

      <section
        ref={carouselRef}
        aria-label={finished ? "Revisão das questões" : "Questões"}
        className={`${finished ? "mt-10" : "mt-8"} scroll-mt-20`}
      >
        <QuizProgress
          questions={questions}
          answers={answers}
          index={index}
          streak={currentStreak(log)}
          onSelect={goTo}
        />

        <div
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerCancel={() => {
            swipeStart.current = null;
          }}
          className="-mx-2 mt-4 touch-pan-y touch-pinch-zoom overflow-x-clip px-2"
        >
          <div
            key={question.id}
            className={
              direction === "next"
                ? "motion-safe:animate-slide-in-next"
                : "motion-safe:animate-slide-in-prev"
            }
          >
            <QuestionCard
              number={index + 1}
              total={total}
              question={question}
              answer={answers.get(question.id)}
              finished={finished}
              hintShown={hintsUsed.includes(question.id)}
              onAnswer={(optionId) => answer(question, optionId)}
              onShowHint={() => showHint(question)}
            />
          </div>
        </div>

        <nav
          aria-label="Navegação entre as questões"
          className="sticky bottom-4 z-10 mt-5 flex items-center gap-3 rounded-2xl border border-ink/5 bg-card/95 p-3 shadow-lg backdrop-blur dark:border-ink/10"
        >
          <button
            type="button"
            onClick={() => goTo(index - 1)}
            disabled={index === 0}
            className={buttonClass("secondary")}
          >
            <ArrowLeftIcon className="size-5" />
            <span className="max-sm:sr-only">Anterior</span>
          </button>
          <p className="flex-1 text-center text-sm leading-tight text-ink/60 tabular-nums">
            {finished ? "Revisão" : `${log.length} de ${total} respondidas`}
          </p>
          <button
            type="button"
            onClick={next.onClick}
            disabled={finished && isLast}
            className={buttonClass(next.variant)}
          >
            {next.label}
            {next.arrow && <ArrowRightIcon className="size-5" />}
          </button>
        </nav>
      </section>

      <StreakCelebration celebration={celebration} />
    </div>
  );
}

/** Acertos seguidos no fim da lista de respostas. */
function currentStreak(log: AnswerEntry[]): number {
  let streak = 0;
  for (let i = log.length - 1; i >= 0 && log[i].correct; i--) streak++;
  return streak;
}

function longestStreak(log: AnswerEntry[]): number {
  let best = 0;
  let run = 0;
  for (const entry of log) {
    run = entry.correct ? run + 1 : 0;
    best = Math.max(best, run);
  }
  return best;
}

function EmptyState() {
  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center px-4 py-16 text-center">
      <Image src="/brand/estudai-robo.svg" alt="" width={120} height={120} />
      <h1 className="mt-6 font-display text-2xl font-bold">Nenhum simulado por aqui</h1>
      <p className="mt-2 text-ink/60">
        Envie um material de estudo ou digite um assunto para gerar o seu primeiro simulado.
      </p>
      <Link href="/" className={buttonClass("primary", "mt-6")}>
        Gerar simulado
      </Link>
    </div>
  );
}

function QuizSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Carregando o simulado"
      className="mx-auto w-full max-w-3xl animate-pulse px-4 py-8 sm:px-6 sm:py-12"
    >
      <div className="h-4 w-24 rounded bg-ink/10" />
      <div className="mt-3 h-9 w-2/3 rounded bg-ink/10" />
      <div className="mt-3 h-4 w-1/2 rounded bg-ink/5" />
      <div className="mt-8 h-6 rounded bg-ink/5" />
      <div className="mt-4 h-80 rounded-2xl bg-ink/5" />
    </div>
  );
}
