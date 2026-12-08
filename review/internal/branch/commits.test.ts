import { describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { attachCommits, listBranchCommits, parseLogPatch } from "./commits.ts";
import type { ReviewItem } from "#branch/types.ts";

const log = [
  "\x1eaaa\x1f2026-11-01T00:00:00Z\x1fAdd limiter",
  "",
  "diff --git a/a/limit.ts b/a/limit.ts",
  "new file mode 100644",
  "--- /dev/null",
  "+++ b/a/limit.ts",
  "@@ -0,0 +1,2 @@",
  "+export function limit() {}",
  "+export function other() {}",
  "\x1ebbb\x1f2026-11-02T00:00:00Z\x1fMove limiter to its own folder",
  "",
  "diff --git a/a/limit.ts b/a/lib/limit.ts",
  "similarity index 90%",
  "rename from a/limit.ts",
  "rename to a/lib/limit.ts",
  "@@ -2 +2 @@ export function other() {}",
  "-export function other() {}",
  "+export function other(x: number) {}",
  "\x1eccc\x1f2026-11-03T00:00:00Z\x1fAdd a scope",
  "",
  "diff --git a/a/lib/limit.ts b/a/lib/limit.ts",
  "@@ -5,0 +6 @@ export const scopes = [",
  '+  "ops:query",',
  "",
].join("\n");

const item = (id: string, file: string): ReviewItem => ({
  id,
  kind: "export",
  section: "interface",
  package_name: "a",
  name: id.split(":").pop()!,
  change: "added",
  changed: [],
  before: null,
  after: { file_path: file, line: 1, end_line: 1, title: "()", body: "()", doc: null, kind: "function", entry_points: [], fingerprint: "" },
});

describe("branch commits", () => {
  it("leaves out merges, such as main merged in to update the branch", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "branch-commits-"));
    const env = { ...process.env, GIT_AUTHOR_NAME: "t", GIT_AUTHOR_EMAIL: "t@example.com", GIT_COMMITTER_NAME: "t", GIT_COMMITTER_EMAIL: "t@example.com" };
    const git = (...args: string[]) => execFileSync("git", args, { cwd: dir, encoding: "utf8", env }).trim();
    git("init", "--quiet", "-b", "main");
    writeFileSync(path.join(dir, "a.ts"), "a\n");
    writeFileSync(path.join(dir, "main.ts"), "m\n");
    git("add", "-A");
    git("commit", "--quiet", "-m", "base");
    git("checkout", "--quiet", "-b", "feature");
    writeFileSync(path.join(dir, "a.ts"), "a\nb\n");
    git("commit", "--quiet", "-am", "feature work");
    git("checkout", "--quiet", "main");
    writeFileSync(path.join(dir, "main.ts"), "m\nn\n");
    git("commit", "--quiet", "-am", "main moves on");
    git("checkout", "--quiet", "feature");
    git("merge", "--quiet", "--no-edit", "main");
    const head = git("rev-parse", "HEAD");
    const base = git("merge-base", "main", head);

    const { result } = listBranchCommits(dir, base, head);
    expect(result!.map((c) => [c.subject, c.files.map((f) => f.path)])).toEqual([["feature work", ["a.ts"]]]);
  });

  it("parses commits, new files and renames", () => {
    const commits = parseLogPatch(log);
    expect(commits.map((c) => [c.hash, c.subject, c.files.map((f) => [f.old_path ?? null, f.path, f.added])])).toEqual([
      ["aaa", "Add limiter", [[null, "a/limit.ts", true]]],
      ["bbb", "Move limiter to its own folder", [["a/limit.ts", "a/lib/limit.ts", false]]],
      ["ccc", "Add a scope", [[null, "a/lib/limit.ts", false]]],
    ]);
  });

  it("attaches the commits that touched each item, across renames, by name", () => {
    const items = [item("export:a:limit", "a/lib/limit.ts"), item("export:a:other", "a/lib/limit.ts"), item("export:a:scopes", "a/lib/limit.ts")];
    attachCommits(items, parseLogPatch(log));
    expect(items.map((i) => [i.id, i.commits])).toEqual([
      ["export:a:limit", ["aaa"]],
      ["export:a:other", ["aaa", "bbb"]],
      // aaa created the file; ccc edited inside its body (matched through the hunk header).
      ["export:a:scopes", ["aaa", "ccc"]],
    ]);
  });

  it("matches a doc page by file alone (its id is a path, not a name in the text)", () => {
    const doc = { ...item("doc:a:a/lib/limit.ts", "a/lib/limit.ts"), kind: "doc" as const, section: "docs" as const };
    attachCommits([doc], parseLogPatch(log));
    expect(doc.commits).toEqual(["aaa", "bbb", "ccc"]);
  });
});
