/**
 * Keeps generated reference docs in step with the code, so the branch review
 * never fails on "docs behind" alone. Before the checks run, `saf-verify`
 * regenerates the docs of each package whose code changed since the last
 * pass. Then, per package:
 *
 * - its code is all committed: the new docs are committed on their own
 *   ("Reference docs"), after the code they describe, which is the order the
 *   review's check wants;
 * - its code has uncommitted changes: the docs are staged beside it, to go in
 *   the same commit (committing them first would put them before the change
 *   and fail the check again).
 * - the Stop hook (`commit: false`) only ever stages.
 */
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import type { ChangedFile } from "@saflib/git/working-tree/changes";
import { isTestFile } from "./test-hygiene.ts";

/** Folders `saf-docs generate` writes, under a package's `docs/`. */
const GENERATED = ["ref", "cli", "env", "workflows"];
const SOURCE = /\.(ts|tsx|mts|vue|ya?ml)$/;

/** What happened to one package's docs. */
export interface DocsRefresh {
  /** Package directory, relative to the repo root. */
  dir: string;
  outcome: "committed" | "staged" | "unchanged" | "failed";
  /** The generator's output, when it failed. */
  output?: string;
}

/** Whether a path is one of the folders `saf-docs generate` writes. */
export function isGeneratedDoc(file: string): boolean {
  return GENERATED.some((g) => file.includes(`/docs/${g}/`) || file.startsWith(`docs/${g}/`));
}

/**
 * Package directories (relative to the repo root) whose generated docs may be
 * behind: they keep generated docs and a non-test source file in them changed.
 * `packageDirOf` maps a file to its package directory, or null.
 */
export function packagesToRefresh(
  changes: ChangedFile[],
  packageDirOf: (file: string) => string | null,
  hasGeneratedDocs: (dir: string) => boolean,
): string[] {
  const dirs = new Set<string>();
  for (const f of changes) {
    if (f.status === "D" || !SOURCE.test(f.path) || isTestFile(f.path) || isGeneratedDoc(f.path)) continue;
    if (f.path.includes("/docs/") || f.path.startsWith("docs/")) continue;
    const dir = packageDirOf(f.path);
    if (dir !== null && hasGeneratedDocs(dir)) dirs.add(dir);
  }
  return [...dirs].sort();
}

/** The nearest directory at or above `file` (inside `root`) with a package.json. */
function nearestPackageDir(root: string, file: string): string | null {
  let dir = path.dirname(file);
  while (dir !== "." && dir !== "/" && dir !== "") {
    if (existsSync(path.join(root, dir, "package.json"))) return dir;
    dir = path.dirname(dir);
  }
  return null;
}

const git = (root: string, args: string[]) => execFileSync("git", args, { cwd: root, encoding: "utf8" });

/** Changed paths under `dir` (staged, unstaged or untracked), from `git status`. */
function dirtyPaths(root: string, dir: string): string[] {
  return git(root, ["status", "--porcelain", "-uall", "--", dir])
    .split("\n")
    .filter(Boolean)
    .map((l) => l.slice(3).replace(/^.* -> /, ""));
}

/** Regenerates the docs of the packages changed in `changes`, and commits or stages them. */
export function refreshReferenceDocs(root: string, changes: ChangedFile[], options: { quiet: boolean; commit: boolean }): DocsRefresh[] {
  const { quiet } = options;
  const dirs = packagesToRefresh(
    changes,
    (f) => nearestPackageDir(root, f),
    (d) => GENERATED.some((g) => existsSync(path.join(root, d, "docs", g))),
  );
  const results: DocsRefresh[] = [];
  const toCommit: string[] = [];
  for (const dir of dirs) {
    if (!quiet) process.stderr.write(`… reference docs: ${dir}\n`);
    const r = spawnSync("npm exec --silent saf-docs generate", { cwd: path.join(root, dir), shell: true, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
    if (r.status !== 0) {
      results.push({ dir, outcome: "failed", output: `${r.stdout ?? ""}${r.stderr ?? ""}` });
      continue;
    }
    const dirty = dirtyPaths(root, dir);
    const docs = dirty.filter(isGeneratedDoc);
    if (!docs.length) {
      results.push({ dir, outcome: "unchanged" });
      continue;
    }
    git(root, ["add", "-A", "--", ...docs]);
    if (!options.commit || dirty.some((p) => !isGeneratedDoc(p))) results.push({ dir, outcome: "staged" });
    else {
      toCommit.push(...docs);
      results.push({ dir, outcome: "committed" });
    }
  }
  if (toCommit.length) {
    const names = results.filter((r) => r.outcome === "committed").map((r) => r.dir);
    // Only these paths: whatever else is staged stays staged for the author.
    git(root, ["commit", "-q", "-m", `Reference docs: ${names.join(", ")}`, "--", ...toCommit]);
  }
  return results;
}

/** Report lines for the refreshes that did something. */
export function describeRefreshes(label: string, results: DocsRefresh[]): string[] {
  const at = (dir: string) => (label === "." ? dir : `${label}/${dir}`);
  return results.flatMap((r) => {
    if (r.outcome === "committed") return [`↻ reference docs regenerated and committed: ${at(r.dir)}`];
    if (r.outcome === "staged") return [`↻ reference docs regenerated and staged (commit them with the change): ${at(r.dir)}`];
    if (r.outcome === "failed") return [`✗ reference docs: \`saf-docs generate\` failed in ${at(r.dir)}`];
    return [];
  });
}
