import { afterAll, assert, beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { DbKey } from "@saflib/drizzle";
import { createWorkflowRun, createWorkflowStep, updateResultWorkflowStep } from "@saflib/workflows-db";
import { workflowsDbManager } from "@saflib/workflows-db/instances";
import { latestCheckpointTree } from "./reflect-diff.ts";

const now = new Date("2026-12-02T12:00:00.000Z");

describe("latestCheckpointTree", () => {
  let dbKey: DbKey;
  beforeAll(() => {
    dbKey = workflowsDbManager.connect();
  });
  afterAll(() => workflowsDbManager.disconnect(dbKey));
  beforeEach(() => workflowsDbManager.clearAllTablesForTests(dbKey));

  async function run(parent?: { id: string; step: number }) {
    const { result } = await createWorkflowRun(dbKey, {
      workflow_source: "code",
      workflow_ref: "example/hello",
      mode: "run",
      input: {},
      cwd: "/tmp",
      agent_config: null,
      ...(parent ? { parent_run_id: parent.id, parent_step_index: parent.step } : {}),
      now,
    });
    assert(result);
    return result.id;
  }

  async function step(runId: string, index: number, kind: string, checkpoint_tree: string | null) {
    const { result } = await createWorkflowStep(dbKey, { run_id: runId, step_index: index, kind, now });
    assert(result);
    await updateResultWorkflowStep(dbKey, { id: result.id, status: "success", result: null, error: null, checkpoint_tree, now });
  }

  it("is null before any step stages anything", async () => {
    const id = await run();
    await step(id, 0, "command", null);
    expect(await latestCheckpointTree(dbKey, id)).toBeNull();
  });

  it("takes the latest staged tree, including a running child run's", async () => {
    const root = await run();
    await step(root, 0, "update", "tree-a");
    await step(root, 1, "call-workflow", null);
    const child = await run({ id: root, step: 1 });
    await step(child, 0, "update", "tree-b");
    await step(child, 1, "command", null);
    expect(await latestCheckpointTree(dbKey, root)).toBe("tree-b");

    await step(root, 2, "command", "tree-c");
    expect(await latestCheckpointTree(dbKey, root)).toBe("tree-c");
  });
});
