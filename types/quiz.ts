/**
 * Contrato de `POST /api/quizzes`. Espelho de `QuizResponse` em
 * estudai-back/src/quizzes/quiz.mapper.ts: mude os dois juntos.
 */
export type Difficulty = "easy" | "medium" | "hard" | "mixed";

export type OptionId = "A" | "B" | "C" | "D";

export interface QuizOption {
  id: OptionId;
  text: string;
}

export interface QuizQuestion {
  id: number;
  statement: string;
  options: QuizOption[];
  correctOptionId: OptionId;
  explanation: string;
}

export interface Quiz {
  id: string;
  title: string;
  /** Nomes dos arquivos enviados, na ordem do envio. */
  sourceFileNames: string[];
  /**
   * @deprecated Use `sourceFileNames`. Os nomes unidos por ", "; o back mantém
   * o campo para abas com o front antigo.
   */
  sourceFileName: string;
  /** ISO 8601. */
  createdAt: string;
  difficulty: Difficulty;
  /** O material era longo e só o início dos arquivos mais longos foi usado. */
  truncated: boolean;
  questions: QuizQuestion[];
}
