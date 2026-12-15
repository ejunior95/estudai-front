"use client";

import Image from "next/image";
import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";
import { buttonClass } from "@/components/ui/button";
import { CheckIcon, CopyIcon, XIcon } from "@/components/ui/icons";
import { PIX } from "@/lib/site";

interface PixSupportProps {
  /** Classes do botão que abre a janela. */
  className: string;
  /** Conteúdo do botão que abre a janela. */
  children: ReactNode;
}

/**
 * O botão de apoio ao projeto e a janela com o QR Code do Pix e o Copia e Cola.
 * Cada uso tem a sua janela: o cartão do resultado e o rodapé.
 */
export function PixSupport({ className, children }: PixSupportProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");

  // Com o `<Activity>`, a rota escondida continua na página. Uma janela modal
  // aberta nela sumiria da tela e seguiria bloqueando a rota nova: feche-a.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    return () => dialog?.close();
  }, []);

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(PIX.copyPaste);
      setCopyState("copied");
    } catch {
      // Sem permissão ou fora de HTTPS: o código aparece para copiar à mão.
      setCopyState("failed");
    }
  }

  // Clique no fundo escurecido: o alvo é o próprio `<dialog>`, que não tem padding.
  function closeOnBackdrop(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget) event.currentTarget.close();
  }

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => dialogRef.current?.showModal()}
        className={className}
      >
        {children}
      </button>
      {/* As classes de texto não vêm de quem usa: o rodapé é menor e mais claro. */}
      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        onClose={() => setCopyState("idle")}
        onClick={closeOnBackdrop}
        className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-3xl bg-card text-center text-base text-ink shadow-2xl backdrop:bg-black/70 dark:ring-1 dark:ring-white/10"
      >
        <div className="relative p-6">
          <button
            type="button"
            aria-label="Fechar"
            onClick={() => dialogRef.current?.close()}
            className="absolute top-3 right-3 cursor-pointer rounded-lg p-2 text-ink/60 transition-colors hover:bg-ink/5 hover:text-ink"
          >
            <XIcon className="size-5" />
          </button>
          <h2 id={titleId} className="px-8 font-display text-xl font-bold">
            Apoie o EstudAI
          </h2>
          <p className="mt-2 text-sm text-ink/70">
            O EstudAI é gratuito, mas cada simulado tem um custo de IA. Qualquer valor ajuda.
          </p>
          {/* O SVG tem fundo branco, também no tema escuro: sem ele, a leitura falha. */}
          <Image
            src={PIX.qrCode}
            alt="QR Code do Pix para apoiar o EstudAI"
            width={228}
            height={228}
            className="mx-auto mt-4 rounded-xl"
          />
          <p className="mt-3 text-sm text-ink/70">
            Leia o QR Code no app do seu banco ou copie o código.
          </p>
          <button type="button" onClick={copyCode} className={buttonClass("primary", "mt-3 w-full")}>
            {copyState === "copied" ? (
              <CheckIcon className="size-5" />
            ) : (
              <CopyIcon className="size-5" />
            )}
            {copyState === "copied" ? "Código copiado" : "Copiar Pix Copia e Cola"}
          </button>
          {/* A região existe sempre, para o leitor de tela anunciar o resultado da cópia. */}
          <div role="status">
            {copyState === "copied" && (
              <p className="mt-2 text-sm text-ink/70">
                Agora cole no app do seu banco, em Pix Copia e Cola.
              </p>
            )}
            {copyState === "failed" && (
              <>
                <p className="mt-3 text-sm">
                  Não deu para copiar sozinho. Selecione o código abaixo e copie.
                </p>
                <p className="mt-2 rounded-lg bg-ink/5 p-2 text-left font-mono text-xs break-all select-all">
                  {PIX.copyPaste}
                </p>
              </>
            )}
          </div>
          <p className="mt-4 text-xs text-ink/60">
            Antes de confirmar, veja se quem recebe é{" "}
            <span className="font-semibold text-ink">{PIX.receiverName}</span>.
          </p>
        </div>
      </dialog>
    </>
  );
}
