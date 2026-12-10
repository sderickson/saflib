import { describe, expect, it } from "vitest";
import { describeRefreshes, isGeneratedDoc, packagesToRefresh } from "./reference-docs.ts";

const dirOf = (f: string) => f.split("/").slice(0, 2).join("/");

describe("packagesToRefresh", () => {
  it("picks packages with generated docs whose source changed", () => {
    const dirs = packagesToRefresh(
      [
        { path: "support/support-vue/components/SupportDialog.vue", status: "M" },
        { path: "support/support-db/queries/x.ts", status: "A" },
        { path: "notes/notes-db/index.ts", status: "M" },
      ],
      dirOf,
      (d) => d !== "notes/notes-db",
    );
    expect(dirs).toEqual(["support/support-db", "support/support-vue"]);
  });

  it("ignores tests, docs, deletions and non-source files", () => {
    const dirs = packagesToRefresh(
      [
        { path: "a/b/thing.test.ts", status: "M" },
        { path: "a/b/docs/01-overview.md", status: "M" },
        { path: "a/b/docs/ref/index.md", status: "M" },
        { path: "a/b/gone.ts", status: "D" },
        { path: "a/b/image.png", status: "A" },
      ],
      dirOf,
      () => true,
    );
    expect(dirs).toEqual([]);
  });
});

describe("isGeneratedDoc", () => {
  it("matches the folders saf-docs writes", () => {
    expect(isGeneratedDoc("x/y/docs/ref/a.md")).toBe(true);
    expect(isGeneratedDoc("x/y/docs/cli/a.md")).toBe(true);
    expect(isGeneratedDoc("docs/workflows/a.md")).toBe(true);
    expect(isGeneratedDoc("x/y/docs/01-overview.md")).toBe(false);
  });
});

describe("describeRefreshes", () => {
  it("prefixes submodule paths and skips unchanged packages", () => {
    expect(
      describeRefreshes("saflib", [
        { dir: "a/b", outcome: "committed" },
        { dir: "c/d", outcome: "unchanged" },
        { dir: "e/f", outcome: "staged" },
      ]),
    ).toEqual([
      "↻ reference docs regenerated and committed: saflib/a/b",
      "↻ reference docs regenerated and staged (commit them with the change): saflib/e/f",
    ]);
  });
});
