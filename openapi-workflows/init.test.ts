import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import type { DbKey } from "@saflib/new-workflows-db";
import { newWorkflowsDbManager } from "@saflib/new-workflows-db/instances";
import { createRun, advanceRun, collectOutput } from "@saflib/new-workflows";
import { OpenapiInitWorkflowDefinition } from "./init.ts";

function writePackage(dir: string, name: string): void {
  mkdirSync(dir, { recursive: true });
  writeFileSync(
    path.join(dir, "package.json"),
    JSON.stringify({ name }, null, 2),
  );
}

describe("openapi/init", () => {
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

  it("scaffolds the offshoot spec and test packages", async () => {
    const root = mkdtempSync(path.join(tmpdir(), "openapi-init-"));
    writePackage(path.join(root, "service", "spec"), "@acme/shop-spec");

    const runId = await createRun(dbKey, OpenapiInitWorkflowDefinition, {
      input: { name: "dossier" },
      cwd: root,
      mode: "script",
    });

    // The two copies; the rest install and generate.
    for (let i = 0; i < 2; i++) {
      const { output, result } = advanceRun(
        dbKey,
        OpenapiInitWorkflowDefinition,
        runId,
      );
      await collectOutput(output);
      expect((await result).status).toBe("success");
    }

    const specPkg = JSON.parse(
      readFileSync(path.join(root, "dossier", "spec", "package.json"), "utf-8"),
    );
    expect(specPkg.name).toBe("@acme/shop-dossier-spec");
    const testPkg = JSON.parse(
      readFileSync(path.join(root, "dossier", "test", "package.json"), "utf-8"),
    );
    expect(testPkg.name).toBe("@acme/shop-dossier-test");
  });
});
