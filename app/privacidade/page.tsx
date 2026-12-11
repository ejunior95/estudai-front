import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { buttonClass } from "@/components/ui/button";
import { AUTHOR } from "@/lib/site";

export const metadata: Metadata = {
  title: "Política de Privacidade",
  description:
    "Como o EstudAI trata o material, o assunto e os dados guardados no navegador, e como usa os YouTube API Services.",
};

const UPDATED_AT = "10 de dezembro de 2026";

/**
 * Exigida pelas políticas dos YouTube API Services: diz que o app usa esses
 * serviços, aponta para os Termos do YouTube e a Política de Privacidade do
 * Google e explica o que é coletado e o que fica no aparelho. Fica no rodapé e
 * abaixo do botão "Gerar simulado".
 */
export default function PrivacyPage() {
  return (
    <article className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <p className="text-sm font-semibold tracking-wide text-primary uppercase dark:text-primary-soft">
        EstudAI
      </p>
      <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
        Política de Privacidade
      </h1>
      <p className="mt-3 text-sm text-ink/60">Atualizada em {UPDATED_AT}.</p>
      <p className="mt-6 leading-relaxed text-ink/80">
        O EstudAI cria simulados com IA a partir do material ou do assunto que você envia. Não há
        cadastro nem login, e o servidor não guarda o seu material nem os seus simulados.
      </p>

      <Section title="O que você envia">
        <li>
          Os arquivos, ou o assunto digitado, vão para o servidor do EstudAI. Ele extrai o texto e o
          envia à DeepSeek, o serviço de IA que cria as questões. A DeepSeek é uma empresa
          estrangeira e trata esse texto conforme as políticas dela.
        </li>
        <li>
          O servidor mantém o material só na memória, durante a geração, e o descarta em seguida.
          Nada vai para disco nem para banco de dados.
        </li>
        <li>
          Ao gerar outro simulado do mesmo material, os arquivos vão de novo, junto com os enunciados
          das questões que você já respondeu, para a IA não repeti-las.
        </li>
        <li>Não envie dados pessoais, sigilosos ou de outras pessoas no material.</li>
      </Section>

      <Section title="O que fica no seu navegador">
        <li>
          O simulado e as suas respostas ficam no armazenamento da aba (sessionStorage) e somem
          quando você a fecha.
        </li>
        <li>
          Para você gerar outro simulado sem escolher tudo de novo, os arquivos ou o assunto dos 3
          últimos simulados ficam guardados neste navegador (IndexedDB) por até 24 horas.
        </li>
        <li>A escolha do tema claro ou escuro fica no localStorage.</li>
        <li>
          Esses dados só saem do aparelho quando você gera um simulado. Para apagá-los, limpe os
          dados deste site nas configurações do navegador.
        </li>
      </Section>

      <Section title="Vídeos do YouTube">
        <li>O EstudAI usa os YouTube API Services para sugerir vídeos no fim de cada simulado.</li>
        <li>
          Na busca, o servidor envia ao YouTube só os termos que a IA criou a partir do tema do
          simulado. O seu material e dados sobre você não vão para o YouTube.
        </li>
        <li>
          As miniaturas dos vídeos são carregadas direto dos servidores do YouTube, e os vídeos abrem
          no site do YouTube.
        </li>
        <li>
          Ao usar as sugestões de vídeos, você concorda com os{" "}
          <ExternalLink href="https://www.youtube.com/t/terms">
            Termos de Serviço do YouTube
          </ExternalLink>
          . A{" "}
          <ExternalLink href="https://policies.google.com/privacy">
            Política de Privacidade do Google
          </ExternalLink>{" "}
          explica como o Google trata os dados.
        </li>
      </Section>

      <Section title="Registros e limites">
        <li>
          Os registros do servidor e do serviço de monitoramento guardam só dados técnicos: a rota, o
          tempo de resposta, os erros e, nas requisições que falham, alguns cabeçalhos, como o tipo
          de navegador. Eles não incluem o material, o assunto, as questões, os termos de busca nem
          os nomes dos arquivos.
        </li>
        <li>
          O endereço IP serve para limitar a quantidade de simulados por rede. Ele fica só na memória
          do servidor, por até 24 horas.
        </li>
        <li>
          As plataformas que hospedam o EstudAI (Vercel e Railway) podem registrar dados de acesso,
          como o endereço IP, para operar e proteger o serviço.
        </li>
      </Section>

      <Section title="Cookies e rastreamento">
        <li>O EstudAI não usa cookies, anúncios nem ferramentas de rastreamento.</li>
      </Section>

      <Section title="Contato">
        <li>
          Dúvidas sobre esta política: fale com {AUTHOR.name} pelo{" "}
          <ExternalLink href={AUTHOR.github}>GitHub</ExternalLink>, pelo{" "}
          <ExternalLink href={AUTHOR.linkedin}>LinkedIn</ExternalLink> ou pelo{" "}
          <ExternalLink href={AUTHOR.portfolio}>portfólio</ExternalLink>.
        </li>
      </Section>

      <Link href="/" className={buttonClass("secondary", "mt-10")}>
        Voltar para o início
      </Link>
    </article>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="font-display text-xl font-bold">{title}</h2>
      <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed text-ink/80 marker:text-primary-soft">
        {children}
      </ul>
    </section>
  );
}

function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="font-medium text-primary underline underline-offset-2 hover:text-primary-strong dark:text-primary-soft dark:hover:text-white"
    >
      {children}
      <span className="sr-only"> (abre em nova aba)</span>
    </a>
  );
}
