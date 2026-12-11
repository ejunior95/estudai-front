import { totalTooLargeMessage } from "@/lib/upload-rules";
import type { Difficulty, Quiz } from "@/types/quiz";

/**
 * URL da API (estudai-back), com o prefixo /api. Embutida no bundle no build.
 * Vazia conta como não definida, como no back.
 */
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api";

/** Erro com mensagem em pt-BR, pronta para mostrar ao aluno. */
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

interface SourceOptions {
  questionCount: number;
  difficulty: Difficulty;
  /**
   * Enunciados dos simulados anteriores da mesma origem ("Gerar outro
   * simulado"), para a IA não repetir. Vazio no primeiro simulado.
   */
  previousQuestions: readonly string[];
}

export interface FilesSource extends SourceOptions {
  kind: "files";
  /** De 1 a `MAX_FILES`, já validados por `addFiles()`. */
  files: readonly File[];
}

export interface TopicSource extends SourceOptions {
  kind: "topic";
  /** Já passado por `normalizeTopic()`, com `MIN_TOPIC_CHARS` a `MAX_TOPIC_CHARS`. */
  topic: string;
}

/** De onde sai o simulado: os arquivos ou o assunto, com as opções do formulário. */
export type QuizSource = FilesSource | TopicSource;

/**
 * Gera o simulado: `POST /quizzes` (multipart, um campo `file` por arquivo) ou
 * `POST /quizzes/from-topic` (JSON).
 * Pode levar de segundos a alguns minutos: a IA gera as questões na hora.
 * Rejeita com `ApiError`, ou com o erro de abort quando `signal` cancela.
 */
export async function generateQuiz(source: QuizSource, signal?: AbortSignal): Promise<Quiz> {
  const { path, init } = source.kind === "files" ? filesRequest(source) : topicRequest(source);

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, { ...init, method: "POST", signal });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new ApiError(
      "Não foi possível conectar ao servidor. Verifique sua conexão e se a API está rodando.",
    );
  }

  if (!response.ok) {
    throw new ApiError(await errorMessage(response, source.kind), response.status);
  }
  return (await response.json()) as Quiz;
}

function filesRequest(source: FilesSource): { path: string; init: RequestInit } {
  const body = new FormData();
  for (const file of source.files) body.append("file", file);
  body.append("questionCount", String(source.questionCount));
  body.append("difficulty", source.difficulty);
  // No multipart, a lista vai como texto: um JSON de strings.
  if (source.previousQuestions.length > 0) {
    body.append("previousQuestions", JSON.stringify(source.previousQuestions));
  }
  return { path: "/quizzes", init: { body } };
}

function topicRequest(source: TopicSource): { path: string; init: RequestInit } {
  return {
    path: "/quizzes/from-topic",
    init: {
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        topic: source.topic,
        questionCount: source.questionCount,
        difficulty: source.difficulty,
        previousQuestions: source.previousQuestions,
      }),
    },
  };
}

/**
 * A API responde `{ statusCode, message, error }`, com `message` em pt-BR,
 * inclusive no 422 do assunto recusado e no 429 do limite de simulados.
 */
async function errorMessage(response: Response, kind: QuizSource["kind"]): Promise<string> {
  if (response.status === 413 && kind === "files") {
    return totalTooLargeMessage();
  }
  if (response.status !== 500) {
    try {
      const body = (await response.json()) as { message?: string | string[] };
      let messages = [body.message ?? []].flat();
      // Na validação dos campos, o Nest põe o caminho antes ("topic: Escreva...").
      if (response.status === 400) {
        messages = messages.map((text) => text.replace(/^[A-Za-z][\w.]*: /, ""));
      }
      const message = messages.join(" ");
      if (message) return message;
    } catch {
      // Corpo que não é JSON: cai na mensagem genérica.
    }
  }
  if (response.status >= 500) {
    return "Não foi possível gerar o simulado agora. Tente novamente em instantes.";
  }
  return kind === "files"
    ? "Não foi possível gerar o simulado com este arquivo."
    : "Não foi possível gerar o simulado com este assunto.";
}
