"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { QuestionCard } from "@/components/quiz/question-card";
import { QuizResult } from "@/components/quiz/quiz-result";
import { buttonClass } from "@/components/ui/button";
import { plural } from "@/lib/format";
import { useStoredQuiz } from "@/lib/quiz-storage";
import { DIFFICULTY_LABELS } from "@/lib/upload-rules";
import type { OptionId, Quiz } from "@/types/quiz";

/** O simulado salvo pela tela de upload (sessionStorage). */
export function QuizView() {
  const quiz = useStoredQuiz();
  if (quiz === undefined) return <QuizSkeleton />;
  if (quiz === null) return <EmptyState />;
  // key: um simulado novo começa sem respostas.
  return <QuizRunner key={quiz.id} quiz={quiz} />;
}

function QuizRunner({ quiz }: { quiz: Quiz }) {
  const [answers, setAnswers] = useState<Partial<Record<number, OptionId>>>({});
  const [submitted, setSubmitted] = useState(false);

  const total = quiz.questions.length;
  const answered = quiz.questions.filter((question) => answers[question.id]).length;
  const score = quiz.questions.filter(
    (question) => answers[question.id] === question.correctOptionId,
  ).length;

  function finish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const missing = total - answered;
    if (
      missing > 0 &&
      !window.confirm(
        `Você deixou ${plural(missing, "questão", "questões")} sem resposta. Finalizar mesmo assim?`,
      )
    ) {
      return;
    }
    setSubmitted(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function retry() {
    setAnswers({});
    setSubmitted(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <header>
        <p className="text-sm font-semibold tracking-wide text-primary uppercase">Simulado</p>
        <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
          {quiz.title}
        </h1>
        <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink/60">
          <span className="break-all">Arquivo: {quiz.sourceFileName}</span>
          <span>{plural(total, "questão", "questões")}</span>
          <span>Dificuldade: {DIFFICULTY_LABELS[quiz.difficulty]}</span>
        </p>
        {quiz.truncated && (
          <p className="mt-4 rounded-xl bg-energy/10 px-4 py-3 text-sm">
            Seu material era longo, então as questões cobrem só a primeira parte dele.
            Para treinar o restante, envie as outras partes separadamente.
          </p>
        )}
      </header>

      {submitted && <QuizResult score={score} total={total} onRetry={retry} />}

      <form onSubmit={finish} className="mt-8 space-y-5">
        {quiz.questions.map((question, index) => (
          <QuestionCard
            key={question.id}
            number={index + 1}
            question={question}
            selected={answers[question.id]}
            revealed={submitted}
            onSelect={(optionId) =>
              setAnswers((current) => ({ ...current, [question.id]: optionId }))
            }
          />
        ))}

        {!submitted && (
          <div className="sticky bottom-4 z-10 flex items-center gap-4 rounded-2xl border border-ink/5 bg-white/95 p-4 shadow-lg backdrop-blur">
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">
                {answered} de {total} respondidas
              </p>
              <div
                role="progressbar"
                aria-label="Questões respondidas"
                aria-valuemin={0}
                aria-valuemax={total}
                aria-valuenow={answered}
                className="mt-2 h-2 overflow-hidden rounded-full bg-ink/5"
              >
                <div
                  className="h-full rounded-full bg-accent transition-all"
                  style={{ width: `${(answered / total) * 100}%` }}
                />
              </div>
            </div>
            <button type="submit" className={buttonClass("primary")}>
              Finalizar
            </button>
          </div>
        )}
      </form>

      {submitted && (
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={retry} className={buttonClass("secondary")}>
            Refazer simulado
          </button>
          <Link href="/" className={buttonClass("primary")}>
            Novo simulado
          </Link>
        </div>
      )}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center px-4 py-16 text-center">
      <Image src="/brand/estudai-robo.svg" alt="" width={120} height={120} />
      <h1 className="mt-6 font-display text-2xl font-bold">Nenhum simulado por aqui</h1>
      <p className="mt-2 text-ink/60">
        Envie um material de estudo para gerar o seu primeiro simulado.
      </p>
      <Link href="/" className={buttonClass("primary", "mt-6")}>
        Enviar material
      </Link>
    </div>
  );
}

function QuizSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Carregando o simulado"
      className="mx-auto w-full max-w-3xl animate-pulse px-4 py-12 sm:px-6"
    >
      <div className="h-4 w-24 rounded bg-ink/10" />
      <div className="mt-3 h-9 w-2/3 rounded bg-ink/10" />
      <div className="mt-8 h-48 rounded-2xl bg-ink/5" />
      <div className="mt-5 h-48 rounded-2xl bg-ink/5" />
    </div>
  );
}
