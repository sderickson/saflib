/**
 * Scroll memory for the app's main area (the scroll container, not the
 * window, so vue-router's own scrollBehavior doesn't apply). Each history
 * entry's position is saved when you leave it and restored on Back/Forward;
 * a new page starts at the top.
 */
import type { Router } from "vue-router";

const MAIN = ".dev-site-main";
const MAX_WAIT_MS = 1500;

function main(): HTMLElement | null {
  return typeof document === "undefined" ? null : document.querySelector<HTMLElement>(MAIN);
}

/** Restore once the content is tall enough (data may still be rendering). */
function restore(el: HTMLElement, top: number) {
  const started = Date.now();
  const attempt = () => {
    if (el.scrollHeight - el.clientHeight >= top || Date.now() - started > MAX_WAIT_MS) {
      el.scrollTo({ top });
      return;
    }
    requestAnimationFrame(attempt);
  };
  requestAnimationFrame(attempt);
}

export function installMainScrollMemory(router: Router): void {
  const positions = new Map<string, number>();
  let poppedState = false;
  if (typeof window !== "undefined") window.addEventListener("popstate", () => (poppedState = true));

  router.beforeEach((_to, from) => {
    const el = main();
    if (el && from.matched.length) positions.set(from.fullPath, el.scrollTop);
  });
  router.afterEach((to, from) => {
    const el = main();
    const wasPop = poppedState;
    poppedState = false;
    if (!el) return;
    const saved = positions.get(to.fullPath);
    if (wasPop && saved !== undefined) restore(el, saved);
    else if (to.path !== from.path) el.scrollTo({ top: 0 });
  });
}
