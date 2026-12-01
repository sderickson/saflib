import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  checkExports,
  collectPublicExportRepoPaths,
  computeExportsMap,
  leafExportRemapDiffs,
} from "./generate-exports.ts";

const dirname = path.dirname(fileURLToPath(import.meta.url));
const clientsCommonDir = path.resolve(dirname, "../../../base/product/clients/common");

describe("leafExportRemapDiffs", () => {
  it("allows Vue SFC export aliases", () => {
    expect(
      leafExportRemapDiffs({
        "./components/base-layout":
          "./components/base-layout/BaseLayout.vue",
      }),
    ).toEqual([]);
  });

  it("still flags non-Vue leaf remaps", () => {
    expect(
      leafExportRemapDiffs({
        "./foo": "./lib/foo.ts",
      }),
    ).toEqual([
      "remap: ./foo → ./lib/foo.ts (path must mirror key; no leaf aliases)",
    ]);
  });
});

describe("computeExportsMap", () => {
  it("does not auto-generate exports for .vue files", () => {
    const map = computeExportsMap(clientsCommonDir);
    expect(
      Object.values(map).some((target) => target.endsWith(".vue")),
    ).toBe(false);
  });
});

describe("collectPublicExportRepoPaths", () => {
  it("includes explicit Vue export targets", () => {
    const paths = collectPublicExportRepoPaths(
      clientsCommonDir,
      "saflib/base/product/clients/common",
    );
    expect(paths).toContain(
      "saflib/base/product/clients/common/components/base-layout/BaseLayout.vue",
    );
  });

  it("skips the package-root env.ts, but not a nested one", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "saf-exports-"));
    try {
      mkdirSync(path.join(dir, "playwright"));
      writeFileSync(path.join(dir, "env.ts"), "export const env = {};\n");
      writeFileSync(path.join(dir, "playwright", "env.ts"), "export const x = 1;\n");
      writeFileSync(
        path.join(dir, "package.json"),
        JSON.stringify({ name: "x", exports: { "./*": "./*.ts", "./playwright/*": "./playwright/*.ts" } }),
      );
      expect(collectPublicExportRepoPaths(dir, "pkg")).toEqual(["pkg/playwright/env.ts"]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("includes Vue files reached by a glob that keeps the extension", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "saf-exports-"));
    try {
      mkdirSync(path.join(dir, "pages"));
      mkdirSync(path.join(dir, "internal"));
      writeFileSync(path.join(dir, "package.json"), JSON.stringify({ exports: { "./pages/*.vue": "./pages/*.vue" } }));
      writeFileSync(path.join(dir, "pages/UsersAsync.vue"), "<template />");
      writeFileSync(path.join(dir, "internal/UsersPage.vue"), "<template />");
      expect(collectPublicExportRepoPaths(dir, "")).toEqual(["pages/UsersAsync.vue"]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe("checkExports", () => {
  it("passes for base-clients-common hybrid exports", () => {
    const result = checkExports(clientsCommonDir);
    expect(result.diffs).toEqual([]);
    expect(result.ok).toBe(true);
  });
});
