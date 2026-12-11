import { MAX_TOPIC_CHARS, MIN_TOPIC_CHARS } from "@/lib/upload-rules";

interface TopicFieldProps {
  value: string;
  onChange: (value: string) => void;
  disabled: boolean;
}

/** O assunto do simulado, de `MIN_TOPIC_CHARS` a `MAX_TOPIC_CHARS`. Enter envia. */
export function TopicField({ value, onChange, disabled }: TopicFieldProps) {
  return (
    <div className="mt-6">
      <label htmlFor="assunto" className="text-sm font-medium">
        Assunto
      </label>
      <textarea
        id="assunto"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          // Enter envia; Shift+Enter quebra a linha. Fora de uma composição
          // (acentos e teclados de outros idiomas usam Enter para confirmar).
          if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
            event.preventDefault();
            event.currentTarget.form?.requestSubmit();
          }
        }}
        disabled={disabled}
        rows={3}
        maxLength={MAX_TOPIC_CHARS}
        placeholder="Ex.: Revolução Francesa, equações do 2º grau, fotossíntese"
        aria-describedby="assunto-ajuda"
        className="mt-1.5 block w-full resize-none rounded-xl border border-ink/10 bg-card px-3 py-2.5 text-base placeholder:text-ink/60 disabled:opacity-60"
      />
      <div className="mt-1.5 flex items-start justify-between gap-3 text-xs text-ink/60">
        <p id="assunto-ajuda">
          De {MIN_TOPIC_CHARS} a {MAX_TOPIC_CHARS} caracteres. A IA usa o conhecimento geral sobre o
          tema: para cobrar o que está na sua apostila, envie o arquivo.
        </p>
        <p aria-hidden="true" className="shrink-0 tabular-nums">
          {value.length}/{MAX_TOPIC_CHARS}
        </p>
      </div>
    </div>
  );
}
