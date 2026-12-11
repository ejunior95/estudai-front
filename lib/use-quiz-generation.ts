import { useEffect, useRef, useState } from "react";
import { ApiError } from "@/lib/api";

export interface QuizGeneration {
  loading: boolean;
  /** Segundos desde o início da geração. */
  elapsed: number;
  /** Mensagem para a tela, em pt-BR. */
  error: string | null;
  setError: (error: string | null) => void;
  /**
   * Roda `request` com um `AbortSignal`. Resolve com o resultado, ou com
   * `null` se falhou (a mensagem vai para `error`) ou foi cancelada.
   */
  run: <T>(request: (signal: AbortSignal) => Promise<T>) => Promise<T | null>;
  cancel: () => void;
}

/** Estado de uma geração de simulado: carregamento, cronômetro, erro e cancelar. */
export function useQuizGeneration(): QuizGeneration {
  const abortRef = useRef<AbortController | null>(null);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState<string | null>(null);

  // Cronômetro da geração. Mede com `performance.now()`, que nunca volta: o
  // relógio do sistema (`Date.now()`) pode ser ajustado no meio da geração, e o
  // tempo decorrido ficaria negativo.
  useEffect(() => {
    if (startedAt === null) return;
    const timer = window.setInterval(() => {
      setElapsed(Math.floor((performance.now() - startedAt) / 1000));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [startedAt]);

  async function run<T>(request: (signal: AbortSignal) => Promise<T>): Promise<T | null> {
    if (abortRef.current) return null;
    const controller = new AbortController();
    abortRef.current = controller;
    setError(null);
    setElapsed(0);
    setStartedAt(performance.now());
    try {
      return await request(controller.signal);
    } catch (err) {
      if (!controller.signal.aborted) {
        setError(err instanceof ApiError ? err.message : "Algo deu errado. Tente novamente.");
      }
      return null;
    } finally {
      abortRef.current = null;
      setStartedAt(null);
    }
  }

  return {
    loading: startedAt !== null,
    elapsed,
    error,
    setError,
    run,
    cancel: () => abortRef.current?.abort(),
  };
}
