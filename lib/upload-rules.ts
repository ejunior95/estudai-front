import type { Difficulty } from "@/types/quiz";

/** Formatos aceitos. O back valida de novo, pelo conteúdo de cada arquivo. */
export const ACCEPTED_EXTENSIONS = ["pdf", "docx", "doc", "txt", "md"];
export const ACCEPT_ATTRIBUTE = ACCEPTED_EXTENSIONS.map((ext) => `.${ext}`).join(",");

/** Arquivos por envio. Manter igual ao MAX_FILES do back (`quizzes.schemas.ts`). */
export const MAX_FILES = 5;

/** Total de todos os arquivos do envio. Manter igual ao MAX_UPLOAD_MB do back. */
export const MAX_UPLOAD_MB = 10;
export const MAX_UPLOAD_BYTES = MAX_UPLOAD_MB * 1024 * 1024;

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

/** Mesmo texto do 413 do back (`material-files.pipe.ts`). */
export function totalTooLargeMessage(): string {
  return `Os arquivos passam de ${MAX_UPLOAD_MB} MB no total. Envie menos arquivos ou uma parte do material por vez.`;
}

/** Extensão em minúsculas, sem o ponto ("" se não houver). */
export function fileExtension(fileName: string): string {
  const dot = fileName.lastIndexOf(".");
  return dot === -1 ? "" : fileName.slice(dot + 1).toLowerCase();
}

/** Identifica um arquivo escolhido: serve de `key` e para ignorar duplicados. */
export function fileKey(file: File): string {
  return `${file.name}:${file.size}:${file.lastModified}`;
}

export function totalSize(files: readonly File[]): number {
  return files.reduce((sum, file) => sum + file.size, 0);
}

/** Mensagem de erro para a tela, ou `null` se o arquivo, sozinho, pode ser enviado. */
export function validateFile(file: File): string | null {
  if (!ACCEPTED_EXTENSIONS.includes(fileExtension(file.name))) {
    return `"${file.name}": formato não suportado. Envie arquivos PDF, DOCX, DOC, TXT ou MD.`;
  }
  if (file.size === 0) {
    return `"${file.name}" está vazio.`;
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return `"${file.name}" passa de ${MAX_UPLOAD_MB} MB, o limite do envio. Envie uma parte do material por vez.`;
  }
  return null;
}

export interface FileSelection {
  files: File[];
  /** Por que o primeiro arquivo recusado ficou de fora, ou `null`. */
  error: string | null;
}

/**
 * Junta `incoming` aos arquivos já escolhidos. Duplicados são ignorados. Cada
 * arquivo novo entra, na ordem, se for válido e ainda couber em `MAX_FILES` e
 * no total de `MAX_UPLOAD_MB`; os outros ficam de fora, e a mensagem do
 * primeiro deles vai em `error`.
 */
export function addFiles(current: readonly File[], incoming: readonly File[]): FileSelection {
  const files = [...current];
  let size = totalSize(files);
  let error: string | null = null;

  for (const file of incoming) {
    if (files.some((chosen) => fileKey(chosen) === fileKey(file))) continue;
    const problem =
      validateFile(file) ??
      (files.length >= MAX_FILES
        ? `Escolha no máximo ${MAX_FILES} arquivos por simulado.`
        : size + file.size > MAX_UPLOAD_BYTES
          ? totalTooLargeMessage()
          : null);
    if (problem) {
      error ??= problem;
      continue;
    }
    files.push(file);
    size += file.size;
  }
  return { files, error };
}
