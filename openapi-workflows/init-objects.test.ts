import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import type { DbKey } from "@saflib/new-workflows-db";
import { newWorkflowsDbManager } from "@saflib/new-workflows-db/instances";
import { createRun, advanceRun, collectOutput } from "@saflib/new-workflows";
import { InitObjectsWorkflowDefinition } from "./init-objects.ts";

describe("openapi/init-objects", () => {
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

  it("copies the objects shell with the package's name", async () => {
    const cwd = mkdtempSync(path.join(tmpdir(), "openapi-init-objects-"));
    const runId = await createRun(dbKey, InitObjectsWorkflowDefinition, {
      input: { name: "@acme/billing-objects", path: "acme/service/billing-objects" },
      cwd,
      mode: "script",
    });
    // Just the copy step: the rest needs a real workspace to install into.
    const { output, result } = advanceRun(dbKey, InitObjectsWorkflowDefinition, runId);
    await collectOutput(output);
    expect((await result).status).toBe("success");

    const dir = path.join(cwd, "acme", "service", "billing-objects");
    const pkg = JSON.parse(readFileSync(path.join(dir, "package.json"), "utf-8"));
    expect(pkg.name).toBe("@acme/billing-objects");
    expect(pkg.saf.kind).toBe("objects");
    expect(readFileSync(path.join(dir, "openapi.yaml"), "utf-8")).toContain("paths: {}");
    expect(readFileSync(path.join(dir, "docs", "01-overview.md"), "utf-8")).toContain("pkg:@acme/billing-objects/schemas/example.yaml");
  });
});
