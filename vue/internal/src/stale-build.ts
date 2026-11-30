import type { Router } from "vue-router";

/**
 * After a deploy, an open tab still runs the previous build, whose lazily
 * loaded chunks (pages, their CSS) are gone from the server. The first page it
 * hasn't loaded yet fails to import. Reloading picks up the new build.
 */

/** Don't reload again within this long of the last stale-build reload. */
const RELOAD_GUARD_MS = 30_000;
const RELOADED_AT_KEY = "saf:stale-build-reloaded-at";

const CHUNK_ERROR_PATTERNS = [
  /Failed to fetch dynamically imported module/i, // Chromium
  /error loading dynamically imported module/i, // Firefox
  /Importing a module script failed/i, // Safari
  /Unable to preload CSS/i, // Vite's CSS preload
];

/** True for the errors browsers (and Vite) raise when a lazy chunk fails to load. */
export function isChunkLoadError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error);
  return CHUNK_ERROR_PATTERNS.some((pattern) => pattern.test(message));
}

function reloadedRecently(): boolean {
  try {
    const at = Number(sessionStorage.getItem(RELOADED_AT_KEY));
    return Number.isFinite(at) && Date.now() - at < RELOAD_GUARD_MS;
  } catch {
    return false;
  }
}

/**
 * The page's stale-build state: one per page load. A function rather than
 * module state so tests get a fresh one (with their own event target and
 * location) without resetting modules, which test files share here.
 */
export function createStaleBuildReload(
  page: { events?: EventTarget; location?: Pick<Location, "assign" | "reload"> } = {},
) {
  const events = () => page.events ?? window;
  const location = () => page.location ?? window.location;
  let reloading = false;
  let pendingReload: ReturnType<typeof setTimeout> | undefined;
  let listening = false;

  // Starts a reload into the new build, at `href` (default: the current page).
  // Returns false, without reloading, when one just happened: then the chunk
  // is missing from the new build too, and the error should surface.
  function reloadIntoNewBuild(href?: string): boolean {
    if (!reloading) {
      if (reloadedRecently()) return false;
      reloading = true;
      try {
        sessionStorage.setItem(RELOADED_AT_KEY, String(Date.now()));
      } catch {
        // Without storage there's no loop guard, but the reload still helps.
      }
    }
    if (href) {
      clearTimeout(pendingReload);
      location().assign(href);
    } else {
      // Wait a tick: a route change failing on the same chunk reports its
      // target right after this, and opening that beats reloading this page.
      pendingReload ??= setTimeout(() => location().reload(), 0);
    }
    return true;
  }

  return {
    /**
     * True when `error` is a chunk-load failure and the page is reloading
     * into the new build because of it, so reporting it would only be noise.
     */
    isRecovering: (error: unknown): boolean => reloading && isChunkLoadError(error),
    /**
     * Reload into the new build when a lazy chunk fails to load: on a route
     * change, at the route being opened; otherwise, the current page. At most
     * once per 30 seconds, so a chunk the new build lacks too still surfaces.
     */
    install(router?: Router): void {
      if (typeof window === "undefined") return;
      if (!listening) {
        listening = true;
        events().addEventListener("vite:preloadError", (event) => {
          const payload = (event as Event & { payload?: unknown }).payload;
          if (isChunkLoadError(payload)) reloadIntoNewBuild();
        });
      }
      router?.onError((error, to) => {
        if (isChunkLoadError(error)) reloadIntoNewBuild(router.resolve(to).href);
      });
    },
  };
}

const page = createStaleBuildReload();
/** This page's {@link createStaleBuildReload} `install`; `createVueApp` calls it with its router. */
export const installStaleBuildReload = page.install;
/** This page's {@link createStaleBuildReload} `isRecovering`. */
export const isRecoveringFromStaleBuild = page.isRecovering;
