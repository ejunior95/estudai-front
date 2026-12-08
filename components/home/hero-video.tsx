"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { PauseIcon, PlayIcon } from "@/components/ui/icons";

/**
 * Sem fonte que case com a media query, o navegador fica no poster e não baixa
 * o vídeo. Esconder com CSS (`motion-reduce:hidden`) não impediria o download.
 */
const MOTION_OK = "(prefers-reduced-motion: no-preference)";

/**
 * Celular tem vídeo próprio. A media query só vale na escolha da fonte, no
 * carregamento: redimensionar a janela depois não troca o vídeo.
 */
const MOBILE = `${MOTION_OK} and (max-width: 767px)`;

/**
 * Vídeo de fundo da home, em loop, quase transparente sobre o fundo `surface`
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
      <div aria-hidden="true" className="absolute h-full inset-0 -z-10 overflow-hidden">
        <video
          ref={videoRef}
          autoPlay
          muted
          loop
          playsInline
          poster="/bg/hero-poster.webp"
          tabIndex={-1}
          // O contraste vem de uma máscara no próprio vídeo, sobre o fundo
          // `surface`, e não de camadas por cima: assim o filtro não tem como
          // desencontrar do vídeo ao redimensionar. Opacidade de 10% equivale a
          // `surface` a 90% por cima; as máscaras se multiplicam (`intersect`).
          // - Até lg: 10% em tudo, sumindo do fim para o rodapé.
          // - Do lg em diante: 10% até a metade, subindo a 35% na borda direita.
          className="block size-full object-cover mask-b-from-black/10 mask-b-from-75% lg:mask-b-from-black lg:mask-r-from-black/10 lg:mask-r-from-50% lg:mask-r-to-black/35"
        >
          <source src="/bg/hero-loop-mobile.mp4" type="video/mp4" media={MOBILE} />
          <source
            src="/bg/hero-loop.av1.mp4"
            type='video/mp4; codecs="av01.0.04M.08"'
            media={MOTION_OK}
          />
          <source src="/bg/hero-loop.mp4" type="video/mp4" media={MOTION_OK} />
        </video>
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
