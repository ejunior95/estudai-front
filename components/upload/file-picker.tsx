"use client";

import { useRef, useState, type DragEvent } from "react";
import { XIcon } from "@/components/ui/icons";
import { formatFileSize, plural } from "@/lib/format";
import {
  ACCEPT_ATTRIBUTE,
  addFiles,
  fileExtension,
  fileKey,
  MAX_FILES,
  MAX_UPLOAD_BYTES,
  MAX_UPLOAD_MB,
  totalSize,
} from "@/lib/upload-rules";

interface FilePickerProps {
  files: readonly File[];
  onChange: (files: File[]) => void;
  /** Por que um arquivo ficou de fora, ou `null` para limpar o erro. */
  onError: (error: string | null) => void;
  disabled: boolean;
}

/**
 * Escolha de até `MAX_FILES` arquivos, por clique ou arrastando, em várias
 * vezes, com a lista dos escolhidos e o total usado de `MAX_UPLOAD_MB`.
 */
export function FilePicker({ files, onChange, onError, disabled }: FilePickerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [dragging, setDragging] = useState(false);
  const full = files.length >= MAX_FILES;
  const size = totalSize(files);
  const sizePercent = Math.min(100, (size / MAX_UPLOAD_BYTES) * 100);

  function selectFiles(candidates: FileList | null) {
    if (!candidates?.length) return;
    const selection = addFiles(files, Array.from(candidates));
    onChange(selection.files);
    onError(selection.error);
  }

  function removeFile(index: number) {
    // O foco vai para o botão do arquivo que ocupa o lugar do removido (ou do
    // anterior, se era o último). Os itens têm `key`, então o botão focado
    // continua o mesmo depois do render. Sem outros arquivos, vai para o input.
    const buttons = listRef.current?.querySelectorAll<HTMLButtonElement>("button[data-remove]");
    const neighbor = buttons?.[index + 1] ?? buttons?.[index - 1];
    if (neighbor) neighbor.focus();
    else inputRef.current?.focus();

    onChange(files.filter((_, i) => i !== index));
    onError(null);
  }

  function handleDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setDragging(false);
    if (!disabled) selectFiles(event.dataTransfer.files);
  }

  const dropzoneState = dragging
    ? "border-primary bg-primary/5"
    : full
      ? "cursor-not-allowed border-ink/15 opacity-60"
      : files.length > 0
        ? "border-primary-soft hover:bg-primary/5"
        : "border-ink/15 hover:border-primary-soft hover:bg-primary/5";

  return (
    <>
      <label
        htmlFor="material"
        onDragOver={(event) => {
          event.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`mt-6 flex cursor-pointer flex-col items-center gap-3 rounded-2xl border-2 border-dashed px-4 text-center transition-colors has-focus-visible:border-primary ${files.length > 0 ? "py-5" : "py-8"} ${dropzoneState} ${disabled ? "pointer-events-none opacity-60" : ""}`}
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
          disabled={disabled || full}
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
                  disabled={disabled}
                  aria-label={`Remover ${file.name}`}
                  className="shrink-0 cursor-pointer rounded-lg p-2 text-ink/60 transition-colors hover:bg-ink/5 hover:text-ink disabled:cursor-not-allowed disabled:opacity-50"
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
    </>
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
