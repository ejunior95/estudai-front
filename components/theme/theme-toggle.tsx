"use client";

import { useLayoutEffect, useSyncExternalStore } from "react";
import { MoonIcon, SunIcon } from "@/components/ui/icons";
import { applyTheme, appliedTheme, resolveTheme, saveTheme, subscribeTheme } from "@/lib/theme";

// No servidor e na hidratação o tema ainda não é conhecido.
const getServerTheme = () => undefined;

/**
 * Chave de tema claro/escuro. A posição e as cores vêm do CSS (`dark:`), então
 * já aparecem certas antes da hidratação.
 */
export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribeTheme, resolveTheme, getServerTheme);

  // O script do <head> aplica o tema antes da pintura. Este efeito o mantém
  // quando a escolha muda (aqui, em outra aba ou no sistema) e o reaplica em
  // dev, onde o Strict Mode limpa os atributos do <html> ao remontar.
  useLayoutEffect(() => {
    if (theme) applyTheme(theme);
  }, [theme]);

  return (
    <button
      type="button"
      role="switch"
      aria-checked={theme === "dark"}
      aria-label="Tema escuro"
      title="Tema escuro"
      // Lê o que está na tela: vale mesmo antes da hidratação terminar.
      onClick={() => saveTheme(appliedTheme() === "dark" ? "light" : "dark")}
      className="relative inline-flex h-8 w-14 shrink-0 cursor-pointer items-center rounded-full bg-ink/5 p-1 ring-1 ring-ink/15 transition-colors ring-inset hover:ring-primary-soft"
    >
      <span
        aria-hidden="true"
        className="absolute top-1 left-1 size-6 rounded-full bg-card shadow-sm ring-1 ring-ink/10 transition-transform duration-200 dark:translate-x-6"
      />
      <SunIcon className="relative size-6 p-1 text-energy dark:text-ink/40" />
      <MoonIcon className="relative size-6 p-1 text-ink/40 dark:text-primary-soft" />
    </button>
  );
}
