import Link from "next/link";
import { PixSupport } from "@/components/support/pix-support";
import { GitHubIcon, GlobeIcon, HeartIcon, LinkedInIcon } from "@/components/ui/icons";
import { AUTHOR } from "@/lib/site";

const PROFILES = [
  { label: "GitHub", href: AUTHOR.github, Icon: GitHubIcon },
  { label: "LinkedIn", href: AUTHOR.linkedin, Icon: LinkedInIcon },
  { label: "Portfólio", href: AUTHOR.portfolio, Icon: GlobeIcon },
];

/** Aviso sobre a IA, o crédito com os perfis e o portfólio do autor, o apoio e a privacidade. */
export function SiteFooter() {
  return (
    <footer className="border-t border-ink/5 dark:border-ink/10">
      <div className="mx-auto flex w-full max-w-5xl flex-col items-center gap-3 px-4 py-6 text-center text-sm text-ink/60 sm:px-6">
        <p>
          As questões são geradas por IA e podem conter erros. Confira com o seu material ou com
          fontes confiáveis.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
          <p className="flex items-center gap-1">
            <span>
              Feito por <span className="font-semibold text-ink">{AUTHOR.name}</span>
            </span>
            {PROFILES.map(({ label, href, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${label} de ${AUTHOR.name} (abre em nova aba)`}
                title={label}
                className="rounded-lg p-1.5 transition-colors hover:bg-ink/5 hover:text-ink"
              >
                <Icon className="size-5" />
              </a>
            ))}
          </p>
          <span aria-hidden="true" className="max-sm:hidden">
            ·
          </span>
          {/* Juntos: no celular, os dois descem para a mesma linha, sem "·" solto. */}
          <div className="flex items-center gap-x-3">
            <PixSupport className="flex cursor-pointer items-center gap-1 underline-offset-4 hover:text-ink hover:underline">
              <HeartIcon className="size-4 text-primary dark:text-primary-soft" />
              Apoiar o projeto
            </PixSupport>
            <span aria-hidden="true">·</span>
            <Link href="/privacidade" className="underline-offset-4 hover:text-ink hover:underline">
              Privacidade
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
