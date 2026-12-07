/**
 * After a root run commits, run the repo's `npm run verify` (saf-verify) on
 * that commit. The engine treats a failure like a failed commit: the run
 * stops past its last step with the report as the error, the agent fixes
 * what it found, and `saf-workflow next` commits the fixes and verifies
 * again; the run is done once verify passes. Repos without a `verify`
 * script or without saf-verify installed (e.g. a clone without
 * dependencies), and runs with `SAF_WORKFLOW_VERIFY=0`, skip it.
 */
import { spawnSync } from "node:child_process";
import { repoRootFor } from "@saflib/git/working-tree/repo-root";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

/** The outcome, or null when skipped. */
export interface VerifyAfterRunResult {
  ok: boolean;
  /** The end of saf-verify's report. */
  report: string;
}

/** Runs `npm run verify` from `cwd`'s repo root when it has one. */
export function verifyAfterRun(cwd: string, env: NodeJS.ProcessEnv = process.env): VerifyAfterRunResult | null {
  if (env.SAF_WORKFLOW_VERIFY === "0") return null;
  const { result: root } = repoRootFor(cwd);
  if (!root) return null;
  const pkgPath = path.join(root, "package.json");
  if (!existsSync(pkgPath)) return null;
  try {
    const pkg = JSON.parse(readFileSync(pkgPath, "utf8")) as { scripts?: Record<string, string> };
    if (!pkg.scripts?.verify) return null;
  } catch {
    return null;
  }
  if (!existsSync(path.join(root, "node_modules", ".bin", "saf-verify"))) return null;
  const r = spawnSync("npm", ["run", "--silent", "verify"], { cwd: root, encoding: "utf8", maxBuffer: 256 * 1024 * 1024 });
  const report = `${r.stdout ?? ""}${r.stderr ?? ""}`.trimEnd().split("\n").slice(-120).join("\n");
  return { ok: r.status === 0, report };
}
