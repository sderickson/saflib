/**
 * What `saf-verify` remembers between runs. The last passing state, kept in
 * the repo's git dir, lets the next run skip work nothing has changed since
 * and scope its tests to what has. Results on clean commits are written as
 * git notes (`refs/notes/saf-verify`), which the dev site's review reads to
 * show whether each bundle's last commit passed.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { isAncestor } from "@saflib/git/commits/is-ancestor";
import { addNote } from "@saflib/git/commits/notes";
import { resolveRef } from "@saflib/git/refs/resolve-ref";
import { snapshotWorkingTree } from "@saflib/git/working-tree/changes";
import { gitDir } from "@saflib/git/working-tree/submodules";
import { must } from "./must.ts";

/** The notes ref verify results are written to. */
export const NOTES_REF = "saf-verify";

/** The last passing run. */
export interface LastPass {
  /** The working tree's fingerprint when it passed. */
  fingerprint: string;
  /** A commit holding that state (HEAD, or a `git stash create` snapshot of uncommitted changes). */
  snapshot: string;
  tier: "fast" | "full";
  at: string;
}

/** A verify result, as written to a commit's note. */
export interface VerifyNote {
  result: "pass" | "fail";
  tier: "fast" | "full";
  at: string;
  /** The checks that failed. */
  failed: string[];
}

function statePath(root: string): string {
  return path.join(must(gitDir(root)), "saf-verify", "last-pass.json");
}

/** The last passing run in this repo, if any. */
export function readLastPass(root: string): LastPass | null {
  const p = statePath(root);
  if (!existsSync(p)) return null;
  try {
    return JSON.parse(readFileSync(p, "utf8")) as LastPass;
  } catch {
    return null;
  }
}

/** Remembers that the working tree passed, with a commit that holds its state. */
export function writeLastPass(root: string, pass: Omit<LastPass, "snapshot">): void {
  const snapshot = must(snapshotWorkingTree(root));
  const p = statePath(root);
  mkdirSync(path.dirname(p), { recursive: true });
  writeFileSync(p, JSON.stringify({ ...pass, snapshot }, null, 2) + "\n");
}

/** Where tests can be scoped from: the last pass's snapshot, if it's still there and HEAD descends from its base. */
export function testsSince(root: string, last: LastPass | null, forkPoint: string): string {
  if (!last) return forkPoint;
  if (resolveRef(root, `${last.snapshot}^{commit}`).error) return forkPoint;
  // A stash snapshot's first parent is the HEAD it was made on.
  const onto = resolveRef(root, `${last.snapshot}^1`).result ?? last.snapshot;
  const onBranch = isAncestor(root, onto, "HEAD").result === true;
  const sinceFork = isAncestor(root, forkPoint, onto).result === true;
  return onBranch && sinceFork ? last.snapshot : forkPoint;
}

/** Writes the result on HEAD as a note (replacing any earlier one). */
export function writeNote(root: string, note: VerifyNote): void {
  addNote(root, { ref: NOTES_REF, commit: "HEAD", message: JSON.stringify(note) });
}
