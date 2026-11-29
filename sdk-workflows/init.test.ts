import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import type { DbKey } from "@saflib/new-workflows-db";
import { newWorkflowsDbManager } from "@saflib/new-workflows-db/instances";
import { createRun, advanceRun, collectOutput } from "@saflib/new-workflows";
import { SdkInitWorkflowDefinition } from "./init.ts";

function writePackage(dir: string, name: string): void {
  mkdirSync(dir, { recursive: true });
  writeFileSync(
    path.join(dir, "package.json"),
    JSON.stringify({ name }, null, 2),
  );
}

describe("sdk/init", () => {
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

  it("scaffolds the offshoot sdk package", async () => {
    const root = mkdtempSync(path.join(tmpdir(), "sdk-init-"));
    writePackage(path.join(root, "service", "sdk"), "@acme/shop-sdk");

    const runId = await createRun(dbKey, SdkInitWorkflowDefinition, {
      input: { name: "dossier" },
      cwd: root,
      mode: "script",
    });

    // The copy; the rest install and typecheck.
    for (let i = 0; i < 1; i++) {
      const { output, result } = advanceRun(
        dbKey,
        SdkInitWorkflowDefinition,
        runId,
      );
      await collectOutput(output);
      expect((await result).status).toBe("success");
    }

    const sdkPkg = JSON.parse(
      readFileSync(path.join(root, "dossier", "sdk", "package.json"), "utf-8"),
    );
    expect(sdkPkg.name).toBe("@acme/shop-dossier-sdk");
  });
});
