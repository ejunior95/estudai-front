import { useMemo, useSyncExternalStore } from "react";
import type { OptionId } from "@/types/quiz";

/**
 * A tentativa do aluno no simulado atual (respostas, dicas, questão na tela e
 * fim) fica no sessionStorage, com o id do simulado: recarregar a página
 * continua de onde ele parou. É a fonte da verdade do `QuizRunner`, lida com
 * `useSyncExternalStore`, como o simulado em `quiz-storage.ts`.
 *
 * Há uma cópia em memória: sem sessionStorage (cheio ou bloqueado), a
 * tentativa vale até recarregar.
 */
const STORAGE_KEY = "estudai:progresso";
const CHANGE_EVENT = "estudai:progresso-alterado";

export interface AnswerEntry {
  questionId: number;
  optionId: OptionId;
  correct: boolean;
}

export interface QuizAttempt {
  quizId: string;
  /** Na ordem em que o aluno respondeu: é ela que conta para a sequência. */
  log: AnswerEntry[];
  /** Questões em que o aluno abriu a dica, pelo id. */
  hintsUsed: number[];
  /** A questão na tela (no fim, a da revisão). */
  index: number;
  finished: boolean;
}

let cache: { raw: string | null } | null = null;

function read(): string | null {
  if (!cache) {
    try {
      cache = { raw: sessionStorage.getItem(STORAGE_KEY) };
    } catch {
      cache = { raw: null };
    }
  }
  return cache.raw;
}

export function emptyAttempt(quizId: string): QuizAttempt {
  return { quizId, log: [], hintsUsed: [], index: 0, finished: false };
}

/** Muda a tentativa a partir do que está salvo agora, e não do último render. */
export function updateQuizAttempt(
  quizId: string,
  change: (attempt: QuizAttempt) => QuizAttempt,
): void {
  const raw = JSON.stringify(change(parseAttempt(read(), quizId)));
  cache = { raw };
  try {
    sessionStorage.setItem(STORAGE_KEY, raw);
  } catch {
    // Fica só a cópia em memória.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => window.removeEventListener(CHANGE_EVENT, onChange);
}

const readServerSnapshot = () => null;

/** A tentativa no simulado `quizId`, ou uma vazia. */
export function useQuizAttempt(quizId: string): QuizAttempt {
  const raw = useSyncExternalStore(subscribe, read, readServerSnapshot);
  return useMemo(() => parseAttempt(raw, quizId), [raw, quizId]);
}

/** A tentativa salva, se for deste simulado e estiver inteira; senão, uma vazia. */
function parseAttempt(raw: string | null, quizId: string): QuizAttempt {
  if (!raw) return emptyAttempt(quizId);
  try {
    const attempt = JSON.parse(raw) as Partial<QuizAttempt> | null;
    if (
      attempt?.quizId !== quizId ||
      !Array.isArray(attempt.log) ||
      !Array.isArray(attempt.hintsUsed) ||
      typeof attempt.index !== "number" ||
      typeof attempt.finished !== "boolean"
    ) {
      return emptyAttempt(quizId);
    }
    return attempt as QuizAttempt;
  } catch {
    return emptyAttempt(quizId);
  }
}
