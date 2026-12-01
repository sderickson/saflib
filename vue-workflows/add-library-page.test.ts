import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { mkdtempSync, readFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import type { DbKey } from "@saflib/new-workflows-db";
import { newWorkflowsDbManager } from "@saflib/new-workflows-db/instances";
import { createRun, advanceRun, collectOutput, type WorkflowDefinition } from "@saflib/new-workflows";
import { InitVueLibraryWorkflowDefinition } from "./init-library.ts";
import { VueAddLibraryPageWorkflowDefinition } from "./add-library-page.ts";

describe("vue/add-library-page", () => {
  let dbKey: DbKey;

  beforeAll(() => {
    dbKey = newWorkflowsDbManager.connect();
  });

  afterAll(() => {
    newWorkflowsDbManager.disconnect(dbKey);
  });

  beforeEach(() => {
    newWorkflowsDbManager.clearAllTablesForTests(dbKey);
  });

  /** Runs just a workflow's first step (its copy) in script mode. */
  async function runCopy(def: WorkflowDefinition<any, any>, input: Record<string, unknown>, cwd: string) {
    const runId = await createRun(dbKey, def, { input, cwd, mode: "script" });
    const { output, result } = advanceRun(dbKey, def, runId);
    await collectOutput(output);
    expect((await result).status).toBe("success");
  }

  it("adds the page to a library made by vue/init-library and registers its strings", async () => {
    const root = mkdtempSync(path.join(tmpdir(), "vue-add-library-page-"));
    await runCopy(InitVueLibraryWorkflowDefinition, { name: "@acme/jobs-vue", path: "jobs-vue" }, root);
    const dir = path.join(root, "jobs-vue");

    await runCopy(VueAddLibraryPageWorkflowDefinition, { name: "security-scans" }, dir);

    const asyncPage = readFileSync(path.join(dir, "pages", "SecurityScansAsync.vue"), "utf-8");
    expect(asyncPage).toContain('import("#internal/pages/SecurityScansPage.vue")');
    expect(asyncPage).toContain("useSecurityScansLoader");
    for (const file of ["SecurityScansPage.vue", "SecurityScans.loader.ts", "SecurityScans.strings.ts", "SecurityScansPage.test.ts"]) {
      expect(existsSync(path.join(dir, "internal", "pages", file))).toBe(true);
    }
    expect(readFileSync(path.join(dir, "internal", "pages", "SecurityScans.strings.ts"), "utf-8")).toContain(
      "export const security_scans = {",
    );

    const strings = readFileSync(path.join(dir, "strings.ts"), "utf-8");
    expect(strings).toContain('import { security_scans } from "#internal/pages/SecurityScans.strings.ts";');
    expect(strings).toMatch(/export const jobs_vue_strings = \{[\s\S]*security_scans,/);
  });

  it("rejects names that aren't kebab-case or carry the added suffixes", async () => {
    const cwd = mkdtempSync(path.join(tmpdir(), "vue-add-library-page-"));
    for (const name of ["SecurityScans", "scans-page"]) {
      expect(() => VueAddLibraryPageWorkflowDefinition.context({ input: { name }, cwd })).toThrow();
    }
  });
});
