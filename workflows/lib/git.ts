import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { subprocessEnv } from "./subprocess-env.ts";

const execFileAsync = promisify(execFile);

const LOCK_RETRY_ATTEMPTS = 5;
const LOCK_RETRY_DELAY_MS = 100;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function runGit(cwd: string, args: string[]): Promise<string> {
  for (let attempt = 1; ; attempt++) {
    try {
      const { stdout } = await execFileAsync("git", args, { cwd, env: subprocessEnv() });
      return stdout;
    } catch (error) {
      const detail = gitErrorDetail(error);
      // `index.lock` is transient by nature — held only for the brief
      // window of another `git add`/`commit` actually running. This
      // module operates repo-*wide* (see `commitIfDirty`'s doc), so two
      // steps (different runs, or a nested + parent pair) touching the
      // same shared checkout at the same moment is an expected case here,
      // not a rare fluke — worth a few short retries before giving up.
      if (detail?.includes("index.lock") && attempt < LOCK_RETRY_ATTEMPTS) {
        await sleep(LOCK_RETRY_DELAY_MS);
        continue;
      }
      // `execFile`'s own error `.message` only ever includes stderr — a
      // git failure that explains itself on stdout (e.g. `commit`'s
      // "nothing to commit, working tree clean") otherwise vanishes
      // entirely from whatever error message a caller persists or
      // displays, making a real failure undiagnosable after the fact.
      if (detail) throw new Error(`git ${args.join(" ")} failed: ${detail}`);
      throw error;
    }
  }
}

function gitErrorDetail(error: unknown): string | undefined {
  if (!error || typeof error !== "object" || !("stdout" in error || "stderr" in error)) {
    return undefined;
  }
  const { stdout, stderr } = error as { stdout?: string; stderr?: string };
  const detail = [stdout, stderr].filter(Boolean).join("\n").trim();
  return detail || undefined;
}

/**
 * The repo root containing `cwd`, or `undefined` if `cwd` isn't inside a
 * git working tree at all (e.g. a test fixture's scratch directory) —
 * every operation here is a no-op in that case, not an error, since most
 * of the existing test suite runs against plain temp dirs.
 */
async function findGitRoot(cwd: string): Promise<string | undefined> {
  try {
    return (await runGit(cwd, ["rev-parse", "--show-toplevel"])).trim();
  } catch {
    return undefined;
  }
}

/**
 * Pathspecs for "the whole repo except `preserved`", for commands run from
 * the repo root: files that were already uncommitted when a run started,
 * which the run leaves alone (see `preserved_paths` on the run).
 */
function exceptPreserved(preserved: readonly string[] | null | undefined): string[] {
  return ["--", ".", ...(preserved ?? []).map((p) => `:(exclude,literal)${p}`)];
}

/**
 * Unstages `preserved` paths the user had staged before the run, so a
 * checkpoint or commit doesn't take them. Their contents stay in the working
 * tree; only their staging is undone.
 */
async function unstagePreserved(
  git: (args: string[]) => Promise<string>,
  preserved: readonly string[] | null | undefined,
): Promise<void> {
  if (!preserved?.length) return;
  const head = await git(["rev-parse", "--verify", "-q", "HEAD"]).catch(() => "");
  if (!head.trim()) return;
  await git(["reset", "-q", "HEAD", "--", ...preserved.map((p) => `:(literal)${p}`)]);
}

/**
 * Commits every change (tracked + untracked) in `cwd`'s repo, if there are
 * any. No-op — not an error — when `cwd` isn't a git repo, or there's
 * nothing to commit. Returns whether a commit was actually made.
 *
 * Always resolves to the repo *root* first (via `findGitRoot`) rather than
 * operating from `cwd` directly: `git add -A`/`status` are repo-wide
 * regardless of cwd, but doing this consistently at the root keeps this
 * function's behavior independent of which subdirectory a workflow's `cd`
 * steps happen to have left it in.
 */
export async function commitIfDirty(
  cwd: string,
  message: string,
  /** Called with each git command's duration, so callers can report slow commits. */
  onTiming?: (command: string, ms: number) => void,
  /**
   * Called before committing with the staged files, relative to the repo
   * root. Submodule pointer moves are left out: this checkout's submodules
   * are shared with whatever else is running, so they aren't the step's.
   */
  onStaged?: (files: string[], repoRoot: string) => void,
  options?: {
    /** Amend HEAD (keeping its message) instead of making a new commit. */
    amend?: boolean;
    /** Paths to leave out: already uncommitted when the run started. */
    preserved?: readonly string[] | null;
  },
): Promise<boolean> {
  const root = await findGitRoot(cwd);
  if (!root) return false;
  const git = async (args: string[]) => {
    const started = Date.now();
    try {
      return await runGit(root, args);
    } finally {
      onTiming?.(args[0]!, Date.now() - started);
    }
  };
  // `--ignore-submodules=dirty`: a submodule whose own working tree has
  // changes can't be committed from here (see below), and scanning that
  // working tree is the slowest part of status on a large checkout (several
  // seconds over Docker Desktop's file sharing). A submodule whose checked-out
  // commit moved still shows up, and gets staged.
  const status = await git(["status", "--porcelain", "--ignore-submodules=dirty"]);
  if (!status.trim()) return false;
  await git(["add", "-A", ...exceptPreserved(options?.preserved)]);
  await unstagePreserved(git, options?.preserved);
  // `git add -A` can leave *nothing* actually staged even though `status`
  // reported the tree as dirty — a submodule (e.g. this monorepo's own
  // `saflib`) whose own working tree has uncommitted changes, but whose
  // checked-out commit hasn't changed, shows up as dirty in the
  // superproject ("modified content") with nothing for the superproject
  // itself to stage; only committing *inside* the submodule resolves
  // that, which is out of scope here. Committing anyway would just fail
  // with git's own "no changes added to commit". Checking what's staged
  // (rather than special-casing submodules by name/pattern) generalizes
  // to any other "reported dirty but unstageable from here" case too.
  const staged = await git(["diff", "--cached", "--raw", "-z"]);
  if (!staged.trim()) return false;
  onStaged?.(parseStagedFiles(staged), root);
  try {
    await git(options?.amend ? ["commit", "--amend", "--no-edit"] : ["commit", "-m", message]);
  } catch (error) {
    // This operates repo-*wide* (see the module doc), so a genuinely
    // concurrent commit — a different run/step touching the same shared
    // checkout — can land its own commit in the gap between the dirty
    // check above and this one, leaving nothing staged by the time we get
    // here ("nothing to commit, working tree clean"). Re-check rather than
    // pattern-match the error text: if the tree is clean now, the changes
    // this call cared about are already committed (just not by us) — a
    // benign race, not a failure worth surfacing as one.
    const statusAfter = await git(["status", "--porcelain", "--ignore-submodules=dirty"]);
    if (!statusAfter.trim()) return true;
    throw error;
  }
  return true;
}

/**
 * HEAD's full message, or null when `cwd` isn't in a git repo or has no
 * commits.
 */
export async function headCommitMessage(cwd: string): Promise<string | null> {
  const root = await findGitRoot(cwd);
  if (!root) return null;
  try {
    return await runGit(root, ["log", "-1", "--format=%B"]);
  } catch {
    return null;
  }
}

/**
 * Uncommitted changes in `cwd`'s repo (staged, unstaged and untracked;
 * ignored files and dirty submodule trees left out), as repo-relative paths.
 * Empty when `cwd` isn't in a git repo.
 */
export async function uncommittedFiles(cwd: string): Promise<string[]> {
  const root = await findGitRoot(cwd);
  if (!root) return [];
  const status = await runGit(root, ["status", "--porcelain", "-z", "--ignore-submodules=dirty"]);
  const tokens = status.split("\0").filter(Boolean);
  const files: string[] = [];
  for (let i = 0; i < tokens.length; i++) {
    const entry = tokens[i]!;
    files.push(entry.slice(3));
    // A rename or copy is followed by its original path.
    if (/^[RC]/.test(entry)) files.push(tokens[++i]!);
  }
  return files;
}

/** What {@link stageCheckpoint} staged for one step. */
export interface StagedCheckpoint {
  /** The index's tree after staging: the step's checkpoint. */
  tree: string;
  /** Files the step changed (the index before vs after), relative to the repo root; submodule pointers left out. */
  files: string[];
  repoRoot: string;
}

/**
 * Stages everything (`git add -A`) as a step's checkpoint, instead of
 * committing it: the index holds each finished step's work, so reverting a
 * failed attempt (`git checkout -- .` + `git clean -fd`, see
 * {@link revertUncommittedChanges}) goes back to the last checkpoint, and
 * the run makes one commit when it's done. The step's own files are the
 * difference between the index's tree before and after. Returns null when
 * `cwd` isn't in a git repo or the step changed nothing stageable.
 */
export async function stageCheckpoint(
  cwd: string,
  /** Called with each git command's duration, so callers can report slow staging. */
  onTiming?: (command: string, ms: number) => void,
  /** Paths to leave unstaged: already uncommitted when the run started. */
  preserved?: readonly string[] | null,
): Promise<StagedCheckpoint | null> {
  const root = await findGitRoot(cwd);
  if (!root) return null;
  const git = async (args: string[]) => {
    const started = Date.now();
    try {
      return await runGit(root, args);
    } finally {
      onTiming?.(args[0]!, Date.now() - started);
    }
  };
  // See commitIfDirty for why submodules with dirty working trees are skipped.
  const status = await git(["status", "--porcelain", "--ignore-submodules=dirty"]);
  if (!status.trim()) return null;
  await unstagePreserved(git, preserved);
  const before = (await git(["write-tree"])).trim();
  await git(["add", "-A", ...exceptPreserved(preserved)]);
  const tree = (await git(["write-tree"])).trim();
  if (tree === before) return null;
  const files = parseStagedFiles(await git(["diff", "--raw", "-z", before, tree]));
  return { tree, files, repoRoot: root };
}

/** File paths from `git diff --raw -z`, skipping submodules (mode 160000). */
export function parseStagedFiles(raw: string): string[] {
  const tokens = raw.split("\0").filter(Boolean);
  const files: string[] = [];
  for (let i = 0; i < tokens.length; i++) {
    const meta = tokens[i]!;
    if (!meta.startsWith(":")) continue;
    const [srcMode, dstMode, , , status = ""] = meta.slice(1).split(" ");
    // Renames and copies list the old path, then the new one.
    const pathCount = /^[RC]/.test(status) ? 2 : 1;
    const paths = tokens.slice(i + 1, i + 1 + pathCount);
    i += pathCount;
    if (srcMode === "160000" || dstMode === "160000") continue;
    files.push(paths[paths.length - 1]!);
  }
  return files;
}

/**
 * Discards every unstaged change (tracked + untracked) in `cwd`'s *whole
 * repo*, back to the index: `git checkout -- .` + `git clean -fd` from the
 * repo root. Staged work (earlier steps' checkpoints) is kept. No-op when
 * `cwd` isn't a git repo.
 *
 * DESTRUCTIVE, and repo-wide: since every successful step stages its work
 * (see `stageCheckpoint`), this is meant to discard exactly what the *last*
 * (failed) step attempt itself changed — but it has no way to distinguish
 * that from any other uncommitted work sitting in the same checkout at
 * the same time (a manual edit, a different concurrently-running run).
 * Only call this right before retrying a step that just failed, on a
 * checkout you're confident nothing else is concurrently editing. Paths
 * the run was told to preserve (uncommitted before it started) are left
 * alone.
 */
export async function revertUncommittedChanges(
  cwd: string,
  /** Paths to leave as they are: already uncommitted when the run started. */
  preserved?: readonly string[] | null,
): Promise<void> {
  const root = await findGitRoot(cwd);
  if (!root) return;
  await runGit(root, ["checkout", ...exceptPreserved(preserved)]);
  await runGit(root, ["clean", "-fd", ...exceptPreserved(preserved)]);
}
