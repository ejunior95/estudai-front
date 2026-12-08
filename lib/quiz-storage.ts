import { useMemo, useSyncExternalStore } from "react";
import type { Quiz } from "@/types/quiz";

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

function parseQuiz(raw: string | null): Quiz | null {
  if (!raw) return null;
  try {
    const quiz = JSON.parse(raw) as Quiz | null;
    // O carrossel precisa de ao menos uma questão.
    if (!Array.isArray(quiz?.questions) || quiz.questions.length === 0) return null;
    // Simulados salvos antes do envio de vários arquivos só têm `sourceFileName`.
    return Array.isArray(quiz.sourceFileNames)
      ? quiz
      : { ...quiz, sourceFileNames: [quiz.sourceFileName] };
  } catch {
    return null;
  }
}
