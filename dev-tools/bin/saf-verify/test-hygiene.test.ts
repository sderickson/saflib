import { describe, expect, it } from "vitest";
import { checkTestHygiene, configSharesWorkers, isTestFile } from "./test-hygiene.ts";

// Built here so this file's own lines don't trip the check it tests.
const mock = ["vi", "mock"].join(".");

const input = (lines: string[], sharedWorkers = true) => ({
  file: "a/b.test.ts",
  added: lines.map((text, i) => ({ line: i + 1, text })),
  sharedWorkers,
});

describe("checkTestHygiene", () => {
  it("flags vi.mock only when test files share workers", () => {
    expect(checkTestHygiene(input([`${mock}("./x.ts");`]))).toMatchObject([{ line: 1 }]);
    expect(checkTestHygiene(input([`${mock}("./x.ts");`], false))).toEqual([]);
  });


  it("skips lines marked saf-verify-ok", () => {
    expect(checkTestHygiene(input([`${mock}("./x.ts"); // saf-verify-ok: nothing else loads it`]))).toEqual([]);
  });
});

describe("helpers", () => {
  it("recognizes test files and shared-worker configs", () => {
    expect(isTestFile("x/y.test.ts")).toBe(true);
    expect(isTestFile("x/e2e/y.spec.ts")).toBe(false);
    expect(isTestFile("x/y.ts")).toBe(false);
    expect(configSharesWorkers("test: { isolate: false }")).toBe(true);
    expect(configSharesWorkers("test: {}")).toBe(false);
  });
});
