import { HeroVideo } from "@/components/home/hero-video";
import { UploadForm } from "@/components/upload/upload-form";

const STEPS = [
  {
    title: "Envie seu material ou um assunto",
    text: "Apostila, resumo ou anotações em PDF, Word, TXT ou Markdown, ou só o tema que você quer treinar.",
  },
  {
    title: "A IA monta as questões",
    text: "Múltipla escolha sobre o seu conteúdo, com uma dica em cada questão.",
  },
  {
    title: "Responda e aprenda",
    text: "Veja na hora se acertou, com a explicação, e no final a sua nota, vídeos para revisar e um novo simulado.",
  },
];

export default function Home() {
  return (
    <div className="relative isolate flex-1">
      <div className="mx-auto grid w-full max-w-5xl items-start gap-10 px-4 py-10 sm:px-6 sm:py-16 lg:grid-cols-[1fr_minmax(0,28rem)] lg:gap-14">
        <section>
          <h1 className="mt-5 font-display text-4xl leading-tight font-extrabold tracking-tight sm:text-5xl">
            Transforme seu <span className="text-primary dark:text-primary-soft">material</span> em um{" "}
            <span className="text-energy">simulado</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg text-ink/70">
            Envie o conteúdo que você está estudando, ou só o assunto, e treine com
            questões feitas para ele, com correção na hora e explicação de cada resposta.
          </p>

          <ol className="mt-10 space-y-5">
            {STEPS.map((step, index) => (
              <li key={step.title} className="flex gap-4">
                <span className="flex size-14 text-2xl border shrink-0 items-center justify-center rounded-2xl bg-night font-display font-bold text-energy">
                  {index + 1}
                </span>
                <div>
                  <p className="font-bold text-lg">{step.title}</p>
                  <p className="text-ink/60">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <UploadForm />
      </div>

      <HeroVideo />
    </div>
  );
}
