import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import type { DbKey } from "@saflib/new-workflows-db";
import { newWorkflowsDbManager } from "@saflib/new-workflows-db/instances";
import { createRun, advanceRun, collectOutput } from "@saflib/new-workflows";
import { __WorkflowNamespace____TargetName__WorkflowDefinition } from "./__target-name__.ts";

describe("__workflow-namespace__/__target-name__", () => {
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

  // TODO: once the workflow copies files, run its copy steps in "script"
  // mode against a temp directory and assert on what they wrote.
  it("dry-runs every step", async () => {
    const cwd = mkdtempSync(path.join(tmpdir(), "__target-name__-"));
    const runId = await createRun(dbKey, __WorkflowNamespace____TargetName__WorkflowDefinition, {
      input: { path: "./example.ts" },
      cwd,
      mode: "dry",
    });

    for (let i = 0; i < 20; i++) {
      const { output, result } = advanceRun(
        dbKey,
        __WorkflowNamespace____TargetName__WorkflowDefinition,
        runId,
      );
      await collectOutput(output);
      const outcome = await result;
      if (outcome.status === "done") return;
      expect(outcome.status).toBe("success");
    }
    throw new Error("Workflow did not finish");
  });
});
