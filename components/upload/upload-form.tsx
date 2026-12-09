"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type DragEvent, type FormEvent } from "react";
import { buttonClass } from "@/components/ui/button";
import { XIcon } from "@/components/ui/icons";
import { ApiError, generateQuiz } from "@/lib/api";
import { formatFileSize, plural } from "@/lib/format";
import { saveQuiz } from "@/lib/quiz-storage";
import {
  ACCEPT_ATTRIBUTE,
  addFiles,
  DEFAULT_QUESTION_COUNT,
  DIFFICULTY_OPTIONS,
  fileExtension,
  fileKey,
  MAX_FILES,
  MAX_UPLOAD_BYTES,
  MAX_UPLOAD_MB,
  QUESTION_COUNT_OPTIONS,
  totalSize,
} from "@/lib/upload-rules";
import type { Difficulty } from "@/types/quiz";

/** Mensagens enquanto a IA trabalha, pelos segundos decorridos. */
const LOADING_MESSAGES = [
  { from: 0, text: "Enviando o material…" },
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
  const listRef = useRef<HTMLUListElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [questionCount, setQuestionCount] = useState(DEFAULT_QUESTION_COUNT);
  const [difficulty, setDifficulty] = useState<Difficulty>("mixed");
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const loading = startedAt !== null;
  const full = files.length >= MAX_FILES;
  const size = totalSize(files);
  const sizePercent = Math.min(100, (size / MAX_UPLOAD_BYTES) * 100);

  // Cronômetro da geração.
  useEffect(() => {
    if (startedAt === null) return;
    const timer = window.setInterval(() => {
      setElapsed(Math.floor((Date.now() - startedAt) / 1000));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [startedAt]);

  function selectFiles(candidates: FileList | null) {
    if (!candidates?.length) return;
    const selection = addFiles(files, Array.from(candidates));
    setFiles(selection.files);
    setError(selection.error);
  }

  function removeFile(index: number) {
    // O foco vai para o botão do arquivo que ocupa o lugar do removido (ou do
    // anterior, se era o último). Os itens têm `key`, então o botão focado
    // continua o mesmo depois do render. Sem outros arquivos, vai para o input.
    const buttons = listRef.current?.querySelectorAll<HTMLButtonElement>("button[data-remove]");
    const neighbor = buttons?.[index + 1] ?? buttons?.[index - 1];
    if (neighbor) neighbor.focus();
    else inputRef.current?.focus();

    setFiles(files.filter((_, i) => i !== index));
    setError(null);
  }

  function handleDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setDragging(false);
    if (!loading) selectFiles(event.dataTransfer.files);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (files.length === 0 || loading) return;

    const controller = new AbortController();
    abortRef.current = controller;
    setError(null);
    setElapsed(0);
    setStartedAt(Date.now());
    try {
      const quiz = await generateQuiz({ files, questionCount, difficulty }, controller.signal);
      saveQuiz(quiz);
      // Com Cache Components a página fica guardada (oculta) ao navegar:
      // limpa o formulário para quem voltar a ela.
      setFiles([]);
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
    : full
      ? "cursor-not-allowed border-ink/15 opacity-60"
      : files.length > 0
        ? "border-primary-soft hover:bg-primary/5"
        : "border-ink/15 hover:border-primary-soft hover:bg-primary/5";

  return (
    <form
      onSubmit={handleSubmit}
      aria-busy={loading}
      className="rounded-3xl border border-ink/5 bg-card p-6 shadow-xl shadow-primary/10 sm:p-8 dark:border-ink/10 dark:shadow-none"
    >
      <h2 className="font-display text-xl font-bold">Gerar simulado</h2>
      <p className="mt-1 text-sm text-ink/60">
        PDF, DOCX, DOC, TXT ou MD · até {MAX_FILES} arquivos e {MAX_UPLOAD_MB} MB no total
      </p>

      <label
        htmlFor="material"
        onDragOver={(event) => {
          event.preventDefault();
          if (!loading) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`mt-6 flex cursor-pointer flex-col items-center gap-3 rounded-2xl border-2 border-dashed px-4 text-center transition-colors has-focus-visible:border-primary ${files.length > 0 ? "py-5" : "py-8"} ${dropzoneState} ${loading ? "pointer-events-none opacity-60" : ""}`}
      >
        <UploadIcon />
        {full ? (
          <span>
            <span className="block font-semibold">Limite de {MAX_FILES} arquivos atingido</span>
            <span className="text-sm text-ink/60">remova um arquivo para trocar</span>
          </span>
        ) : files.length > 0 ? (
          <span>
            <span className="block font-semibold">Arraste mais arquivos aqui</span>
            <span className="text-sm text-ink/60">ou clique para adicionar</span>
          </span>
        ) : (
          <span>
            <span className="block font-semibold">Arraste os arquivos aqui</span>
            <span className="text-sm text-ink/60">ou clique para escolher</span>
          </span>
        )}
        <input
          id="material"
          ref={inputRef}
          type="file"
          multiple
          accept={ACCEPT_ATTRIBUTE}
          disabled={loading || full}
          onChange={(event) => {
            selectFiles(event.target.files);
            // Zera a escolha: assim, escolher de novo um arquivo removido dispara o onChange.
            event.target.value = "";
          }}
          className="sr-only"
        />
      </label>

      {/* Fora do <label>: os botões de remover não podem abrir o seletor. */}
      {files.length > 0 && (
        <div className="mt-4">
          <ul ref={listRef} aria-label="Arquivos selecionados" className="flex flex-col gap-2">
            {files.map((file, index) => (
              <li
                key={fileKey(file)}
                className="flex items-center gap-3 rounded-xl border border-ink/10 bg-surface px-3 py-2.5"
              >
                <span className="w-12 shrink-0 rounded-md bg-primary/10 py-1 text-center text-xs font-bold text-primary uppercase dark:text-primary-soft">
                  {fileExtension(file.name)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold break-all">{file.name}</span>
                  <span className="text-xs text-ink/60">{formatFileSize(file.size)}</span>
                </span>
                <button
                  type="button"
                  data-remove
                  onClick={() => removeFile(index)}
                  disabled={loading}
                  aria-label={`Remover ${file.name}`}
                  className="shrink-0 rounded-lg p-2 text-ink/60 transition-colors hover:bg-ink/5 hover:text-ink disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <XIcon className="size-4" />
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex items-center gap-3 text-xs text-ink/60 tabular-nums">
            <span>
              {files.length} de {plural(MAX_FILES, "arquivo", "arquivos")}
            </span>
            {/* Só enfeite: o texto ao lado já diz o total. */}
            <span aria-hidden="true" className="h-1.5 flex-1 overflow-hidden rounded-full bg-ink/10">
              <span
                className={`block h-full rounded-full transition-[width] motion-reduce:transition-none ${sizePercent > 80 ? "bg-energy" : "bg-primary"}`}
                style={{ width: `${sizePercent}%` }}
              />
            </span>
            <span>
              {formatFileSize(size)} de {MAX_UPLOAD_MB} MB
            </span>
          </div>
        </div>
      )}

      {/* Anuncia a seleção ao leitor de tela; a lista acima é a versão visual. */}
      <p role="status" className="sr-only">
        {files.length > 0 &&
          `${plural(files.length, "arquivo selecionado", "arquivos selecionados")}, ${formatFileSize(size)} de ${MAX_UPLOAD_MB} MB.`}
      </p>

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
            className={buttonClass("secondary", "mt-3 w-full py-2 text-sm cursor-pointer text-red-500 border-red-500 hover:border-red-500 hover:bg-red-500/5")}
          >
            Cancelar
          </button>
        </div>
      ) : (
        <button
          type="submit"
          disabled={files.length === 0}
          className={buttonClass("primary", "mt-6 w-full *:py-3 text-lg cursor-pointer")}
        >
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
