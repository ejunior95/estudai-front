import type { Difficulty } from "@/types/quiz";

/** Formatos aceitos. O back valida de novo, pelo conteúdo do arquivo. */
export const ACCEPTED_EXTENSIONS = ["pdf", "docx", "doc", "txt", "md"];
export const ACCEPT_ATTRIBUTE = ACCEPTED_EXTENSIONS.map((ext) => `.${ext}`).join(",");

/** Manter igual ao MAX_UPLOAD_MB do back. */
export const MAX_UPLOAD_MB = 10;

export const QUESTION_COUNT_OPTIONS = [5, 10, 15, 20];
export const DEFAULT_QUESTION_COUNT = 10;

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  mixed: "Mista",
  easy: "Fácil",
  medium: "Média",
  hard: "Difícil",
};

export const DIFFICULTY_OPTIONS = (Object.keys(DIFFICULTY_LABELS) as Difficulty[]).map(
  (value) => ({ value, label: DIFFICULTY_LABELS[value] }),
);

/** Mensagem de erro para a tela, ou `null` se o arquivo pode ser enviado. */
export function validateFile(file: File): string | null {
  const extension = file.name.includes(".")
    ? file.name.split(".").pop()!.toLowerCase()
    : "";
  if (!ACCEPTED_EXTENSIONS.includes(extension)) {
    return "Formato não suportado. Envie um arquivo PDF, DOCX, DOC, TXT ou MD.";
  }
  if (file.size === 0) {
    return "O arquivo está vazio.";
  }
  if (file.size > MAX_UPLOAD_MB * 1024 * 1024) {
    return `O arquivo passa de ${MAX_UPLOAD_MB} MB. Envie uma parte do material por vez.`;
  }
  return null;
}
