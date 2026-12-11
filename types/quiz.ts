/**
 * Contrato de `POST /api/quizzes` e `POST /api/quizzes/from-topic`. Espelho de
 * `QuizResponse` em estudai-back/src/quizzes/quiz.mapper.ts: mude os dois juntos.
 */
export type Difficulty = "easy" | "medium" | "hard" | "mixed";

export type OptionId = "A" | "B" | "C" | "D";

export interface QuizOption {
  id: OptionId;
  text: string;
}

/** Termo do enunciado, com a explicação que o aluno vê ao tocar nele. */
export interface KeyTerm {
  /** Aparece em `statement` exatamente assim, como palavra inteira. */
  term: string;
  definition: string;
}

export interface QuizQuestion {
  id: number;
  statement: string;
  options: QuizOption[];
  correctOptionId: OptionId;
  /** Ajuda para pensar na resposta, sem entregá-la. */
  hint: string;
  explanation: string;
  /**
   * De 0 a 3, na ordem do enunciado e sem sobreposição. Vazia quando a IA não
   * sugere termos e nos simulados antigos, que não têm o campo.
   */
  keyTerms: KeyTerm[];
}

/** Vídeo do YouTube sugerido para revisar o assunto. */
export interface Video {
  id: string;
  title: string;
  channelTitle: string;
  url: string;
  thumbnailUrl: string;
}

export interface Quiz {
  id: string;
  title: string;
  /** O assunto digitado, no simulado por assunto; `null` quando veio de arquivos. */
  topic: string | null;
  /** Nomes dos arquivos enviados, na ordem do envio. Vazio no simulado por assunto. */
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
  /** Termos que a IA sugeriu para buscar vídeos, para o link de busca do YouTube. */
  videoSearchQuery: string;
  /** De 0 a 4. Vazia quando o back não tem a chave do YouTube ou a busca falha. */
  videos: Video[];
  questions: QuizQuestion[];
}
