import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createMemoryHistory, createRouter } from "vue-router";
import { createStaleBuildReload, isChunkLoadError } from "./stale-build.ts";

const chunkError = () =>
  new TypeError(
    "error loading dynamically imported module: https://admin.example.com/assets/IssuesPage-BFYHRpSx.js",
  );

// State (listener, reload in progress) is per page load, so each test makes
// its own page: its own event target and location.
let events: EventTarget;
const assign = vi.fn();
const reload = vi.fn();
function load() {
  const s = createStaleBuildReload({ events, location: { assign, reload } });
  return { isChunkLoadError, installStaleBuildReload: s.install, isRecoveringFromStaleBuild: s.isRecovering };
}

function firePreloadError(payload: unknown) {
  const event = new Event("vite:preloadError", { cancelable: true });
  (event as Event & { payload?: unknown }).payload = payload;
  events.dispatchEvent(event);
}

function routerWithBrokenPage() {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: "/", component: { template: "<div />" } },
      {
        path: "/issues",
        component: () => {
          firePreloadError(chunkError());
          return Promise.reject(chunkError());
        },
      },
    ],
  });
}

describe("stale-build", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    sessionStorage.clear();
    assign.mockClear();
    reload.mockClear();
    events = new EventTarget();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("recognizes each browser's chunk-load error", async () => {
    const { isChunkLoadError } = load();
    expect(isChunkLoadError(new TypeError("Failed to fetch dynamically imported module: x.js"))).toBe(true);
    expect(isChunkLoadError(chunkError())).toBe(true);
    expect(isChunkLoadError(new TypeError("Importing a module script failed."))).toBe(true);
    expect(isChunkLoadError(new Error("Unable to preload CSS for /assets/x.css"))).toBe(true);
    expect(isChunkLoadError(new Error("Cannot read properties of undefined"))).toBe(false);
  });

  it("opens the route being navigated to, in the new build", async () => {
    const { installStaleBuildReload, isRecoveringFromStaleBuild } = load();
    const router = routerWithBrokenPage();
    installStaleBuildReload(router);
    await router.push("/");

    await router.push("/issues").catch(() => {});
    vi.runAllTimers();

    expect(assign).toHaveBeenCalledWith("/issues");
    expect(reload).not.toHaveBeenCalled();
    expect(isRecoveringFromStaleBuild(chunkError())).toBe(true);
    expect(isRecoveringFromStaleBuild(new Error("unrelated"))).toBe(false);
  });

  it("reloads the current page for a chunk loaded outside navigation", async () => {
    const { installStaleBuildReload } = load();
    installStaleBuildReload();

    firePreloadError(chunkError());
    vi.runAllTimers();

    expect(reload).toHaveBeenCalledOnce();
  });

  it("lets the error surface when it just reloaded for one", async () => {
    sessionStorage.setItem("saf:stale-build-reloaded-at", String(Date.now() - 5_000));
    const { installStaleBuildReload, isRecoveringFromStaleBuild } = load();
    installStaleBuildReload();

    firePreloadError(chunkError());
    vi.runAllTimers();

    expect(reload).not.toHaveBeenCalled();
    expect(isRecoveringFromStaleBuild(chunkError())).toBe(false);
  });
});
