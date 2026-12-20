import { afterEach, beforeEach, vi } from "vitest";

/**
 * Call during test setup to stub browser globals like ResizeObserver, matchMedia, location, and visualViewport.
 */
export const stubGlobals = () => {
  beforeEach(() => {
    stubGlobalsSetup();
  });

  afterEach(() => {
    stubGlobalsTeardown();
  });
};

class ResizeObserverMock {
  observe() {}
  unobserve() {}
  disconnect() {}
}

/**
 * Whether the window fits a query's `min-width`/`max-width` conditions, which
 * is how Vuetify finds its breakpoint. Any other query doesn't match.
 */
const matchesWidth = (query: string): boolean => {
  const widths = [...query.matchAll(/\((min|max)-width:\s*([\d.]+)px\)/g)];
  return (
    widths.length > 0 &&
    widths.every(([, bound, px]) =>
      bound === "min" ? window.innerWidth >= Number(px) : window.innerWidth <= Number(px),
    )
  );
};

const matchMediaMock = (query: string): MediaQueryList => {
  return {
    matches: matchesWidth(query),
    media: query,
    onchange: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => true,
    addListener: () => {},
    removeListener: () => {},
  };
};

let scrollToOriginal = window.scrollTo;

function stubGlobalsSetup() {
  vi.stubGlobal("location", {
    href: "http://localhost:3000/",
    host: "localhost:3000",
    hostname: "localhost",
    protocol: "http:",
  });
  vi.stubGlobal("ResizeObserver", ResizeObserverMock);
  vi.stubGlobal("matchMedia", matchMediaMock);
  vi.stubGlobal("visualViewport", {
    width: 1000,
    height: 1000,
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => true,
  });
  window.scrollTo = vi.fn();
}

function stubGlobalsTeardown() {
  vi.unstubAllGlobals();
  window.scrollTo = scrollToOriginal;
}
