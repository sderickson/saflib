/**
 * The `Bundle:` trailers of a branch's commits: which narrative bundle each
 * commit claims for itself (see `claimByTrailers` in narrative-format.ts).
 */
import { execFileSync } from "node:child_process";
import { gitDirEnv } from "@saflib/git/refs/git-dir-env";

/** Commit hash → the bundle slug its `Bundle:` trailer names, for commits in `base..head` that have one. */
export function bundleTrailers(repoRoot: string, base: string, head: string): Map<string, string> {
  let out = "";
  try {
    out = execFileSync("git", ["log", "--no-merges", "--format=%H%x1f%(trailers:key=Bundle,valueonly,separator=%x1e)", `${base}..${head}`], {
      cwd: repoRoot,
      env: { ...process.env, ...gitDirEnv(repoRoot) },
      encoding: "utf8",
      maxBuffer: 64 * 1024 * 1024,
    });
  } catch {
    return new Map();
  }
  return parseBundleTrailers(out);
}

/** Parses `git log --format=%H%x1f%(trailers:key=Bundle,valueonly,separator=%x1e)`; the first trailer wins. */
export function parseBundleTrailers(out: string): Map<string, string> {
  const map = new Map<string, string>();
  for (const line of out.split("\n")) {
    const [hash, value] = line.split("\u001f");
    const slug = value?.split("\u001e")[0]?.trim().replace(/^\{?#?/, "").replace(/\}$/, "");
    if (hash && slug) map.set(hash.trim(), slug);
  }
  return map;
}
