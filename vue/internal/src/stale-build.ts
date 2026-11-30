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

let reloading = false;
let pendingReload: ReturnType<typeof setTimeout> | undefined;
let installed = false;

/** True for the errors browsers (and Vite) raise when a lazy chunk fails to load. */
export function isChunkLoadError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error);
  return CHUNK_ERROR_PATTERNS.some((pattern) => pattern.test(message));
}

/**
 * True when `error` is a chunk-load failure and the page is reloading into the
 * new build because of it, so reporting it would only be deploy noise.
 */
export function isRecoveringFromStaleBuild(error: unknown): boolean {
  return reloading && isChunkLoadError(error);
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
 * Starts a reload into the new build, at `href` (default: the current page).
 * Returns false, without reloading, when one just happened: then the chunk is
 * missing from the new build too, and the error should surface.
 */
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
    window.location.assign(href);
  } else {
    // Wait a tick: a route change failing on the same chunk reports its
    // target right after this, and opening that beats reloading this page.
    pendingReload ??= setTimeout(() => window.location.reload(), 0);
  }
  return true;
}

/**
 * Reload into the new build when a lazy chunk fails to load: on a route
 * change, at the route being opened; otherwise, the current page. At most once
 * per 30 seconds, so a chunk the new build lacks too still surfaces as an
 * error. `createVueApp` installs this when given a router.
 */
export function installStaleBuildReload(router?: Router): void {
  if (typeof window === "undefined") return;
  if (!installed) {
    installed = true;
    window.addEventListener("vite:preloadError", (event) => {
      const payload = (event as Event & { payload?: unknown }).payload;
      if (isChunkLoadError(payload)) reloadIntoNewBuild();
    });
  }
  router?.onError((error, to) => {
    if (isChunkLoadError(error)) reloadIntoNewBuild(router.resolve(to).href);
  });
}
