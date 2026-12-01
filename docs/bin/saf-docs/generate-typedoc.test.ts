import { describe, expect, it } from "vitest";
import { expandEntrypoint, matchesGlob } from "./generate-typedoc.ts";

describe("matchesGlob", () => {
  it("matches files a one-star export target reaches", () => {
    expect(matchesGlob("./lib/strings.ts", "./lib/*.ts")).toBe(true);
    expect(matchesGlob("./lib/nested/x.ts", "./lib/*.ts")).toBe(true);
    expect(matchesGlob("./other/x.ts", "./lib/*.ts")).toBe(false);
    expect(matchesGlob("./lib/x.vue", "./lib/*.ts")).toBe(false);
  });
});

describe("expandEntrypoint", () => {
  const sources = ["lib/a.ts", "lib/a.test.ts", "index.ts"];

  it("expands a source glob to the files it reaches", () => {
    expect(expandEntrypoint("./lib/*.ts", ["lib/a.ts", "index.ts"])).toEqual(["./lib/a.ts"]);
    expect(expandEntrypoint("./index.ts", sources)).toEqual(["./index.ts"]);
  });

  it("passes a glob into generated output to typedoc as is", () => {
    expect(expandEntrypoint("./dist/operations/*/index.ts", sources)).toEqual(["./dist/operations/*/index.ts"]);
  });
});
