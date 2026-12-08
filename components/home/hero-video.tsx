"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { PauseIcon, PlayIcon } from "@/components/ui/icons";

/**
 * Sem fonte que case com a media query, o navegador fica no poster e não baixa
 * o vídeo. Esconder com CSS (`motion-reduce:hidden`) não impediria o download.
 */
const MOTION_OK = "(prefers-reduced-motion: no-preference)";

/**
 * Vídeo de fundo da home, em loop, com uma camada na cor `surface` por cima
 * para manter o contraste do texto nos dois temas. Vai dentro de um contêiner
 * `relative isolate`, depois do conteúdo: o botão de pausar fica por último na
 * ordem do Tab.
 */
export function HeroVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(false);

  // Rota visitada fica num <Activity> oculto, com `display: none`, e isso não
  // para o vídeo. A limpeza pausa ao ocultar e ao pausar pelo botão; o setup
  // retoma ao mostrar de novo, se o aluno não tiver pausado.
  useLayoutEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (!paused && video.currentSrc) {
      // Rejeita se o navegador bloquear o autoplay: o poster continua na tela.
      video.play().catch(() => {});
    }
    return () => video.pause();
  }, [paused]);

  return (
    <>
      <div aria-hidden="true" className="absolute inset-0 -z-10 overflow-hidden">
        <video
          ref={videoRef}
          autoPlay
          muted
          loop
          playsInline
          poster="/bg/hero-poster.webp"
          tabIndex={-1}
          className="size-full object-cover"
        >
          <source
            src="/bg/hero-loop.av1.mp4"
            type='video/mp4; codecs="av01.0.04M.08"'
            media={MOTION_OK}
          />
          <source src="/bg/hero-loop.mp4" type="video/mp4" media={MOTION_OK} />
        </video>
        {/* 90% onde fica o texto, para o contraste valer sobre qualquer quadro. */}
        <div className="absolute inset-0 bg-surface/90 lg:bg-transparent lg:bg-linear-to-r lg:from-surface/90 lg:from-50% lg:to-surface/65" />
        {/* Funde o fim do vídeo com o fundo da página, antes do rodapé. */}
        <div className="absolute inset-0 bg-linear-to-b from-transparent from-75% to-surface" />
      </div>

      <button
        type="button"
        onClick={() => setPaused((value) => !value)}
        aria-label={paused ? "Retomar o vídeo de fundo" : "Pausar o vídeo de fundo"}
        title={paused ? "Retomar o vídeo de fundo" : "Pausar o vídeo de fundo"}
        className="absolute right-4 bottom-1 flex size-8 cursor-pointer items-center justify-center rounded-full bg-card/80 text-ink/60 ring-1 ring-ink/10 transition-colors hover:text-ink hover:ring-primary-soft sm:bottom-4 motion-reduce:hidden"
      >
        {paused ? <PlayIcon className="size-4" /> : <PauseIcon className="size-4" />}
      </button>
    </>
  );
}
