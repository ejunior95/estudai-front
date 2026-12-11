import { useMemo, useSyncExternalStore } from "react";
import type { KeyTerm, Quiz, QuizQuestion } from "@/types/quiz";

/**
 * O simulado atual fica no sessionStorage da aba (não há banco de dados):
 * sobrevive a um refresh e some quando a aba é fechada.
 */
const STORAGE_KEY = "estudai:simulado-atual";
const CHANGE_EVENT = "estudai:simulado-alterado";

export function saveQuiz(quiz: Quiz): void {
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(quiz));
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => window.removeEventListener(CHANGE_EVENT, onChange);
}

// O snapshot é a string crua: comparada por valor, não muda a cada leitura.
const readSnapshot = () => sessionStorage.getItem(STORAGE_KEY);
const readServerSnapshot = () => undefined;

/**
 * O simulado salvo. `undefined` no servidor e na hidratação (ainda não lido),
 * `null` quando não há simulado.
 */
export function useStoredQuiz(): Quiz | null | undefined {
  const raw = useSyncExternalStore(subscribe, readSnapshot, readServerSnapshot);
  return useMemo(() => (raw === undefined ? undefined : parseQuiz(raw)), [raw]);
}

/**
 * O que pode estar salvo: simulados de versões anteriores do front não têm os
 * campos que vieram depois.
 */
type StoredQuiz = Omit<Quiz, "topic" | "sourceFileNames" | "videoSearchQuery" | "videos" | "questions"> &
  Partial<Pick<Quiz, "topic" | "sourceFileNames" | "videoSearchQuery" | "videos">> & {
    questions: (Omit<QuizQuestion, "hint" | "keyTerms"> &
      Partial<Pick<QuizQuestion, "hint">> & { keyTerms?: unknown })[];
  };

function parseQuiz(raw: string | null): Quiz | null {
  if (!raw) return null;
  try {
    const quiz = JSON.parse(raw) as StoredQuiz | null;
    // O carrossel precisa de ao menos uma questão.
    if (!Array.isArray(quiz?.questions) || quiz.questions.length === 0) return null;
    return {
      ...quiz,
      topic: quiz.topic ?? null,
      // Antes do envio de vários arquivos, só havia `sourceFileName`.
      sourceFileNames: Array.isArray(quiz.sourceFileNames)
        ? quiz.sourceFileNames
        : [quiz.sourceFileName],
      videoSearchQuery: quiz.videoSearchQuery ?? "",
      videos: Array.isArray(quiz.videos) ? quiz.videos : [],
      questions: quiz.questions.map((question) => ({
        ...question,
        hint: question.hint ?? "",
        keyTerms: parseKeyTerms(question.keyTerms),
      })),
    };
  } catch {
    return null;
  }
}

/** Simulados antigos não têm termos-chave; o que vier fora do formato é ignorado. */
function parseKeyTerms(value: unknown): KeyTerm[] {
  return Array.isArray(value) ? value.filter(isKeyTerm) : [];
}

function isKeyTerm(value: unknown): value is KeyTerm {
  if (typeof value !== "object" || value === null) return false;
  const { term, definition } = value as Partial<Record<keyof KeyTerm, unknown>>;
  return (
    typeof term === "string" &&
    term.trim() !== "" &&
    typeof definition === "string" &&
    definition.trim() !== ""
  );
}
