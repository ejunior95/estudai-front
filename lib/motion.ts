/** Rolagem suave, ou instantânea para quem pediu menos movimento no sistema. */
export function scrollBehavior(): ScrollBehavior {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
}
