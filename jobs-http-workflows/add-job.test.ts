import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { mkdtempSync, mkdirSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import type { DbKey } from "@saflib/workflows-db";
import { workflowsDbManager } from "@saflib/workflows-db/instances";
import { createRun, advanceRun, collectOutput } from "@saflib/workflows";
import { JobsAddJobWorkflowDefinition } from "./add-job.ts";

describe("jobs/add-job (ported to the new engine)", () => {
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

  it("copies the jobs.ts trigger-map template into the sibling jobs dir", async () => {
    // cwd is an offshoot http package directly under the product root (e.g.
    // "<product>/http"); the shared jobs package lives at "<product>/service/jobs".
    const productRoot = mkdtempSync(path.join(tmpdir(), "jobs-add-job-"));
    const cwd = path.join(productRoot, "http");
    mkdirSync(cwd, { recursive: true });
    mkdirSync(path.join(productRoot, "service", "jobs"), { recursive: true });

    const runId = await createRun(dbKey, JobsAddJobWorkflowDefinition, {
      input: { callerOperationId: "startDemo", targetOperationId: "demoStepB" },
      cwd,
      mode: "script",
    });

    // Just the first step: the "copy" step, which upserts the trigger-map
    // template into the sibling jobs package. Later steps require a real,
    // installed `-jobs` package, so this test stops here.
    const { output, result } = advanceRun(dbKey, JobsAddJobWorkflowDefinition, runId);
    await collectOutput(output);
    const outcome = await result;
    expect(outcome.status).toBe("success");

    const jobsPath = path.join(productRoot, "service", "jobs", "jobs.ts");
    expect(readFileSync(jobsPath, "utf-8")).toBeTruthy();
  });

  it("threads the input prompt into the update-step prompt", () => {
    const context = {
      packageName: "@example/widgets-jobs",
      serviceName: "widgets",
      organizationName: "example",
      sharedPackagePrefix: "@example/widgets",
      callerOperationId: "startDemo",
      targetOperationId: "demoStepB",
      jobsDir: "/repo/service/jobs",
      prompt: "resize the uploaded image and store thumbnails",
    };
    const updateStep = JobsAddJobWorkflowDefinition.steps[2];
    const updateInput = updateStep.input({ context }) as { prompt: string };
    expect(updateInput.prompt).toContain(
      "Task: resize the uploaded image and store thumbnails",
    );
  });
});
