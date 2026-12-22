import type { Metadata } from "next";
import { Geist, Poppins } from "next/font/google";
import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { SiteFooter } from "@/components/layout/site-footer";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { AUTHOR } from "@/lib/site";
import { THEME_SCRIPT } from "@/lib/theme";
import "./globals.css";
import EasyChatWidget from "@/components/chatbot/EasyChatWidget";

const geist = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

/** Títulos e o nome no logo. */
const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

export const metadata: Metadata = {
  title: {
    default: "EstudAI: simulados a partir do seu material",
    template: "%s · EstudAI",
  },
  description:
    "Envie seu material de estudo, ou só o assunto, e receba um simulado de múltipla escolha gerado por IA, com dicas, correção e explicações.",
  authors: [{ name: AUTHOR.name, url: AUTHOR.github }],
  creator: AUTHOR.name,
};

// suppressHydrationWarning em <html> e <body>: o script do tema põe
// `data-theme` no <html>, e extensões do navegador (ex.: ColorZilla, com
// cz-shortcut-listen) injetam atributos nos dois antes da hidratação. Só vale
// para os atributos desses dois elementos, não para os filhos.
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`${geist.variable} ${poppins.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        {/* Aplica o tema antes da primeira pintura (veja lib/theme.ts). */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body
        className="flex min-h-full flex-col bg-surface font-sans text-ink"
        suppressHydrationWarning
      >
        <header className="sticky top-0 z-20 border-b border-ink/5 bg-card/85 backdrop-blur dark:border-ink/10">
          <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-4 sm:px-6">
            <Link href="/" aria-label="EstudAI, página inicial">
              <Logo size="sm" />
            </Link>
            <ThemeToggle />
          </div>
        </header>

        <main className="flex flex-1 flex-col">{children}</main>
        <EasyChatWidget />
        <SiteFooter />
      </body>
    </html>
  );
}
