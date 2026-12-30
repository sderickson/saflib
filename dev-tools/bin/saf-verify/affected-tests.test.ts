import { describe, expect, it } from "vitest";
import { affectedSources } from "./affected-tests.ts";

const tracked = [
  "package.json",
  "script.ts",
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
const sources = (changed: string[]) => affectedSources({ changed, tracked });

describe("affectedSources", () => {
  it("is just the changed files when no package.json changed", () => {
    expect(sources(["b/index.ts", "gone.ts"])).toEqual(["b/index.ts", "gone.ts"]);
  });

  it("counts a package as wholly changed when its package.json did, but not packages inside it", () => {
    expect(sources(["a/package.json", "b/index.ts"])).toEqual(["b/index.ts", "a/index.ts", "a/index.test.ts"]);
    expect(sources(["a/vitest.config.js"])).toEqual(["a/index.ts", "a/index.test.ts"]);
  });

  it("leaves running everything to --full when the root's setup or a dependency changed", () => {
    expect(sources(["package.json", "package-lock.json", "vitest.config.ts"])).toEqual(["script.ts"]);
  });
});
