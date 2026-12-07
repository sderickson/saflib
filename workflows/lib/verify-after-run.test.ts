import { describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { verifyAfterRun } from "./verify-after-run.ts";

function repo(scripts: Record<string, string>, installed = true): string {
  const dir = mkdtempSync(path.join(tmpdir(), "verify-after-run-"));
  execFileSync("git", ["init", "-q"], { cwd: dir });
  writeFileSync(path.join(dir, "package.json"), JSON.stringify({ name: "x", scripts }));
  if (installed) {
    mkdirSync(path.join(dir, "node_modules", ".bin"), { recursive: true });
    writeFileSync(path.join(dir, "node_modules", ".bin", "saf-verify"), "");
  }
  return dir;
}

describe("verifyAfterRun", () => {
  it("skips repos without a verify script or saf-verify installed, and runs with SAF_WORKFLOW_VERIFY=0", () => {
    expect(verifyAfterRun(repo({ test: "true" }), {})).toBeNull();
    expect(verifyAfterRun(repo({ verify: "exit 1" }, false), {})).toBeNull();
    expect(verifyAfterRun(repo({ verify: "exit 1" }), { SAF_WORKFLOW_VERIFY: "0" })).toBeNull();
  });

  it("reports the verify script's result and the end of its output", () => {
    expect(verifyAfterRun(repo({ verify: "echo all good" }), process.env)).toEqual({ ok: true, report: "all good" });
    expect(verifyAfterRun(repo({ verify: "echo broken; exit 1" }), process.env)).toMatchObject({ ok: false, report: "broken" });
  });
});
