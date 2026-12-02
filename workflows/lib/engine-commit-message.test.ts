import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import type { DbKey } from "@saflib/workflows-db";
import { workflowsDbManager } from "@saflib/workflows-db/instances";
import { getChildByParentStepWorkflowRun, listByRunWorkflowStep } from "@saflib/workflows-db";
import { defineWorkflow, step, createRun, advanceRun } from "./engine.ts";
import { collectOutput } from "./output.ts";
import { runCallWorkflowStep, type CallWorkflowStepInput } from "./steps/call-workflow.ts";
import type { StepFn } from "./types.ts";

const execFileAsync = promisify(execFile);

async function git(cwd: string, args: string[]): Promise<string> {
  return (await execFileAsync("git", args, { cwd })).stdout.trim();
}

async function initRepo(): Promise<string> {
  const dir = mkdtempSync(path.join(tmpdir(), "commit-message-"));
  await git(dir, ["init"]);
  await git(dir, ["config", "user.email", "test@example.com"]);
  await git(dir, ["config", "user.name", "Test"]);
  writeFileSync(path.join(dir, "README.md"), "hello\n");
  await git(dir, ["add", "-A"]);
  await git(dir, ["commit", "-m", "initial"]);
  return dir;
}

/** A step that writes one file — stands in for an agent edit. */
const writeFile: StepFn<{ file: string }> = async (input, ctx) => {
  writeFileSync(path.join(ctx.cwd, input.file), `${input.file}\n`);
  return { status: "success" };
};

describe("staged steps, one commit per run", () => {
  let dbKey: DbKey;

  beforeAll(() => {
    dbKey = workflowsDbManager.connect();
  });

  afterAll(() => {
    workflowsDbManager.disconnect(dbKey);
  });

  it("stages each step as a checkpoint, then commits the run once, listing nested steps", async () => {
    const cwd = await initRepo();
    const initial = await git(cwd, ["rev-parse", "HEAD"]);
    const Child = defineWorkflow<{ name: string }, Record<string, never>>({
      id: "test/add-thing",
      description: "writes a file",
      context: () => ({}),
      steps: [step("command", writeFile, () => ({ file: "thing.ts" }))],
    });
    const Phase = defineWorkflow<Record<string, never>, Record<string, never>>({
      id: "plans/notes/2026-10-15-widgets/phase-3-things.workflow.yaml",
      description: "a plan phase",
      context: () => ({}),
      steps: [
        step("command", writeFile, () => ({ file: "first.ts" })),
        step<CallWorkflowStepInput, Record<string, never>>("call-workflow", runCallWorkflowStep, () => ({
          targetDefinition: Child,
          targetInput: { name: "sprocket" },
        })),
      ],
    });
    const runId = await createRun(dbKey, Phase, { input: {}, cwd, mode: "script" });

    // The first step stages; nothing is committed yet.
    const first = advanceRun(dbKey, Phase, runId);
    await collectOutput(first.output);
    expect((await first.result).status).toBe("success");
    expect(await git(cwd, ["rev-parse", "HEAD"])).toBe(initial);
    expect(await git(cwd, ["diff", "--cached", "--name-only"])).toBe("first.ts");
    const { result: afterFirst } = await listByRunWorkflowStep(dbKey, { run_id: runId });
    expect(afterFirst![0].checkpoint_tree).toBe(await git(cwd, ["write-tree"]));
    expect(afterFirst![0].commit_hash).toBeNull();

    // The nested workflow stages too; the root's finish makes the one commit.
    const second = advanceRun(dbKey, Phase, runId);
    await collectOutput(second.output);
    expect((await second.result).status).toBe("success");
    expect(await git(cwd, ["rev-list", "--count", `${initial}..HEAD`])).toBe("1");
    expect(await git(cwd, ["status", "--porcelain"])).toBe("");
    expect((await git(cwd, ["show", "--name-only", "--format=", "HEAD"])).split("\n").sort()).toEqual(["first.ts", "thing.ts"]);

    const message = await git(cwd, ["log", "-1", "--format=%B"]);
    const { result: child } = await getChildByParentStepWorkflowRun(dbKey, { parent_run_id: runId, parent_step_index: 1 });
    expect(message).toBe(
      [
        "widgets phase 3",
        "",
        "Steps:",
        "1 command",
        "2 test/add-thing",
        "2.1 command",
        "",
        "Workflow-Plan: plans/notes/2026-10-15-widgets",
        `Workflow-Run: ${runId}`,
      ].join("\n"),
    );
    const { result: childSteps } = await listByRunWorkflowStep(dbKey, { run_id: child!.id });
    expect(childSteps![0].checkpoint_tree).toBeTruthy();
  });
});
