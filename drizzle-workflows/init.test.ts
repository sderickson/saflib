import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import type { DbKey } from "@saflib/new-workflows-db";
import { newWorkflowsDbManager } from "@saflib/new-workflows-db/instances";
import { createRun, advanceRun, collectOutput } from "@saflib/new-workflows";
import { templatesProductRoot } from "@saflib/templates";
import { DrizzleInitWorkflowDefinition } from "./init.ts";

describe("drizzle/init", () => {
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

  it("scaffolds the offshoot db and weaves it into the parent db", async () => {
    const root = mkdtempSync(path.join(tmpdir(), "drizzle-init-"));
    const parentDir = path.join(root, "service", "db");
    mkdirSync(parentDir, { recursive: true });
    writeFileSync(
      path.join(parentDir, "package.json"),
      JSON.stringify({ name: "@acme/shop-db" }, null, 2),
    );
    copyFileSync(
      path.join(templatesProductRoot, "service/db/schema.ts"),
      path.join(parentDir, "schema.ts"),
    );

    const runId = await createRun(dbKey, DrizzleInitWorkflowDefinition, {
      input: { name: "dossier" },
      cwd: root,
      mode: "script",
    });

    // The two copies and the dependency transform; the rest install and typecheck.
    for (let i = 0; i < 3; i++) {
      const { output, result } = advanceRun(
        dbKey,
        DrizzleInitWorkflowDefinition,
        runId,
      );
      await collectOutput(output);
      expect((await result).status).toBe("success");
    }

    const offshootPkg = JSON.parse(
      readFileSync(path.join(root, "dossier", "db", "package.json"), "utf-8"),
    );
    expect(offshootPkg.name).toBe("@acme/shop-dossier-db");
    const parentPkg = JSON.parse(
      readFileSync(path.join(parentDir, "package.json"), "utf-8"),
    );
    expect(parentPkg.dependencies["@acme/shop-dossier-db"]).toBe("*");
    expect(readFileSync(path.join(parentDir, "schema.ts"), "utf-8")).toContain(
      "@acme/shop-dossier-db",
    );
  });
});
