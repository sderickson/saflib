import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import type { DbKey } from "@saflib/new-workflows-db";
import { newWorkflowsDbManager } from "@saflib/new-workflows-db/instances";
import { createRun, advanceRun, collectOutput } from "@saflib/new-workflows";
import { AddWorkflowDefinition } from "./add-workflow.ts";

function makePackage(): string {
  const cwd = mkdtempSync(path.join(tmpdir(), "add-workflow-"));
  writeFileSync(
    path.join(cwd, "package.json"),
    JSON.stringify({ name: "@acme/widgets-workflows" }, null, 2),
  );
  return cwd;
}

describe("workflows/add-workflow", () => {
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

  async function runCopy(cwd: string, name: string) {
    const runId = await createRun(dbKey, AddWorkflowDefinition, {
      input: { name },
      cwd,
      mode: "script",
    });
    const { output, result } = advanceRun(dbKey, AddWorkflowDefinition, runId);
    await collectOutput(output);
    expect((await result).status).toBe("success");
  }

  it("scaffolds the workflow, its test and the package index", async () => {
    const cwd = makePackage();
    await runCopy(cwd, "widgets/add-gizmo");

    const workflow = readFileSync(path.join(cwd, "add-gizmo.ts"), "utf-8");
    expect(workflow).toContain('id: "widgets/add-gizmo"');
    expect(workflow).toContain("WidgetsAddGizmoWorkflowDefinition");
    expect(readFileSync(path.join(cwd, "add-gizmo.test.ts"), "utf-8")).toContain(
      'from "./add-gizmo.ts"',
    );
    const index = readFileSync(path.join(cwd, "index.ts"), "utf-8");
    expect(index).toContain('import { WidgetsAddGizmoWorkflowDefinition } from "./add-gizmo.ts";');
  });

  it("adds a second workflow to an existing index", async () => {
    const cwd = makePackage();
    await runCopy(cwd, "widgets/add-gizmo");
    await runCopy(cwd, "widgets/add-doohickey");

    const index = readFileSync(path.join(cwd, "index.ts"), "utf-8");
    expect(index).toContain("WidgetsAddGizmoWorkflowDefinition,");
    expect(index).toContain("WidgetsAddDoohickeyWorkflowDefinition,");
    expect(index).toContain('import { WidgetsAddDoohickeyWorkflowDefinition } from "./add-doohickey.ts";');
  });

  it("rejects a name without a namespace", () => {
    expect(() =>
      AddWorkflowDefinition.context({ input: { name: "add-gizmo" }, cwd: makePackage() }),
    ).toThrow(/namespace\/target-name/);
  });
});
