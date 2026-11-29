import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { importSpecifierFor, publicSourceFiles, publicVueComponentFiles } from "./public-entries.ts";

let dir: string;
const write = (rel: string, body = "") => {
  mkdirSync(join(dir, rel, ".."), { recursive: true });
  writeFileSync(join(dir, rel), body);
};

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "saf-docs-entries-"));
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

describe("public entries", () => {
  it("documents only what the exports reach, globs expanded", () => {
    write("package.json", JSON.stringify({ exports: { "./pages/*.vue": "./pages/*.vue", "./composables/*": "./composables/*.ts" } }));
    write("pages/UsersAsync.vue", "<template />");
    write("composables/useThing.ts", "export const useThing = () => 1;");
    write("internal/pages/UsersPage.vue", "<template />");
    write("internal/format.ts", "export const f = 1;");
    expect(publicSourceFiles(dir)).toEqual(["composables/useThing.ts", "pages/UsersAsync.vue"]);
    expect(publicVueComponentFiles(dir)).toEqual([join(dir, "pages/UsersAsync.vue")]);
    expect(importSpecifierFor(dir, "@acme/admin-vue", "pages/UsersAsync.vue")).toBe("@acme/admin-vue/pages/UsersAsync.vue");
    expect(importSpecifierFor(dir, "@acme/admin-vue", "internal/pages/UsersPage.vue")).toBeNull();
  });

  it("follows an entry module's re-exports, skipping components it only imports", () => {
    write("package.json", JSON.stringify({ exports: { ".": "./index.ts" } }));
    write(
      "index.ts",
      [
        'import UsersAsync from "./pages/UsersAsync.vue";',
        'import UsersPage from "./pages/UsersPage.vue";',
        'export { default as Chip } from "./components/Chip.vue";',
        "export { UsersAsync };",
        "void UsersPage;",
      ].join("\n"),
    );
    write("pages/UsersAsync.vue");
    write("pages/UsersPage.vue");
    write("components/Chip.vue");
    write("components/Internal.vue");
    expect(publicVueComponentFiles(dir)).toEqual([join(dir, "components/Chip.vue"), join(dir, "pages/UsersAsync.vue")]);
  });
});
