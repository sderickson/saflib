/**
 * The files one bundle's commits touched, for the review's file list: what
 * each did over those commits, and its content at head.
 */
import { execFileSync } from "node:child_process";
import { diffCommits } from "@saflib/git/commits/diff-commits";
import { laterNames } from "@saflib/git/commits/later-names";
import { gitDirEnv } from "@saflib/git/refs/git-dir-env";
import { extractTestCases } from "@saflib/parser";

/** One test in a test file's spec, and whether the branch added or removed it. */
export interface BundleFileTest {
  name: string;
  change: "added" | "removed" | "unchanged";
  line: number | null;
}

/** A file a bundle touched (matches the spec's `review-bundle-file`). */
export interface BundleFile {
  path: string;
  status: "added" | "removed" | "modified";
  added_lines: number;
  removed_lines: number;
  head_blob: string | null;
  package_name: string | null;
  package_directory: string | null;
  package_kind: string | null;
  /** Test files: the whole spec at head, and what the branch removed. */
  tests?: BundleFileTest[];
}

const TEST_FILE = /\.(test|spec)\.[cm]?[jt]sx?$/;

/** The tests declared in `path` at `rev` (none when it isn't there). */
function testsAt(cwd: string, rev: string, path: string, present: boolean) {
  if (!present) return [];
  try {
    return extractTestCases(git(cwd, ["show", `${rev}:${path}`]));
  } catch {
    return [];
  }
}

/** A test file's spec: every test at head in file order, then those removed. */
function fileTests(cwd: string, base: string, head: string, path: string, atBase: boolean, atHead: boolean): BundleFileTest[] {
  const after = testsAt(cwd, head, path, atHead);
  const before = testsAt(cwd, base, path, atBase);
  const had = new Set(before.map((t) => t.fullName));
  const has = new Set(after.map((t) => t.fullName));
  return [
    ...after.map((t) => ({ name: t.fullName, change: had.has(t.fullName) ? ("unchanged" as const) : ("added" as const), line: t.line ?? null })),
    ...before.filter((t) => !has.has(t.fullName)).map((t) => ({ name: t.fullName, change: "removed" as const, line: t.line ?? null })),
  ];
}

function git(cwd: string, args: string[]): string {
  return execFileSync("git", args, { cwd, encoding: "utf8", maxBuffer: 64 * 1024 * 1024, env: { ...process.env, ...gitDirEnv(cwd) } });
}

/** Blob hashes of the files at `rev` (only those listed). */
function blobsAt(cwd: string, rev: string, paths: string[]): Map<string, string> {
  const out = new Map<string, string>();
  for (let i = 0; i < paths.length; i += 500) {
    const chunk = paths.slice(i, i + 500);
    for (const line of git(cwd, ["ls-tree", "-r", "-z", rev, "--", ...chunk]).split("\0")) {
      const m = /^\d+ blob ([0-9a-f]+)\t(.+)$/.exec(line);
      if (m) out.set(m[2]!, m[1]!);
    }
  }
  return out;
}

/**
 * Every file `commits` touched (renames as a removal and an addition), with
 * lines summed over them, whether it's new, gone or changed between `base`
 * and `head`, its blob at head, and the package whose directory holds it
 * (the longest match), and for a test file its whole spec. Files that came
 * and went within the branch are left out; one the branch added and then moved
 * is listed where it ended up, in each bundle that did more than move it. Left out too are merge commits' changes
 * (merging main in brings in work reviewed there). Ordered by package, then path.
 */
export function bundleFiles(
  repoRoot: string,
  commits: string[],
  base: string,
  head: string,
  packages: Array<{ package_name: string; directory: string; kind?: string }>,
): BundleFile[] {
  const lines = new Map<string, { added: number; removed: number }>();
  for (const c of commits) {
    for (const row of git(repoRoot, ["show", "--format=", "--numstat", "--no-renames", "--diff-merges=off", "-z", c]).split("\0")) {
      const m = /^(-|\d+)\t(-|\d+)\t(.+)$/.exec(row.trim());
      if (!m) continue;
      const t = lines.get(m[3]!) ?? { added: 0, removed: 0 };
      t.added += m[1] === "-" ? 0 : Number(m[1]);
      t.removed += m[2] === "-" ? 0 : Number(m[2]);
      lines.set(m[3]!, t);
    }
  }
  const moves = laterNames(repoRoot, base, head);
  if (moves.error) throw moves.error;
  const movedTo = new Set(moves.result.values());
  for (const [from, to] of moves.result) if (lines.delete(from)) lines.set(to, { added: 0, removed: 0 });
  for (const p of movedTo) {
    if (!lines.has(p)) continue;
    // What it did to the file under all its names, as its diff shows it.
    const diff = diffCommits(repoRoot, base, head, commits, p, { maxBytes: Infinity });
    if (diff.error) throw diff.error;
    const count = (sign: string) => diff.result.text.split("\n").filter((l) => l.startsWith(sign) && !l.startsWith(`${sign.repeat(3)} `)).length;
    lines.set(p, { added: count("+"), removed: count("-") });
    if (!count("+") && !count("-")) lines.delete(p);
  }
  const paths = [...lines.keys()];
  const atHead = blobsAt(repoRoot, head, paths);
  const atBase = blobsAt(repoRoot, base, paths);
  const dirs = [...packages].sort((a, b) => b.directory.length - a.directory.length);
  const packageOf = (p: string) => dirs.find((d) => d.directory === "" || p === d.directory || p.startsWith(`${d.directory}/`)) ?? null;
  const out: BundleFile[] = [];
  for (const p of paths) {
    const h = atHead.get(p) ?? null;
    const b = atBase.get(p) ?? null;
    if (!h && !b) continue;
    // Back where it started over the branch: one bundle changed it and a later
    // one undid it, so there's nothing to review.
    if (h === b) continue;
    out.push({
      path: p,
      status: !b ? "added" : !h ? "removed" : "modified",
      added_lines: lines.get(p)!.added,
      removed_lines: lines.get(p)!.removed,
      head_blob: h,
      package_name: packageOf(p)?.package_name ?? null,
      package_directory: packageOf(p)?.directory ?? null,
      package_kind: packageOf(p)?.kind ?? null,
      ...(TEST_FILE.test(p) ? { tests: fileTests(repoRoot, base, head, p, !!b, !!h) } : {}),
    });
  }
  return out.sort((a, b) => (a.package_name ?? "~").localeCompare(b.package_name ?? "~") || a.path.localeCompare(b.path));
}
