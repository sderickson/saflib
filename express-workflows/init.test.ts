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
import { ExpressInitWorkflowDefinition } from "./init.ts";

function writePackage(dir: string, name: string): void {
  mkdirSync(dir, { recursive: true });
  writeFileSync(
    path.join(dir, "package.json"),
    JSON.stringify({ name }, null, 2),
  );
}

describe("express/init", () => {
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

  it("scaffolds the offshoot http package and mounts it in the composition root", async () => {
    const root = mkdtempSync(path.join(tmpdir(), "express-init-"));
    writePackage(path.join(root, "service", "http"), "@acme/shop-http");
    const monolithDir = path.join(root, "service", "monolith");
    writePackage(monolithDir, "@acme/shop-monolith");
    copyFileSync(
      path.join(templatesProductRoot, "service/monolith/http.ts"),
      path.join(monolithDir, "http.ts"),
    );

    const runId = await createRun(dbKey, ExpressInitWorkflowDefinition, {
      input: { name: "dossier" },
      cwd: root,
      mode: "script",
    });

    // The two copies and the dependency transform; the rest install and typecheck.
    for (let i = 0; i < 3; i++) {
      const { output, result } = advanceRun(
        dbKey,
        ExpressInitWorkflowDefinition,
        runId,
      );
      await collectOutput(output);
      expect((await result).status).toBe("success");
    }

    const offshootPkg = JSON.parse(
      readFileSync(path.join(root, "dossier", "http", "package.json"), "utf-8"),
    );
    expect(offshootPkg.name).toBe("@acme/shop-dossier-http");
    const monolithPkg = JSON.parse(
      readFileSync(path.join(monolithDir, "package.json"), "utf-8"),
    );
    expect(monolithPkg.dependencies["@acme/shop-dossier-http"]).toBe("*");
    expect(readFileSync(path.join(monolithDir, "http.ts"), "utf-8")).toContain(
      "@acme/shop-dossier-http",
    );
  });
});
