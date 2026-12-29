import { describe, expect, it } from "vitest";
import { affectedSources, installedChanged } from "./affected-tests.ts";

const tracked = [
  "package.json",
  "a/package.json",
  "a/index.ts",
  "a/index.test.ts",
  "a/dist/types.ts",
  "a/vitest.config.js",
  "a/README.md",
  "a/nested/package.json",
  "a/nested/thing.ts",
  "b/package.json",
  "b/index.ts",
];
const sources = (changed: string[], installed = false) =>
  affectedSources({ changed, tracked, installedChanged: installed });

describe("affectedSources", () => {
  it("is just the changed files when no package.json changed", () => {
    expect(sources(["b/index.ts", "gone.ts"])).toEqual(["b/index.ts", "gone.ts"]);
  });

  it("counts a package as wholly changed when its package.json did, but not packages inside it", () => {
    expect(sources(["a/package.json", "b/index.ts"])).toEqual(["b/index.ts", "a/index.ts", "a/index.test.ts"]);
  });

  it.each([["package.json"], ["a/vitest.config.js"], ["vite.config.ts"]])("is everything when %s changed", (file) => {
    expect(sources([file])).toBeNull();
  });

  it("is everything when an installed dependency changed", () => {
    expect(sources(["b/index.ts"], true)).toBeNull();
  });
});

describe("installedChanged", () => {
  const lock = (packages: object) => JSON.stringify({ packages });
  const before = lock({ a: { dependencies: {} }, "node_modules/a": { link: true }, "node_modules/vue": { version: "3.0.0" } });

  it("ignores workspace packages' own dependency lists and links", () => {
    const after = lock({
      a: { dependencies: { b: "*" } },
      "node_modules/a": { link: true },
      "node_modules/b": { link: true },
      "node_modules/vue": { version: "3.0.0" },
    });
    expect(installedChanged(before, after)).toBe(false);
  });

  it("notices a different version, an added package, and a nested one", () => {
    expect(installedChanged(before, lock({ "node_modules/vue": { version: "3.0.1" } }))).toBe(true);
    expect(installedChanged(before, before.replace("}}}", '}, "a/node_modules/x": {"version":"1.0.0"}}}'))).toBe(true);
    expect(installedChanged(null, before)).toBe(true);
    expect(installedChanged(before, "not json")).toBe(true);
  });
});
