/**
 * Tema claro ou escuro. A escolha do aluno fica no localStorage; sem escolha,
 * vale a do sistema. O tema vai em `data-theme` no <html>, e os tokens de
 * app/globals.css trocam de valor com ele.
 *
 * Sem hooks aqui: o layout (Server Component) importa THEME_SCRIPT. O hook
 * fica no ThemeToggle.
 */
export type Theme = "light" | "dark";

const STORAGE_KEY = "estudai:tema";
const CHANGE_EVENT = "estudai:tema-alterado";
const DARK_QUERY = "(prefers-color-scheme: dark)";

/**
 * Roda no <head>, antes da primeira pintura, para a página não piscar no tema
 * errado. Segue a mesma regra de resolveTheme().
 */
export const THEME_SCRIPT = `(function(){var t=null;try{t=localStorage.getItem(${JSON.stringify(STORAGE_KEY)})}catch(e){}var d=t==="dark"||(t!=="light"&&window.matchMedia(${JSON.stringify(DARK_QUERY)}).matches);document.documentElement.setAttribute("data-theme",d?"dark":"light")})()`;

function storedTheme(): Theme | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === "light" || value === "dark" ? value : null;
  } catch {
    return null;
  }
}

/** O tema escolhido ou, sem escolha, o do sistema. Só no navegador. */
export function resolveTheme(): Theme {
  return storedTheme() ?? (window.matchMedia(DARK_QUERY).matches ? "dark" : "light");
}

/** O tema que está na tela. */
export function appliedTheme(): Theme {
  return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
}

/** Guarda a escolha do aluno e avisa quem acompanha o tema. */
export function saveTheme(theme: Theme): void {
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // Sem localStorage, a escolha não persiste.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

/** Aplica o tema no <html>, de uma vez. */
export function applyTheme(theme: Theme): void {
  const root = document.documentElement;
  if (root.getAttribute("data-theme") === theme) return;
  // Sem transições durante a troca: senão, os elementos com `transition-colors`
  // mudam de cor depois do resto da página. O estilo sai dois quadros depois,
  // quando as cores novas já foram calculadas.
  const pause = document.createElement("style");
  pause.textContent = "*,*::before,*::after{transition:none!important}";
  document.head.append(pause);
  root.setAttribute("data-theme", theme);
  requestAnimationFrame(() => requestAnimationFrame(() => pause.remove()));
}

/** Avisa quando o tema pode ter mudado: aqui, em outra aba ou no sistema. */
export function subscribeTheme(onChange: () => void): () => void {
  const media = window.matchMedia(DARK_QUERY);
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  media.addEventListener("change", onChange);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
    media.removeEventListener("change", onChange);
  };
}
