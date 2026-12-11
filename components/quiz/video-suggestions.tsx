import Image from "next/image";
import { ExternalLinkIcon, PlayIcon } from "@/components/ui/icons";
import type { Quiz } from "@/types/quiz";

/**
 * Vídeos do YouTube para revisar, no fim do simulado. O back busca até 4; sem
 * vídeos (sem a chave do YouTube ou com a busca falhando), fica só o link de
 * busca. Simulados antigos, sem termos de busca, não mostram a seção.
 */
export function VideoSuggestions({ quiz }: { quiz: Quiz }) {
  const { videos, videoSearchQuery } = quiz;
  if (!videoSearchQuery) return null;
  const searchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(videoSearchQuery)}`;

  return (
    <section aria-labelledby="videos-titulo" className="mt-10">
      <h2 id="videos-titulo" className="font-display text-xl font-bold">
        Vídeos para revisar
      </h2>
      <p className="mt-1 text-sm text-ink/60">
        Aulas sobre o assunto no YouTube, para fixar o que você treinou.
      </p>

      {videos.length > 0 && (
        <ul className="mt-4 grid gap-4 sm:grid-cols-2">
          {videos.map((video) => (
            <li key={video.id}>
              <a
                href={video.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex h-full flex-col overflow-hidden rounded-2xl border border-ink/5 bg-card shadow-sm transition-colors hover:border-primary-soft dark:border-ink/10"
              >
                <span className="relative block aspect-video overflow-hidden bg-ink/5">
                  {/*
                   * `unoptimized`: a miniatura vem direto do YouTube, sem passar
                   * pelo otimizador de imagens (nem pela cota dele na Vercel), e
                   * dispensa `images.remotePatterns`. Em 4:3 com faixas pretas:
                   * o `object-cover` corta as faixas. `eager`: a seção só existe
                   * no fim, logo abaixo do resultado, e ao recarregar ali a
                   * miniatura pode ser o maior elemento da tela (LCP).
                   */}
                  <Image
                    src={video.thumbnailUrl}
                    alt=""
                    width={480}
                    height={360}
                    unoptimized
                    loading="eager"
                    className="size-full object-cover transition-transform duration-300 motion-safe:group-hover:scale-105"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 flex items-center justify-center"
                  >
                    <span className="flex size-12 items-center justify-center rounded-full bg-night/75 text-white transition-colors group-hover:bg-primary">
                      <PlayIcon fill="currentColor" className="size-6 translate-x-px" />
                    </span>
                  </span>
                </span>
                <span className="flex flex-1 flex-col gap-1 p-4">
                  <span className="line-clamp-2 font-semibold leading-snug">{video.title}</span>
                  {video.channelTitle && (
                    <span className="text-sm text-ink/60">{video.channelTitle}</span>
                  )}
                  <span className="sr-only"> (abre o YouTube em nova aba)</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      )}

      <a
        href={searchUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline dark:text-primary-soft"
      >
        {videos.length > 0 ? "Ver mais no YouTube" : "Buscar vídeos no YouTube"}
        <ExternalLinkIcon className="size-4" />
        <span className="sr-only"> (abre em nova aba)</span>
      </a>
      <p className="mt-2 text-xs text-ink/60">
        Sugestões do YouTube, sem revisão do EstudAI.
      </p>
    </section>
  );
}
