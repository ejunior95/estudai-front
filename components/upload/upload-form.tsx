"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { buttonClass } from "@/components/ui/button";
import { GenerationStatus } from "@/components/ui/generation-status";
import { FilePicker } from "@/components/upload/file-picker";
import { TopicField } from "@/components/upload/topic-field";
import { generateQuiz, type QuizSource } from "@/lib/api";
import { saveQuiz } from "@/lib/quiz-storage";
import { saveQuizSource } from "@/lib/source-storage";
import {
  DEFAULT_QUESTION_COUNT,
  DIFFICULTY_OPTIONS,
  MAX_FILES,
  MAX_UPLOAD_MB,
  MIN_TOPIC_CHARS,
  normalizeTopic,
  QUESTION_COUNT_OPTIONS,
} from "@/lib/upload-rules";
import { useQuizGeneration } from "@/lib/use-quiz-generation";
import type { Difficulty } from "@/types/quiz";

type Mode = QuizSource["kind"];

const MODES: { value: Mode; label: string }[] = [
  { value: "files", label: "Arquivos" },
  { value: "topic", label: "Assunto" },
];

export function UploadForm() {
  const router = useRouter();
  const generation = useQuizGeneration();
  const [mode, setMode] = useState<Mode>("files");
  const [files, setFiles] = useState<File[]>([]);
  const [topic, setTopic] = useState("");
  const [questionCount, setQuestionCount] = useState(DEFAULT_QUESTION_COUNT);
  const [difficulty, setDifficulty] = useState<Difficulty>("mixed");
  const { loading } = generation;
  const ready =
    mode === "files" ? files.length > 0 : normalizeTopic(topic).length >= MIN_TOPIC_CHARS;

  function changeMode(next: Mode) {
    setMode(next);
    generation.setError(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!ready || loading) return;

    const options = { questionCount, difficulty, previousQuestions: [] };
    const source: QuizSource =
      mode === "files"
        ? { kind: "files", files, ...options }
        : { kind: "topic", topic: normalizeTopic(topic), ...options };
    const quiz = await generation.run((signal) => generateQuiz(source, signal));
    if (!quiz) return;
    // Para "Gerar outro simulado" no fim deste.
    saveQuizSource(quiz.id, source);
    saveQuiz(quiz);
    // Com Cache Components a página fica guardada (oculta) ao navegar:
    // limpa o formulário para quem voltar a ela.
    setFiles([]);
    setTopic("");
    router.push("/simulado");
  }

  return (
    <form
      onSubmit={handleSubmit}
      aria-busy={loading}
      className="rounded-3xl border border-ink/5 bg-card p-6 shadow-xl shadow-primary/10 sm:p-8 dark:border-ink/10 dark:shadow-none"
    >
      <h2 className="font-display text-xl font-bold">Gerar simulado</h2>
      <p className="mt-1 text-sm text-ink/60">
        {mode === "files"
          ? `PDF, DOCX, DOC, TXT ou MD · até ${MAX_FILES} arquivos e ${MAX_UPLOAD_MB} MB no total`
          : "Digite o tema que você quer treinar"}
      </p>

      <fieldset disabled={loading} className="mt-5">
        <legend className="sr-only">Gerar o simulado a partir de</legend>
        <div className="grid grid-cols-2 gap-1 rounded-xl bg-ink/5 p-1">
          {MODES.map((option) => (
            <label
              key={option.value}
              className="cursor-pointer rounded-lg px-3 py-2 text-center text-sm font-semibold text-ink/60 transition-colors hover:text-ink has-checked:bg-card has-checked:text-ink has-checked:shadow-sm has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary has-disabled:cursor-not-allowed has-disabled:opacity-60"
            >
              <input
                type="radio"
                name="mode"
                value={option.value}
                checked={mode === option.value}
                onChange={() => changeMode(option.value)}
                className="sr-only"
              />
              {option.label}
            </label>
          ))}
        </div>
      </fieldset>

      {mode === "files" ? (
        <FilePicker
          files={files}
          onChange={setFiles}
          onError={generation.setError}
          disabled={loading}
        />
      ) : (
        <TopicField value={topic} onChange={setTopic} disabled={loading} />
      )}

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

      {generation.error && (
        <p
          role="alert"
          className="mt-5 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-300"
        >
          {generation.error}
        </p>
      )}

      {loading ? (
        <GenerationStatus
          source={mode}
          elapsed={generation.elapsed}
          onCancel={generation.cancel}
          className="mt-6"
        />
      ) : (
        <button
          type="submit"
          disabled={!ready}
          className={buttonClass("primary", "mt-6 w-full *:py-3 text-lg")}
        >
          Gerar simulado
        </button>
      )}

      <p className="mt-3 text-center text-xs text-ink/60">
        Ao gerar, você concorda com a{" "}
        <Link href="/privacidade" className="underline underline-offset-2 hover:text-ink">
          Política de Privacidade
        </Link>
        .
      </p>
    </form>
  );
}
