"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type DragEvent, type FormEvent } from "react";
import { buttonClass } from "@/components/ui/button";
import { ApiError, generateQuiz } from "@/lib/api";
import { formatFileSize } from "@/lib/format";
import { saveQuiz } from "@/lib/quiz-storage";
import {
  ACCEPT_ATTRIBUTE,
  DEFAULT_QUESTION_COUNT,
  DIFFICULTY_OPTIONS,
  MAX_UPLOAD_MB,
  QUESTION_COUNT_OPTIONS,
  validateFile,
} from "@/lib/upload-rules";
import type { Difficulty } from "@/types/quiz";

/** Mensagens enquanto a IA trabalha, pelos segundos decorridos. */
const LOADING_MESSAGES = [
  { from: 0, text: "Enviando o arquivo…" },
  { from: 3, text: "Lendo o seu material…" },
  { from: 8, text: "A IA está criando as questões…" },
  { from: 30, text: "Revisando alternativas e explicações…" },
  { from: 75, text: "Materiais grandes levam mais tempo. Falta pouco…" },
];

function loadingMessage(seconds: number): string {
  return LOADING_MESSAGES.findLast((step) => seconds >= step.from)!.text;
}

export function UploadForm() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [questionCount, setQuestionCount] = useState(DEFAULT_QUESTION_COUNT);
  const [difficulty, setDifficulty] = useState<Difficulty>("mixed");
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const loading = startedAt !== null;

  // Cronômetro da geração.
  useEffect(() => {
    if (startedAt === null) return;
    const timer = window.setInterval(() => {
      setElapsed(Math.floor((Date.now() - startedAt) / 1000));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [startedAt]);

  function selectFile(candidate: File | null | undefined) {
    if (!candidate) return;
    const problem = validateFile(candidate);
    setError(problem);
    setFile(problem ? null : candidate);
  }

  function handleDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setDragging(false);
    if (!loading) selectFile(event.dataTransfer.files.item(0));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file || loading) return;

    const controller = new AbortController();
    abortRef.current = controller;
    setError(null);
    setElapsed(0);
    setStartedAt(Date.now());
    try {
      const quiz = await generateQuiz({ file, questionCount, difficulty }, controller.signal);
      saveQuiz(quiz);
      // Com Cache Components a página fica guardada (oculta) ao navegar:
      // limpa o formulário para quem voltar a ela.
      setFile(null);
      if (inputRef.current) inputRef.current.value = "";
      router.push("/simulado");
    } catch (err) {
      if (!controller.signal.aborted) {
        setError(err instanceof ApiError ? err.message : "Algo deu errado. Tente novamente.");
      }
    } finally {
      abortRef.current = null;
      setStartedAt(null);
    }
  }

  const dropzoneState = dragging
    ? "border-primary bg-primary/5"
    : file
      ? "border-primary-soft bg-primary/5"
      : "border-ink/15 hover:border-primary-soft hover:bg-primary/5";

  return (
    <form
      onSubmit={handleSubmit}
      aria-busy={loading}
      className="rounded-3xl border border-ink/5 bg-card p-6 shadow-xl shadow-primary/10 sm:p-8 dark:border-ink/10 dark:shadow-none"
    >
      <h2 className="font-display text-xl font-bold">Gerar simulado</h2>
      <p className="mt-1 text-sm text-ink/60">
        PDF, DOCX, DOC, TXT ou MD · até {MAX_UPLOAD_MB} MB
      </p>

      <label
        htmlFor="material"
        onDragOver={(event) => {
          event.preventDefault();
          if (!loading) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`mt-6 flex cursor-pointer flex-col items-center gap-3 rounded-2xl border-2 border-dashed px-4 py-8 text-center transition-colors has-focus-visible:border-primary ${dropzoneState} ${loading ? "pointer-events-none opacity-60" : ""}`}
      >
        <UploadIcon />
        {file ? (
          <span>
            <span className="block font-semibold break-all">{file.name}</span>
            <span className="text-sm text-ink/60">
              {formatFileSize(file.size)} · clique para trocar
            </span>
          </span>
        ) : (
          <span>
            <span className="block font-semibold">Arraste o arquivo aqui</span>
            <span className="text-sm text-ink/60">ou clique para escolher</span>
          </span>
        )}
        <input
          id="material"
          ref={inputRef}
          type="file"
          accept={ACCEPT_ATTRIBUTE}
          disabled={loading}
          onChange={(event) => selectFile(event.target.files?.item(0))}
          className="sr-only"
        />
      </label>

      <div className="mt-5 grid grid-cols-2 gap-4">
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          Questões
          <select
            value={questionCount}
            onChange={(event) => setQuestionCount(Number(event.target.value))}
            disabled={loading}
            className="rounded-xl border border-ink/10 bg-card px-3 py-2.5 text-base"
          >
            {QUESTION_COUNT_OPTIONS.map((count) => (
              <option key={count} value={count}>
                {count} questões
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          Dificuldade
          <select
            value={difficulty}
            onChange={(event) => setDifficulty(event.target.value as Difficulty)}
            disabled={loading}
            className="rounded-xl border border-ink/10 bg-card px-3 py-2.5 text-base"
          >
            {DIFFICULTY_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {error && (
        <p
          role="alert"
          className="mt-5 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-300"
        >
          {error}
        </p>
      )}

      {loading ? (
        <div role="status" className="mt-6 rounded-2xl bg-primary/5 p-4">
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="size-5 shrink-0 animate-spin rounded-full border-2 border-primary border-t-transparent"
            />
            <p className="flex-1 text-sm font-medium">{loadingMessage(elapsed)}</p>
            <span className="text-sm text-ink/60 tabular-nums">{elapsed}s</span>
          </div>
          <button
            type="button"
            onClick={() => abortRef.current?.abort()}
            className={buttonClass("ghost", "mt-3 w-full py-2 text-sm")}
          >
            Cancelar
          </button>
        </div>
      ) : (
        <button type="submit" disabled={!file} className={buttonClass("primary", "mt-6 w-full")}>
          Gerar simulado
        </button>
      )}
    </form>
  );
}

function UploadIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="size-10 text-primary"
    >
      <path d="M12 15V3m0 0L7.5 7.5M12 3l4.5 4.5" />
      <path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" />
    </svg>
  );
}
