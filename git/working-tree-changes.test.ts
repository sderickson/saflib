import { describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import { mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  addedLines,
  changedFiles,
  isClean,
  parseAddedLines,
  parseNameStatus,
  snapshotWorkingTree,
  workingTreeFingerprint,
} from "./working-tree-changes.ts";
import { addNote, readNote } from "./notes.ts";
import { gitDir, listSubmodules, superprojectRoot } from "./submodules.ts";

const env = { ...process.env, GIT_AUTHOR_NAME: "T", GIT_AUTHOR_EMAIL: "t@example.com", GIT_COMMITTER_NAME: "T", GIT_COMMITTER_EMAIL: "t@example.com" };

function repo() {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "saflib-git-changes-")));
  const git = (...args: string[]) => execFileSync("git", args, { cwd: root, encoding: "utf8", env }).trim();
  git("init", "-q", "-b", "main");
  writeFileSync(join(root, "keep.ts"), "a\nb\n");
  writeFileSync(join(root, "gone.ts"), "x\n");
  git("add", "-A");
  git("commit", "-qm", "base");
  return { root, git, base: git("rev-parse", "HEAD") };
}

describe("parseNameStatus", () => {
  it("reads adds, edits, deletes and renames", () => {
    expect(parseNameStatus("A\tnew.ts\nM\tedit.ts\nD\tgone.ts\nR087\told.ts\tmoved.ts")).toEqual([
      { path: "new.ts", status: "A" },
      { path: "edit.ts", status: "M" },
      { path: "gone.ts", status: "D" },
      { path: "moved.ts", status: "R", from: "old.ts" },
    ]);
  });
});

describe("parseAddedLines", () => {
  it("numbers added lines in the new file", () => {
    const diff = ["diff --git a/x b/x", "--- a/x", "+++ b/x", "@@ -3,0 +4,2 @@", "+one", "+two", "@@ -10 +12 @@", "-old", "+new"].join("\n");
    expect(parseAddedLines(diff)).toEqual([
      { line: 4, text: "one" },
      { line: 5, text: "two" },
      { line: 12, text: "new" },
    ]);
  });
});

describe("changes against the working tree", () => {
  it("lists committed, uncommitted and untracked changes, and the lines each added", () => {
    const { root, git, base } = repo();
    writeFileSync(join(root, "keep.ts"), "a\nnew\nb\n");
    git("commit", "-qam", "edit");
    rmSync(join(root, "gone.ts"));
    writeFileSync(join(root, "fresh.ts"), "1\n2");
    expect(changedFiles(root, base).result).toEqual([
      { path: "gone.ts", status: "D" },
      { path: "keep.ts", status: "M" },
      { path: "fresh.ts", status: "A" },
    ]);
    expect(addedLines(root, base, { path: "keep.ts", status: "M" }).result).toEqual([{ line: 2, text: "new" }]);
    expect(addedLines(root, base, { path: "fresh.ts", status: "A" }).result).toEqual([
      { line: 1, text: "1" },
      { line: 2, text: "2" },
    ]);
    expect(addedLines(root, base, { path: "gone.ts", status: "D" }).result).toEqual([]);
  });

  it("fingerprints the working tree, says whether it's clean, and snapshots it", () => {
    const { root, base } = repo();
    const clean = workingTreeFingerprint(root).result;
    expect(isClean(root).result).toBe(true);
    expect(snapshotWorkingTree(root).result).toBe(base);

    writeFileSync(join(root, "keep.ts"), "changed\n");
    expect(workingTreeFingerprint(root).result).not.toBe(clean);
    expect(isClean(root).result).toBe(false);
    const snapshot = snapshotWorkingTree(root).result!;
    expect(snapshot).not.toBe(base);
    expect(execFileSync("git", ["rev-parse", `${snapshot}^1`], { cwd: root, encoding: "utf8" }).trim()).toBe(base);

    writeFileSync(join(root, "untracked.ts"), "u\n");
    const withUntracked = workingTreeFingerprint(root).result;
    writeFileSync(join(root, "untracked.ts"), "u2\n");
    expect(workingTreeFingerprint(root).result).not.toBe(withUntracked);
  });
});

describe("notes", () => {
  it("writes, replaces and reads a commit's note; null when it has none", () => {
    const { root, base } = repo();
    expect(readNote(root, "test", base).result).toBeNull();
    addNote(root, { ref: "test", commit: base, message: "one" });
    addNote(root, { ref: "test", commit: base, message: "two" });
    expect(readNote(root, "test", base).result).toBe("two");
  });
});

describe("submodules", () => {
  it("finds no submodules or superproject in a plain repo, and its git dir", () => {
    const { root } = repo();
    expect(listSubmodules(root)).toEqual([]);
    expect(superprojectRoot(root).result).toBeNull();
    expect(gitDir(root).result).toBe(join(root, ".git"));
  });
});
