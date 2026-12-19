import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import type { DbKey } from "@saflib/workflows-db";
import { workflowsDbManager } from "@saflib/workflows-db/instances";
import { getByIdWorkflowRun } from "@saflib/workflows-db";
import { defineWorkflow, step, createRun } from "./engine.ts";
import type { StepFn } from "./types.ts";

const noop: StepFn<Record<string, never>> = async () => ({ status: "success" });

describe("createRun's preserved paths", () => {
  let dbKey: DbKey;
  beforeAll(() => {
    dbKey = workflowsDbManager.connect();
  });
  afterAll(() => {
    workflowsDbManager.disconnect(dbKey);
  });
  beforeEach(() => {
    workflowsDbManager.clearAllTablesForTests(dbKey);
  });

  const definition = defineWorkflow({
    id: "test/preserved",
    description: "one step",
    inputSchema: { type: "object", properties: {} },
    context: () => ({}),
    steps: [step("noop", noop, () => ({}))],
  });
  // Never the real repo: a finished run commits what's dirty in its cwd.
  const cwd = () => mkdtempSync(path.join(tmpdir(), "engine-preserved-"));
  const preservedOf = async (id: string) =>
    (await getByIdWorkflowRun(dbKey, { id })).result?.preserved_paths;

  it("stores them, and a nested run inherits its parent's", async () => {
    const parent = await createRun(dbKey, definition, {
      input: {},
      cwd: cwd(),
      mode: "run",
      preservedPaths: ["notes.txt", "old-tool/"],
    });
    const child = await createRun(dbKey, definition, {
      input: {},
      cwd: cwd(),
      mode: "run",
      parentRunId: parent,
      parentStepIndex: 0,
    });
    expect(await preservedOf(parent)).toEqual(["notes.txt", "old-tool/"]);
    expect(await preservedOf(child)).toEqual(["notes.txt", "old-tool/"]);
  });

  it("is null for a run on a clean tree", async () => {
    const run = await createRun(dbKey, definition, { input: {}, cwd: cwd(), mode: "run" });
    expect(await preservedOf(run)).toBeNull();
  });
});
