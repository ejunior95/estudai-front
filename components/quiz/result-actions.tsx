"use client";

import Link from "next/link";
import { buttonClass } from "@/components/ui/button";
import { GenerationStatus } from "@/components/ui/generation-status";
import { RegenerateIcon } from "@/components/ui/icons";
import { ApiError, generateQuiz, type QuizSource } from "@/lib/api";
import { saveQuiz } from "@/lib/quiz-storage";
import { deleteQuizSource, loadQuizSource, saveQuizSource } from "@/lib/source-storage";
import {
  MAX_PREVIOUS_QUESTION_CHARS,
  MAX_PREVIOUS_QUESTIONS,
  MAX_QUESTIONS,
  MIN_QUESTIONS,
} from "@/lib/upload-rules";
import { useQuizGeneration } from "@/lib/use-quiz-generation";
import type { Quiz } from "@/types/quiz";

const MISSING_FILES_MESSAGE =
  "Os arquivos deste simulado não estão mais guardados neste navegador, que os mantém por até 24 horas. Envie o material de novo para gerar outro.";

interface ResultActionsProps {
  quiz: Quiz;
  onRetry: () => void;
  /** O simulado novo já foi salvo e vai tomar o lugar deste. */
  onRegenerated: () => void;
}

/**
 * Ações do resultado, sobre o fundo `night`: gerar outro simulado da mesma
 * origem, com questões novas, refazer este ou começar outro. Enquanto a IA
 * gera, o status toma o lugar das ações.
 */
export function ResultActions({ quiz, onRetry, onRegenerated }: ResultActionsProps) {
  const generation = useQuizGeneration();
  const fromTopic = quiz.topic !== null;

  async function regenerate() {
    const result = await generation.run(async (signal) => {
      const source = await nextSource(quiz);
      return { source, quiz: await generateQuiz(source, signal) };
    });
    if (!result) return;
    saveQuizSource(result.quiz.id, result.source);
    deleteQuizSource(quiz.id);
    saveQuiz(result.quiz);
    onRegenerated();
  }

  if (generation.loading) {
    return (
      <GenerationStatus
        source={fromTopic ? "topic" : "files"}
        elapsed={generation.elapsed}
        onCancel={generation.cancel}
        tone="inverted"
        className="mt-6"
      />
    );
  }

  return (
    <>
      {generation.error && (
        <p role="alert" className="mt-6 rounded-xl bg-rose-500/20 px-4 py-3 text-sm text-rose-100">
          {generation.error}
        </p>
      )}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <button type="button" onClick={regenerate} className={buttonClass("inverted")}>
          <RegenerateIcon className="size-5" />
          Gerar outro simulado
        </button>
        <button type="button" onClick={onRetry} className={buttonClass("outline-inverted")}>
          Refazer simulado
        </button>
        <Link href="/" className={buttonClass("outline-inverted")}>
          {fromTopic ? "Escolher outro assunto" : "Enviar outro material"}
        </Link>
      </div>
      <p className="mt-3 text-sm text-white/60">
        {fromTopic
          ? "Gerar outro simulado cria questões novas sobre o mesmo assunto."
          : "Gerar outro simulado cria questões novas com o mesmo material."}
      </p>
    </>
  );
}

/**
 * A origem do próximo simulado: a deste, com as questões dele somadas às dos
 * anteriores, para a IA não repetir nenhuma.
 */
async function nextSource(quiz: Quiz): Promise<QuizSource> {
  const source = (await loadQuizSource(quiz.id)) ?? topicSource(quiz);
  if (!source) throw new ApiError(MISSING_FILES_MESSAGE);
  const statements = quiz.questions
    .map((question) => question.statement.trim().slice(0, MAX_PREVIOUS_QUESTION_CHARS))
    .filter((statement) => statement.length > 0);
  return {
    ...source,
    // As mais recentes, se passar do limite.
    previousQuestions: [...source.previousQuestions, ...statements].slice(-MAX_PREVIOUS_QUESTIONS),
  };
}

/** No simulado por assunto, a origem se refaz a partir do próprio simulado. */
function topicSource(quiz: Quiz): QuizSource | null {
  if (!quiz.topic) return null;
  return {
    kind: "topic",
    topic: quiz.topic,
    questionCount: Math.min(MAX_QUESTIONS, Math.max(MIN_QUESTIONS, quiz.questions.length)),
    difficulty: quiz.difficulty,
    previousQuestions: [],
  };
}
