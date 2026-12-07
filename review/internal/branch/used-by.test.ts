import { describe, expect, it } from "vitest";
import type { FileSpecialty } from "@saflib/imports";
import { buildUsageIndex } from "./used-by.ts";

const src = (exports: string[], imports: Array<{ specifier: string; names: string[] }> = [], reExports: FileSpecialty["reExports"] = []): FileSpecialty => ({
  kind: "source",
  exports: exports.map((name) => ({ name, kind: "function", signature: "()", docstring: null })),
  imports,
  reExports,
});

describe("buildUsageIndex", () => {
  const facts = new Map<string, FileSpecialty>([
    ["lib/db/queries/get.ts", src(["getBackup", "unused"])],
    ["lib/db/index.ts", src([], [{ specifier: "./queries/get.ts", names: ["getBackup", "unused"] }], [{ specifier: "./queries/get.ts", names: null }])],
    ["lib/vue/BackupsPage.vue", src(["default"], [{ specifier: "@x/db", names: ["getBackup"] }])],
    // The folder's only wrapper loads the page with import(), which facts don't record.
    ["lib/vue/BackupsListAsync.vue", src(["default"])],
    ["base/product/clients/admin/router.ts", src(["router"], [{ specifier: "@x/vue/BackupsListAsync.vue", names: ["default"] }])],
    ["lib/db/bin/backups.ts", src([], [{ specifier: "../queries/get.ts", names: ["getBackup"] }])],
  ]);
  const index = buildUsageIndex(
    [
      { package_name: "@x/db", directory: "lib/db", json: { exports: { ".": "./index.ts" }, bin: { "saf-backups": "./bin/backups.ts" } }, bins: ["lib/db/bin/backups.ts"] },
      { package_name: "@x/vue", directory: "lib/vue", json: { exports: { "./*": "./*" } }, bins: [] },
      { package_name: "@x/admin", directory: "base/product/clients/admin", json: {}, bins: [] },
    ],
    facts,
  );

  it("follows imports through package entry points to pages, CLI commands and base", () => {
    const u = index.usageOf("lib/db/queries/get.ts", "getBackup");
    expect(u.entries.map((e) => [e.kind, e.label])).toEqual(
      expect.arrayContaining([
        ["page", "vue: Backups page"],
        ["cli", "db: saf-backups command"],
      ]),
    );
    expect(u.in_base).toBe(true);
    // The page imports it from another package; the CLI and entry module are its own.
    expect(u.external).toBe(1);
  });

  it("knows when nothing uses a symbol", () => {
    // Its own entry module re-exports it, but nothing outside the package imports it.
    expect(index.usageOf("lib/db/queries/get.ts", "unused")).toMatchObject({ entries: [], in_base: false, external: 0 });
  });
});
