import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { existsSync, mkdtempSync, writeFileSync, mkdirSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import type { DbKey } from "@saflib/workflows-db";
import { workflowsDbManager } from "@saflib/workflows-db/instances";
import { createRun, advanceRun, collectOutput } from "@saflib/workflows";
import { AddSdkQueryWorkflowDefinition } from "./add-query.ts";

describe("sdk/add-query (ported to the new engine)", () => {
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

  it("copies query templates with name substitution applied", async () => {
    const cwd = mkdtempSync(path.join(tmpdir(), "sdk-add-query-"));
    writeFileSync(
      path.join(cwd, "package.json"),
      JSON.stringify({ name: "@example/widgets-sdk" }, null, 2),
    );
    mkdirSync(path.join(cwd, "requests", "contacts"), { recursive: true });

    const runId = await createRun(dbKey, AddSdkQueryWorkflowDefinition, {
      input: { path: "./requests/contacts/list.ts", urlPath: "/contacts", method: "get" },
      cwd,
      mode: "script",
    });

    const { output, result } = advanceRun(dbKey, AddSdkQueryWorkflowDefinition, runId);
    await collectOutput(output);
    const outcome = await result;
    expect(outcome.status).toBe("success");

    const queryPath = path.join(cwd, "requests", "contacts", "list.ts");
    const content = readFileSync(queryPath, "utf-8");
    expect(content).toContain("listContactsQuery");
    expect(content).toContain("/contacts");
    expect(content).toContain("GET");
    expect(content).not.toContain("__");
  });

  it("adds no index.fakes.ts or mocks.ts when the group registers its fakes elsewhere", async () => {
    const cwd = mkdtempSync(path.join(tmpdir(), "sdk-add-query-"));
    writeFileSync(
      path.join(cwd, "package.json"),
      JSON.stringify({ name: "@example/widgets-sdk" }, null, 2),
    );
    const groupDir = path.join(cwd, "requests", "contacts");
    mkdirSync(groupDir, { recursive: true });
    writeFileSync(path.join(groupDir, "get.fake.ts"), "export const getContactsHandler = {};\n");

    const runId = await createRun(dbKey, AddSdkQueryWorkflowDefinition, {
      input: { path: "./requests/contacts/list.ts", urlPath: "/contacts", method: "get" },
      cwd,
      mode: "script",
    });
    const { output, result } = advanceRun(dbKey, AddSdkQueryWorkflowDefinition, runId);
    await collectOutput(output);
    expect((await result).status).toBe("success");

    expect(existsSync(path.join(groupDir, "list.ts"))).toBe(true);
    expect(existsSync(path.join(groupDir, "index.fakes.ts"))).toBe(false);
    expect(existsSync(path.join(groupDir, "mocks.ts"))).toBe(false);

    const context = AddSdkQueryWorkflowDefinition.context({
      input: { path: "./requests/contacts/list.ts", urlPath: "/contacts", method: "get" },
      cwd,
    });
    const promptStep = AddSdkQueryWorkflowDefinition.steps[2];
    const stepInput = promptStep.input({ context }) as { prompt: string };
    expect(stepInput.prompt).toContain("registered elsewhere");
  });

  it("threads a passed prompt into the update step's own prompt text", () => {
    const context = AddSdkQueryWorkflowDefinition.context({
      input: { path: "./requests/contacts/list.ts", urlPath: "/contacts", method: "get", prompt: "list contacts alphabetically" },
      cwd: "/repo",
    });
    const updateStep = AddSdkQueryWorkflowDefinition.steps[1];
    const stepInput = updateStep.input({ context }) as { prompt: string };
    expect(stepInput.prompt).toContain("Task: list contacts alphabetically");
  });
});
