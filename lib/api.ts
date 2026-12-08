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

export interface GenerateQuizInput {
  /** De 1 a `MAX_FILES`, já validados por `addFiles()`. */
  files: readonly File[];
  questionCount: number;
  difficulty: Difficulty;
}

/**
 * Envia o material e recebe o simulado (`POST /quizzes`, multipart, com um
 * campo `file` por arquivo).
 * Pode levar de segundos a alguns minutos: a IA gera as questões na hora.
 * Rejeita com `ApiError`, ou com o erro de abort quando `signal` cancela.
 */
export async function generateQuiz(
  input: GenerateQuizInput,
  signal?: AbortSignal,
): Promise<Quiz> {
  const body = new FormData();
  for (const file of input.files) body.append("file", file);
  body.append("questionCount", String(input.questionCount));
  body.append("difficulty", input.difficulty);

  let response: Response;
  try {
    response = await fetch(`${API_URL}/quizzes`, { method: "POST", body, signal });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new ApiError(
      "Não foi possível conectar ao servidor. Verifique sua conexão e se a API está rodando.",
    );
  }

  if (!response.ok) {
    throw new ApiError(await errorMessage(response), response.status);
  }
  return (await response.json()) as Quiz;
}

/** A API responde `{ statusCode, message, error }`, com `message` em pt-BR. */
async function errorMessage(response: Response): Promise<string> {
  if (response.status === 413) {
    return totalTooLargeMessage();
  }
  if (response.status !== 500) {
    try {
      const body = (await response.json()) as { message?: string | string[] };
      const message = [body.message ?? []].flat().join(" ");
      if (message) return message;
    } catch {
      // Corpo que não é JSON: cai na mensagem genérica.
    }
  }
  return response.status >= 500
    ? "Não foi possível gerar o simulado agora. Tente novamente em instantes."
    : "Não foi possível gerar o simulado com este arquivo.";
}
