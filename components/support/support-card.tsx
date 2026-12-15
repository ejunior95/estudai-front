import { PixSupport } from "@/components/support/pix-support";
import { buttonClass } from "@/components/ui/button";
import { HeartIcon } from "@/components/ui/icons";

/** O pedido de apoio no fim do simulado, entre o resultado e os vídeos. */
export function SupportCard() {
  return (
    <aside
      aria-label="Apoie o EstudAI"
      className="mt-4 flex flex-col gap-3 rounded-2xl border border-ink/5 bg-card p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:p-5 dark:border-ink/10"
    >
      <p>
        <span className="block font-semibold">O EstudAI te ajudou?</span>
        <span className="text-sm text-ink/60">Apoie o projeto com um Pix de qualquer valor.</span>
      </p>
      <PixSupport className={buttonClass("secondary", "shrink-0")}>
        <HeartIcon className="size-5 text-primary dark:text-primary-soft" />
        Apoiar com Pix
      </PixSupport>
    </aside>
  );
}
