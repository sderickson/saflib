import { existsSync, readFileSync, realpathSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { listWorkingTreeFiles } from "@saflib/git/working-tree/list-working-tree-files";

/** Above this many paths, list the whole tree rather than name each to git. */
const MAX_LISTED_PATHS = 200;

/** Which of `paths` git tracks, or would if they were added (new, not ignored). */
function visiblePaths(repo_root: string, paths: string[]): Set<string> {
  const listed = listWorkingTreeFiles(repo_root, paths.length > MAX_LISTED_PATHS ? [] : paths);
  // Git refuses paths outside the repository or through a symlinked folder.
  if (listed.error) return new Set();
  const wanted = new Set(paths);
  return new Set(listed.result.filter((p) => wanted.has(p)));
}

/**
 * The contents of files in the working tree, by repo-relative path, so what
 * isn't committed yet can be shown. Leaves out any that isn't a file git
 * tracks or would track: a checkout also holds ignored files with secrets
 * (`.env`), and git's own folder. A symlink counts as the file it leads to.
 */
export function readWorkingTreeFiles(repo_root: string, paths: string[]): Map<string, string> {
  const out = new Map<string, string>();
  const wanted = paths.filter((p) => p && !p.includes("\0"));
  if (!wanted.length) return out;
  const visible = visiblePaths(repo_root, wanted);
  const root = realpathSync(repo_root);
  const found: Array<{ path: string; target: string }> = [];
  for (const path of wanted) {
    const abs = join(root, path);
    if (!visible.has(path) || !existsSync(abs) || !statSync(abs).isFile()) continue;
    found.push({ path, target: relative(root, realpathSync(abs)).split(sep).join("/") });
  }
  const linked = found.filter((f) => f.target !== f.path && !f.target.startsWith("../"));
  const visibleTargets = linked.length ? visiblePaths(repo_root, linked.map((f) => f.target)) : new Set<string>();
  for (const { path, target } of found) {
    if (target !== path && !visibleTargets.has(target)) continue;
    out.set(path, readFileSync(join(root, target), "utf8"));
  }
  return out;
}
