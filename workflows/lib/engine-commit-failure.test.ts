import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach, vi } from "vitest";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import path from "node:path";
import type { DbKey } from "@saflib/workflows-db";
import { workflowsDbManager } from "@saflib/workflows-db/instances";
import { getByIdWorkflowRun } from "@saflib/workflows-db";
import { defineWorkflow, step, createRun, advanceRun } from "./engine.ts";
import { collectOutput } from "./output.ts";
import * as git from "./git.ts";

// A step's work is staged as a checkpoint, and a finished root run commits
// it once. Either failing must stop the run, not just log: a container with
// no git identity (no user.name/user.email forwarded) makes `git commit`
// fail with "Author identity unknown". The git helpers are stubbed with a
// scoped `vi.spyOn` (restored per test) rather than reproducing a real
// failure, which depends on OS-specific identity fallbacks; a module-level
// `vi.mock` would replace `./git.ts` for every file in this isolate:false
// worker.

async function initRepo(): Promise<string> {
  const dir = mkdtempSync(path.join(tmpdir(), "engine-commit-failure-"));
  const run = (args: string[]) => execFileSync("git", args, { cwd: dir, stdio: "ignore" });
  run(["init"]);
  run(["config", "user.email", "test@example.com"]);
  run(["config", "user.name", "Test"]);
  writeFileSync(path.join(dir, "README.md"), "hi\n");
  run(["add", "-A"]);
  run(["commit", "-m", "initial"]);
  return dir;
}

const definition = defineWorkflow<Record<string, unknown>, Record<string, unknown>>({
  id: "test/commit-failure",
  description: "test",
  context: ({ input }) => input,
  steps: [
    step(
      "command",
      async (_input, ctx) => {
        writeFileSync(path.join(ctx.cwd, "generated.ts"), "export const x = 1;\n");
        return { status: "success" };
      },
      () => ({ command: "true", args: [] }),
    ),
    step(
      "command",
      async () => ({ status: "success" }),
      () => ({ command: "true", args: [] }),
    ),
  ],
});

describe("advanceRun when the post-step commit fails", () => {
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

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("fails the run at the step when staging its work fails", async () => {
    vi.spyOn(git, "stageCheckpoint").mockRejectedValue(new Error("git add -A failed: index.lock exists"));
    const cwd = await initRepo();
    const runId = await createRun(dbKey, definition, { input: {}, cwd, mode: "run" });
    const { output, result } = advanceRun(dbKey, definition, runId);
    await collectOutput(output);
    const outcome = await result;

    expect(outcome.status).toBe("error");
    if (outcome.status === "error") expect(outcome.message).toContain("failed to stage");
    const { result: run } = await getByIdWorkflowRun(dbKey, { id: runId });
    expect(run?.current_step_index).toBe(0);
    expect(run?.status).toBe("failed");
  });

  it("stops past the last step when the run's commit fails, and retries just the commit", async () => {
    const cwd = await initRepo();
    const runId = await createRun(dbKey, definition, { input: {}, cwd, mode: "run" });
    const commit = vi.spyOn(git, "commitIfDirty").mockRejectedValue(
      new Error("git commit failed: fatal: unable to auto-detect email address"),
    );
    const advance = async () => {
      const { output, result } = advanceRun(dbKey, definition, runId);
      await collectOutput(output);
      return result;
    };
    expect((await advance()).status).toBe("success");
    const outcome = await advance();
    expect(outcome.status).toBe("error");
    if (outcome.status === "error") expect(outcome.message).toContain("commit failed");
    const { result: failed } = await getByIdWorkflowRun(dbKey, { id: runId });
    expect(failed).toMatchObject({ status: "failed", current_step_index: 2, completion_hash: null });

    commit.mockRestore();
    const retry = advanceRun(dbKey, definition, runId);
    await collectOutput(retry.output);
    expect((await retry.result).status).toBe("done");
    const { result: done } = await getByIdWorkflowRun(dbKey, { id: runId });
    expect(done?.status).toBe("done");
    expect(done?.completion_hash).toBe(execFileSync("git", ["rev-parse", "HEAD"], { cwd, encoding: "utf8" }).trim());
    expect(execFileSync("git", ["log", "-1", "--format=%s"], { cwd, encoding: "utf8" }).trim()).toBe("test/commit-failure");
  });

  it("stops past the last step when saf-verify fails on the run's commit; next folds the fixes into the run's commit and verifies again", async () => {
    const cwd = await initRepo();
    // A repo whose verify fails until fixed.txt exists, with saf-verify "installed".
    writeFileSync(
      path.join(cwd, "package.json"),
      JSON.stringify({ scripts: { verify: "test -f fixed.txt || { echo 'typecheck: 1 error'; exit 1; }" } }),
    );
    writeFileSync(path.join(cwd, ".gitignore"), "node_modules\n");
    mkdirSync(path.join(cwd, "node_modules", ".bin"), { recursive: true });
    writeFileSync(path.join(cwd, "node_modules", ".bin", "saf-verify"), "");
    execFileSync("git", ["add", "-A"], { cwd });
    execFileSync("git", ["commit", "-qm", "verify script"], { cwd });
    const subject = () => execFileSync("git", ["log", "-1", "--format=%s"], { cwd, encoding: "utf8" }).trim();
    const runId = await createRun(dbKey, definition, { input: {}, cwd, mode: "run" });
    const advance = async () => {
      const { output, result } = advanceRun(dbKey, definition, runId);
      await collectOutput(output);
      return result;
    };

    expect((await advance()).status).toBe("success");
    const outcome = await advance();
    expect(outcome).toMatchObject({ status: "error", message: expect.stringContaining("typecheck: 1 error") });
    if (outcome.status === "error") expect(outcome.message).toContain("saf-workflow next");
    expect(subject()).toBe("test/commit-failure");
    const { result: failed } = await getByIdWorkflowRun(dbKey, { id: runId });
    expect(failed).toMatchObject({ status: "failed", current_step_index: 2, completion_hash: null });

    const runCommit = execFileSync("git", ["rev-parse", "HEAD"], { cwd, encoding: "utf8" }).trim();
    writeFileSync(path.join(cwd, "fixed.txt"), "fixed\n");
    expect((await advance()).status).toBe("done");
    expect(subject()).toBe("test/commit-failure");
    // Amended, not stacked: HEAD's parent is still what the run started on.
    expect(execFileSync("git", ["rev-parse", "HEAD~1"], { cwd, encoding: "utf8" }).trim()).toBe(
      execFileSync("git", ["rev-parse", `${runCommit}~1`], { cwd, encoding: "utf8" }).trim(),
    );
    expect(execFileSync("git", ["show", "--name-only", "--format=", "HEAD"], { cwd, encoding: "utf8" })).toContain("fixed.txt");
    const { result: done } = await getByIdWorkflowRun(dbKey, { id: runId });
    expect(done?.completion_hash).toBe(execFileSync("git", ["rev-parse", "HEAD"], { cwd, encoding: "utf8" }).trim());
  });
});
