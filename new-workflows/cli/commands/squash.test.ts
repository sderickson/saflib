import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach, vi } from "vitest";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { Command } from "commander";
import type { DbKey } from "@saflib/drizzle";
import { newWorkflowsDbManager } from "@saflib/new-workflows-db/instances";
import { createWorkflowRun, updateStatusAndStepWorkflowRun } from "@saflib/new-workflows-db";
import type { CliContext } from "../types.ts";
import { writeRunPointer } from "../run-pointer.ts";
import { addSquashCommand, squashSubject } from "./squash.ts";

const gitEnv = {
  ...process.env,
  GIT_AUTHOR_NAME: "Test",
  GIT_AUTHOR_EMAIL: "test@example.com",
  GIT_COMMITTER_NAME: "Test",
  GIT_COMMITTER_EMAIL: "test@example.com",
};

function git(repoRoot: string, args: string[]): string {
  return execFileSync("git", args, {
    cwd: repoRoot,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
    env: gitEnv,
  }).trim();
}

describe("squashSubject", () => {
  it("names the workflow and its short args, leaving out the prompt", () => {
    expect(
      squashSubject("openapi/route", {
        path: "./routes/x/list.yaml",
        upload: true,
        download: false,
        prompt: "list the x's",
      }),
    ).toBe("openapi/route --path=./routes/x/list.yaml --upload");
  });
});

describe("squash CLI command", () => {
  let dbKey: DbKey;
  let repoRoot: string;
  let originalCwd: string;
  let originalExitCode: typeof process.exitCode;
  let originalEnv: NodeJS.ProcessEnv;

  beforeAll(() => {
    dbKey = newWorkflowsDbManager.connect();
  });

  afterAll(() => {
    newWorkflowsDbManager.disconnect(dbKey);
  });

  beforeEach(() => {
    newWorkflowsDbManager.clearAllTablesForTests(dbKey);
    repoRoot = mkdtempSync(path.join(tmpdir(), "saflib-squash-cli-"));
    git(repoRoot, ["init"]);
    git(repoRoot, ["checkout", "-b", "main"]);
    git(repoRoot, ["commit", "--allow-empty", "-m", "base"]);
    originalCwd = process.cwd();
    originalExitCode = process.exitCode;
    originalEnv = { ...process.env };
    process.chdir(repoRoot);
    Object.assign(process.env, gitEnv);
    delete process.env.INIT_CWD;
    process.exitCode = undefined;
  });

  afterEach(() => {
    process.chdir(originalCwd);
    process.exitCode = originalExitCode;
    process.env = originalEnv;
    rmSync(repoRoot, { recursive: true, force: true });
  });

  async function makeRun(status: "done" | "running"): Promise<string> {
    const base = git(repoRoot, ["rev-parse", "HEAD"]);
    const { result: run } = await createWorkflowRun(dbKey, {
      workflow_source: "code",
      workflow_ref: "example/hello",
      input: { name: "widget", prompt: "say hello" },
      mode: "script",
      skip_todos: false,
      cwd: repoRoot,
      agent_config: null,
      base_commit_hash: base,
      parent_run_id: null,
      parent_step_index: null,
      now: new Date(),
    });
    for (const n of [1, 2, 3]) {
      writeFileSync(path.join(repoRoot, `step-${n}.txt`), `${n}\n`);
      git(repoRoot, ["add", "-A"]);
      git(repoRoot, ["commit", "-m", `step ${n}`]);
    }
    await updateStatusAndStepWorkflowRun(dbKey, {
      id: run!.id,
      status,
      current_step_index: 3,
      completion_hash: status === "done" ? git(repoRoot, ["rev-parse", "HEAD"]) : null,
      now: new Date(),
    });
    writeRunPointer(repoRoot, { runId: run!.id, idOrPath: "example/hello" });
    return base;
  }

  async function squash(): Promise<void> {
    const program = new Command();
    const ctx: CliContext = { program, registry: [], dbKey };
    addSquashCommand(ctx);
    await program.parseAsync(["node", "saf-workflow", "squash"]);
  }

  it("folds a finished run's commits into one on its base", async () => {
    const base = await makeRun("done");
    const logSpy = vi.spyOn(console, "log").mockImplementation(() => {});
    await squash();
    logSpy.mockRestore();

    expect(process.exitCode).toBeUndefined();
    expect(git(repoRoot, ["rev-parse", "HEAD~1"])).toBe(base);
    expect(git(repoRoot, ["log", "-1", "--format=%s"])).toBe("example/hello --name=widget");
    const body = git(repoRoot, ["log", "-1", "--format=%b"]);
    expect(body).toContain("say hello");
    expect(body).toContain("- step 1\n- step 2\n- step 3");
    expect(git(repoRoot, ["ls-files"]).split("\n")).toEqual(
      expect.arrayContaining(["step-1.txt", "step-2.txt", "step-3.txt"]),
    );
  });

  it("refuses a run that isn't done", async () => {
    await makeRun("running");
    const head = git(repoRoot, ["rev-parse", "HEAD"]);
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    await squash();
    errorSpy.mockRestore();

    expect(process.exitCode).toBe(1);
    expect(git(repoRoot, ["rev-parse", "HEAD"])).toBe(head);
  });

  it("refuses when HEAD has moved since the run finished", async () => {
    await makeRun("done");
    git(repoRoot, ["commit", "--allow-empty", "-m", "later work"]);
    const head = git(repoRoot, ["rev-parse", "HEAD"]);
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    await squash();
    const output = errorSpy.mock.calls.map((c) => c.join(" ")).join("\n");
    errorSpy.mockRestore();

    expect(process.exitCode).toBe(1);
    expect(output).toContain("has moved");
    expect(git(repoRoot, ["rev-parse", "HEAD"])).toBe(head);
  });
});
