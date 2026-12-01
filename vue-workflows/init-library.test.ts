import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { mkdtempSync, readFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import type { DbKey } from "@saflib/new-workflows-db";
import { newWorkflowsDbManager } from "@saflib/new-workflows-db/instances";
import { createRun, advanceRun, collectOutput } from "@saflib/new-workflows";
import { InitVueLibraryWorkflowDefinition } from "./init-library.ts";

describe("vue/init-library", () => {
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

  it("copies the library shell with the package's names", async () => {
    const cwd = mkdtempSync(path.join(tmpdir(), "vue-init-library-"));
    const runId = await createRun(dbKey, InitVueLibraryWorkflowDefinition, {
      input: { name: "@acme/jobs-vue", path: "acme/clients/jobs-vue" },
      cwd,
      mode: "script",
    });
    // Just the copy step: the rest needs a real workspace to install into.
    const { output, result } = advanceRun(dbKey, InitVueLibraryWorkflowDefinition, runId);
    await collectOutput(output);
    expect((await result).status).toBe("success");

    const dir = path.join(cwd, "acme", "clients", "jobs-vue");
    const pkg = JSON.parse(readFileSync(path.join(dir, "package.json"), "utf-8"));
    expect(pkg.name).toBe("@acme/jobs-vue");
    expect(pkg.exports["./pages/*.vue"]).toBe("./pages/*.vue");
    expect(pkg.exports["."]).toBeUndefined();
    const strings = readFileSync(path.join(dir, "strings.ts"), "utf-8");
    expect(strings).toContain("export const jobs_vue_strings = {");
    // vue/add-library-page's areas come along, empty.
    expect(strings).toContain("// BEGIN WORKFLOW AREA string-object FOR vue/add-library-page");
    expect(strings).not.toContain("__target_name__");
    expect(readFileSync(path.join(dir, "mdi-icons.ts"), "utf-8")).toContain("export const jobsVueMdiIconPaths");
    expect(readFileSync(path.join(dir, "docs", "01-overview.md"), "utf-8")).toContain("@acme/jobs-vue/pages/ExampleAsync.vue");
    expect(existsSync(path.join(dir, "index.ts"))).toBe(false);
  });
});
