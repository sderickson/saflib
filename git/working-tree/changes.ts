import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { ReturnsError } from "@saflib/utils";
import type { GitCommandError } from "../errors/git-command-error.ts";
import { execGit } from "#internal/exec-git.ts";
import { listSubmodules } from "./submodules.ts";

/** One changed file, repo-relative. `R` is a rename (`from` is the old path). */
export interface ChangedFile {
  path: string;
  status: "A" | "M" | "D" | "R";
  from?: string;
}

/** Parses `git diff --name-status -M` output (copies read as adds). */
export function parseNameStatus(out: string): ChangedFile[] {
  const files: ChangedFile[] = [];
  for (const line of out.split("\n")) {
    if (!line) continue;
    const [code, a, b] = line.split("\t") as [string, string, string | undefined];
    const s = code[0];
    if (s === "R" && b) files.push({ path: b, status: "R", from: a });
    else if (s === "A" || s === "C") files.push({ path: b ?? a, status: "A" });
    else if (s === "D") files.push({ path: a, status: "D" });
    else files.push({ path: a, status: "M" });
  }
  return files;
}

function untrackedFiles(repoRoot: string): ReturnsError<string[], GitCommandError> {
  const { result, error } = execGit(repoRoot, ["ls-files", "-z", "--others", "--exclude-standard"]);
  if (error) return { error };
  return { result: result.split("\0").filter(Boolean) };
}

/**
 * Files that differ between `since` and the working tree: committed,
 * staged and unstaged changes, plus untracked files (as added). Submodule
 * pointers are left out; a submodule's changes are its own repo's.
 */
export function changedFiles(repoRoot: string, since: string): ReturnsError<ChangedFile[], GitCommandError> {
  const diff = execGit(repoRoot, ["diff", "--name-status", "-M", since]);
  if (diff.error) return { error: diff.error };
  const untracked = untrackedFiles(repoRoot);
  if (untracked.error) return { error: untracked.error };
  const subs = new Set(listSubmodules(repoRoot));
  const files = [...parseNameStatus(diff.result), ...untracked.result.map((p): ChangedFile => ({ path: p, status: "A" }))];
  return { result: files.filter((f) => !subs.has(f.path)) };
}

/** The `+` lines of a `git diff -U0`, numbered in the new file. */
export function parseAddedLines(diff: string): Array<{ line: number; text: string }> {
  const out: Array<{ line: number; text: string }> = [];
  let next = 0;
  for (const raw of diff.split("\n")) {
    const hunk = /^@@ -\d+(?:,\d+)? \+(\d+)(?:,\d+)? @@/.exec(raw);
    if (hunk) {
      next = Number(hunk[1]);
      continue;
    }
    if (raw.startsWith("+++")) continue;
    if (raw.startsWith("+")) out.push({ line: next++, text: raw.slice(1) });
    else if (!raw.startsWith("-") && !raw.startsWith("\\")) next++;
  }
  return out;
}

/**
 * The lines `file` gained between `since` and the working tree, numbered
 * in the current file: all of it when it's new or untracked, none when
 * it was deleted.
 */
export function addedLines(
  repoRoot: string,
  since: string,
  file: ChangedFile,
): ReturnsError<Array<{ line: number; text: string }>, GitCommandError> {
  if (file.status === "D") return { result: [] };
  const tracked = !execGit(repoRoot, ["ls-files", "--error-unmatch", "--", file.path]).error;
  if (!tracked || file.status === "A") {
    const abs = join(repoRoot, file.path);
    if (!existsSync(abs)) return { result: [] };
    return { result: readFileSync(abs, "utf8").split("\n").map((text, i) => ({ line: i + 1, text })) };
  }
  const { result, error } = execGit(repoRoot, ["diff", "-U0", since, "--", file.path]);
  if (error) return { error };
  return { result: parseAddedLines(result) };
}

/**
 * A hash of the working tree's whole state: HEAD, uncommitted changes and
 * untracked files' contents. Equal fingerprints mean nothing changed, so a
 * result computed for one (a passing check, say) still holds.
 */
export function workingTreeFingerprint(repoRoot: string): ReturnsError<string, GitCommandError> {
  const head = execGit(repoRoot, ["rev-parse", "HEAD"]);
  if (head.error) return { error: head.error };
  const diff = execGit(repoRoot, ["diff", "HEAD", "--binary"]);
  if (diff.error) return { error: diff.error };
  const untracked = untrackedFiles(repoRoot);
  if (untracked.error) return { error: untracked.error };
  const h = createHash("sha256");
  h.update(head.result);
  h.update(diff.result);
  for (const p of untracked.result) {
    h.update(p);
    const abs = join(repoRoot, p);
    if (existsSync(abs)) h.update(readFileSync(abs));
  }
  return { result: h.digest("hex") };
}

/** Whether the working tree has no uncommitted or untracked changes (submodules' own changes aside). */
export function isClean(repoRoot: string): ReturnsError<boolean, GitCommandError> {
  const { result, error } = execGit(repoRoot, ["status", "--porcelain", "--ignore-submodules"]);
  if (error) return { error };
  return { result: result.trim() === "" };
}

/**
 * A commit holding the working tree's tracked state without touching it
 * (`git stash create`: its first parent is HEAD), or HEAD itself when
 * nothing is uncommitted. Untracked files aren't in it.
 */
export function snapshotWorkingTree(repoRoot: string): ReturnsError<string, GitCommandError> {
  const stash = execGit(repoRoot, ["stash", "create"]);
  if (stash.error) return { error: stash.error };
  if (stash.result.trim()) return { result: stash.result.trim() };
  const head = execGit(repoRoot, ["rev-parse", "HEAD"]);
  if (head.error) return { error: head.error };
  return { result: head.result.trim() };
}
