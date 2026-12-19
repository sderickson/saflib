import { describe, it, expect } from "vitest";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { mkdtempSync, writeFileSync, existsSync, readFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { commitIfDirty, parseStagedFiles, revertUncommittedChanges, stageCheckpoint, uncommittedFiles } from "./git.ts";

const execFileAsync = promisify(execFile);

async function initRepo(): Promise<string> {
  const dir = mkdtempSync(path.join(tmpdir(), "git-test-"));
  await execFileAsync("git", ["init"], { cwd: dir });
  await execFileAsync("git", ["config", "user.email", "test@example.com"], { cwd: dir });
  await execFileAsync("git", ["config", "user.name", "Test"], { cwd: dir });
  writeFileSync(path.join(dir, "README.md"), "hello\n");
  await execFileAsync("git", ["add", "-A"], { cwd: dir });
  await execFileAsync("git", ["commit", "-m", "initial"], { cwd: dir });
  return dir;
}

async function log(dir: string): Promise<string[]> {
  const { stdout } = await execFileAsync("git", ["log", "--format=%s"], { cwd: dir });
  return stdout.trim().split("\n").filter(Boolean);
}

describe("uncommittedFiles", () => {
  it("lists modified, staged and untracked files, and nothing for a clean tree", async () => {
    const dir = await initRepo();
    expect(await uncommittedFiles(dir)).toEqual([]);

    writeFileSync(path.join(dir, "README.md"), "changed\n");
    writeFileSync(path.join(dir, "staged.ts"), "x\n");
    await execFileAsync("git", ["add", "staged.ts"], { cwd: dir });
    writeFileSync(path.join(dir, "untracked.ts"), "y\n");

    expect((await uncommittedFiles(dir)).sort()).toEqual(["README.md", "staged.ts", "untracked.ts"]);
  });
});

describe("commitIfDirty", () => {
  it("amends HEAD, keeping its message, when asked", async () => {
    const dir = await initRepo();
    writeFileSync(path.join(dir, "a.ts"), "a\n");
    await commitIfDirty(dir, "run commit");
    writeFileSync(path.join(dir, "b.ts"), "b\n");

    expect(await commitIfDirty(dir, "ignored", undefined, undefined, { amend: true })).toBe(true);

    expect(await log(dir)).toEqual(["run commit", "initial"]);
    const { stdout } = await execFileAsync("git", ["show", "--name-only", "--format=", "HEAD"], { cwd: dir });
    expect(stdout.trim().split("\n").sort()).toEqual(["a.ts", "b.ts"]);
  });

  it("commits new/modified files with the given message", async () => {
    const dir = await initRepo();
    writeFileSync(path.join(dir, "new-file.ts"), "export const x = 1;\n");

    const committed = await commitIfDirty(dir, "add new-file");

    expect(committed).toBe(true);
    expect(await log(dir)).toEqual(["add new-file", "initial"]);
  });

  it("is a no-op (returns false) when there's nothing to commit", async () => {
    const dir = await initRepo();

    const committed = await commitIfDirty(dir, "should not happen");

    expect(committed).toBe(false);
    expect(await log(dir)).toEqual(["initial"]);
  });

  it("is a no-op (returns false, does not throw) when cwd isn't a git repo at all", async () => {
    const dir = mkdtempSync(path.join(tmpdir(), "not-a-repo-"));
    writeFileSync(path.join(dir, "file.ts"), "x\n");

    await expect(commitIfDirty(dir, "message")).resolves.toBe(false);
  });

  it("treats a concurrent commit elsewhere in the same repo as success, not a failure", async () => {
    // Regression: this operates repo-wide (`git add -A` from the root), so
    // two callers racing on the *same* repo can have one's `git commit`
    // sweep up and commit the other's changes too — the loser's own
    // `git commit` then fails with "nothing to commit, working tree
    // clean" (a message git only prints to *stdout*, which `execFile`'s
    // error `.message` never includes). That's not a real failure; the
    // changes the loser cared about ARE committed, just not by it.
    const dir = await initRepo();
    writeFileSync(path.join(dir, "file-a.ts"), "export const a = 1;\n");
    writeFileSync(path.join(dir, "file-b.ts"), "export const b = 1;\n");

    // Neither call may throw regardless of which wins the race to
    // `git commit` — the loser now typically finds nothing left to stage
    // at all (the winner already grabbed it via `add -A`) and returns
    // `false` without even attempting a commit; a still-possible narrower
    // window where the loser *did* stage something ahead of the winner's
    // add returns `true` via the "nothing to commit" recovery instead.
    // Either is correct; only one of them actually did the committing.
    const results = await Promise.all([commitIfDirty(dir, "commit A"), commitIfDirty(dir, "commit B")]);
    expect(results.some(Boolean)).toBe(true);

    const { stdout: status } = await execFileAsync("git", ["status", "--porcelain"], { cwd: dir });
    expect(status.trim()).toBe("");
    const { stdout: files } = await execFileAsync("git", ["ls-files"], { cwd: dir });
    expect(files).toContain("file-a.ts");
    expect(files).toContain("file-b.ts");
  });

  it("still throws (with the underlying git output, not just a bare 'Command failed') for a genuine commit failure", async () => {
    const dir = await initRepo();
    writeFileSync(path.join(dir, "file.ts"), "x\n");
    // A real, non-race rejection — the tree is still dirty afterward, so
    // the benign-race recovery above must not swallow this one.
    const hooksDir = path.join(dir, ".git", "hooks");
    mkdirSync(hooksDir, { recursive: true });
    writeFileSync(
      path.join(hooksDir, "pre-commit"),
      "#!/bin/sh\necho 'rejected by pre-commit hook' >&2\nexit 1\n",
      { mode: 0o755 },
    );

    await expect(commitIfDirty(dir, "message")).rejects.toThrow(/rejected by pre-commit hook/);
  });

  it("is a no-op (returns false) when the only dirty path is a submodule with uncommitted content, not a real gitlink change", async () => {
    // Regression: this monorepo's own `saflib` is a submodule — a step
    // that leaves the *submodule's own working tree* dirty (not a new
    // commit checked out in it) makes the superproject's `git status`
    // report it as modified, but there's nothing for `git add -A` to
    // stage for it (only committing *inside* the submodule resolves
    // that). Attempting the commit anyway used to fail with git's own
    // "no changes added to commit" — surfacing as "Step succeeded but
    // failed to commit its changes" even though nothing was actually
    // wrong.
    const innerDir = mkdtempSync(path.join(tmpdir(), "git-test-submodule-inner-"));
    await execFileAsync("git", ["init"], { cwd: innerDir });
    await execFileAsync("git", ["config", "user.email", "test@example.com"], { cwd: innerDir });
    await execFileAsync("git", ["config", "user.name", "Test"], { cwd: innerDir });
    writeFileSync(path.join(innerDir, "f.txt"), "hi\n");
    await execFileAsync("git", ["add", "-A"], { cwd: innerDir });
    await execFileAsync("git", ["commit", "-m", "init"], { cwd: innerDir });

    const dir = await initRepo();
    await execFileAsync(
      "git",
      ["-c", "protocol.file.allow=always", "submodule", "add", "-q", innerDir, "sub"],
      { cwd: dir },
    );
    await execFileAsync("git", ["commit", "-m", "add submodule"], { cwd: dir });
    // Dirty the submodule's own working tree — not a new commit in it.
    writeFileSync(path.join(dir, "sub", "f.txt"), "hi\nmore\n");

    const committed = await commitIfDirty(dir, "should not attempt this");

    expect(committed).toBe(false);
    expect(await log(dir)).toEqual(["add submodule", "initial"]);
  });

  it("still commits real changes alongside an unstageable dirty submodule", async () => {
    const innerDir = mkdtempSync(path.join(tmpdir(), "git-test-submodule-inner-"));
    await execFileAsync("git", ["init"], { cwd: innerDir });
    await execFileAsync("git", ["config", "user.email", "test@example.com"], { cwd: innerDir });
    await execFileAsync("git", ["config", "user.name", "Test"], { cwd: innerDir });
    writeFileSync(path.join(innerDir, "f.txt"), "hi\n");
    await execFileAsync("git", ["add", "-A"], { cwd: innerDir });
    await execFileAsync("git", ["commit", "-m", "init"], { cwd: innerDir });

    const dir = await initRepo();
    await execFileAsync(
      "git",
      ["-c", "protocol.file.allow=always", "submodule", "add", "-q", innerDir, "sub"],
      { cwd: dir },
    );
    await execFileAsync("git", ["commit", "-m", "add submodule"], { cwd: dir });
    writeFileSync(path.join(dir, "sub", "f.txt"), "hi\nmore\n");
    writeFileSync(path.join(dir, "real-change.ts"), "export const x = 1;\n");

    const committed = await commitIfDirty(dir, "add real-change");

    expect(committed).toBe(true);
    expect(await log(dir)).toEqual(["add real-change", "add submodule", "initial"]);
  });

  it("commits from any subdirectory, capturing the whole repo's changes", async () => {
    const dir = await initRepo();
    mkdirSync(path.join(dir, "sub"), { recursive: true });
    writeFileSync(path.join(dir, "top-level.ts"), "x\n");
    writeFileSync(path.join(dir, "sub", "nested.ts"), "y\n");

    const committed = await commitIfDirty(path.join(dir, "sub"), "add both files");

    expect(committed).toBe(true);
    const { stdout } = await execFileAsync("git", ["show", "--stat", "HEAD"], { cwd: dir });
    expect(stdout).toContain("top-level.ts");
    expect(stdout).toContain("sub/nested.ts");
  });
});

describe("revertUncommittedChanges", () => {
  it("discards uncommitted modifications and untracked files", async () => {
    const dir = await initRepo();
    writeFileSync(path.join(dir, "README.md"), "modified\n");
    writeFileSync(path.join(dir, "untracked.ts"), "x\n");

    await revertUncommittedChanges(dir);

    expect(readFileSync(path.join(dir, "README.md"), "utf-8")).toBe("hello\n");
    expect(existsSync(path.join(dir, "untracked.ts"))).toBe(false);
  });

  it("does not touch files already committed", async () => {
    const dir = await initRepo();
    writeFileSync(path.join(dir, "extra.ts"), "keep me\n");
    await commitIfDirty(dir, "add extra");
    writeFileSync(path.join(dir, "extra.ts"), "dirty change\n");

    await revertUncommittedChanges(dir);

    expect(readFileSync(path.join(dir, "extra.ts"), "utf-8")).toBe("keep me\n");
  });

  it("is a no-op (does not throw) when cwd isn't a git repo at all", async () => {
    const dir = mkdtempSync(path.join(tmpdir(), "not-a-repo-"));
    writeFileSync(path.join(dir, "file.ts"), "x\n");

    await expect(revertUncommittedChanges(dir)).resolves.toBeUndefined();
    expect(existsSync(path.join(dir, "file.ts"))).toBe(true);
  });
});

describe("commitIfDirty timings", () => {
  it("reports each git command it ran", async () => {
    const dir = await initRepo();
    writeFileSync(path.join(dir, "timed.txt"), "x\n");
    const commands: string[] = [];
    await commitIfDirty(dir, "timed", (command, ms) => {
      expect(ms).toBeGreaterThanOrEqual(0);
      commands.push(command);
    });
    expect(commands).toEqual(["status", "add", "diff", "commit"]);
  });
});

describe("commitIfDirty with a submodule", () => {
  it("commits a submodule whose checked-out commit moved", async () => {
    const innerDir = mkdtempSync(path.join(tmpdir(), "git-test-submodule-inner-"));
    await execFileAsync("git", ["init"], { cwd: innerDir });
    await execFileAsync("git", ["config", "user.email", "test@example.com"], { cwd: innerDir });
    await execFileAsync("git", ["config", "user.name", "Test"], { cwd: innerDir });
    writeFileSync(path.join(innerDir, "f.txt"), "hi\n");
    await execFileAsync("git", ["add", "-A"], { cwd: innerDir });
    await execFileAsync("git", ["commit", "-m", "init"], { cwd: innerDir });

    const dir = await initRepo();
    await execFileAsync(
      "git",
      ["-c", "protocol.file.allow=always", "submodule", "add", "-q", innerDir, "sub"],
      { cwd: dir },
    );
    await execFileAsync("git", ["commit", "-m", "add submodule"], { cwd: dir });

    // A new commit inside the submodule moves the gitlink the superproject records.
    const sub = path.join(dir, "sub");
    await execFileAsync("git", ["config", "user.email", "test@example.com"], { cwd: sub });
    await execFileAsync("git", ["config", "user.name", "Test"], { cwd: sub });
    writeFileSync(path.join(sub, "f.txt"), "hi\nmore\n");
    await execFileAsync("git", ["commit", "-am", "inner change"], { cwd: sub });

    writeFileSync(path.join(dir, "beside.txt"), "x\n");
    let staged: string[] | undefined;
    expect(
      await commitIfDirty(dir, "bump submodule", undefined, (files) => {
        staged = files;
      }),
    ).toBe(true);
    expect(await log(dir)).toEqual(["bump submodule", "add submodule", "initial"]);
    // The pointer move is committed but not reported as the step's own file.
    expect(staged).toEqual(["beside.txt"]);
  });
});

describe("commitIfDirty staged files", () => {
  it("reports the staged files relative to the repo root, from any cwd", async () => {
    const dir = await initRepo();
    mkdirSync(path.join(dir, "pkg"));
    writeFileSync(path.join(dir, "pkg", "a.ts"), "a\n");
    writeFileSync(path.join(dir, "README.md"), "changed\n");
    let reported: { files: string[]; root: string } | undefined;

    await commitIfDirty(path.join(dir, "pkg"), "two files", undefined, (files, root) => {
      reported = { files, root };
    });

    expect(reported?.files.sort()).toEqual(["README.md", "pkg/a.ts"]);
    expect(reported?.root).toBe((await execFileAsync("git", ["rev-parse", "--show-toplevel"], { cwd: dir })).stdout.trim());
  });
});

describe("parseStagedFiles", () => {
  it("takes the new path of a rename and skips submodules", () => {
    const raw = [
      ":100644 100644 aaa bbb M", "a.ts",
      ":100644 100644 ccc ddd R095", "old.ts", "new.ts",
      ":160000 160000 eee fff M", "sub",
      ":000000 100644 000 ggg A", "with space.ts",
      "",
    ].join("\0");
    expect(parseStagedFiles(raw)).toEqual(["a.ts", "new.ts", "with space.ts"]);
  });
});

describe("preserved paths (uncommitted before the run started)", () => {
  async function dirtyRepo(): Promise<{ dir: string; preserved: string[] }> {
    const dir = await initRepo();
    writeFileSync(path.join(dir, "README.md"), "mine, in progress\n");
    writeFileSync(path.join(dir, "notes.txt"), "untracked notes\n");
    mkdirSync(path.join(dir, "old-tool"));
    writeFileSync(path.join(dir, "old-tool", "status.json"), "{}\n");
    writeFileSync(path.join(dir, "staged by me.ts"), "x\n");
    await execFileAsync("git", ["add", "staged by me.ts"], { cwd: dir });
    return { dir, preserved: await uncommittedFiles(dir) };
  }
  const committedFiles = async (dir: string) =>
    (await execFileAsync("git", ["show", "--name-only", "--format=", "HEAD"], { cwd: dir })).stdout
      .split("\n")
      .filter(Boolean);

  it("lists an untracked folder, a path with a space, and staged and modified files", async () => {
    const { preserved } = await dirtyRepo();
    expect(preserved.sort()).toEqual(["README.md", "notes.txt", "old-tool/", "staged by me.ts"]);
  });

  it("keeps them out of checkpoints and the commit, unstaging what was staged", async () => {
    const { dir, preserved } = await dirtyRepo();
    writeFileSync(path.join(dir, "step.ts"), "the step's work\n");
    const staged = await stageCheckpoint(dir, undefined, preserved);
    expect(staged?.files).toEqual(["step.ts"]);
    expect(await commitIfDirty(dir, "run", undefined, undefined, { preserved })).toBe(true);
    expect(await committedFiles(dir)).toEqual(["step.ts"]);
    expect((await uncommittedFiles(dir)).sort()).toEqual(preserved.sort());
    expect(readFileSync(path.join(dir, "README.md"), "utf8")).toBe("mine, in progress\n");
  });

  it("survives a retry's revert, which still discards the failed attempt", async () => {
    const { dir, preserved } = await dirtyRepo();
    writeFileSync(path.join(dir, "attempt.ts"), "half done\n");
    await revertUncommittedChanges(dir, preserved);
    expect(existsSync(path.join(dir, "attempt.ts"))).toBe(false);
    expect(readFileSync(path.join(dir, "README.md"), "utf8")).toBe("mine, in progress\n");
    expect(existsSync(path.join(dir, "notes.txt"))).toBe(true);
    expect(existsSync(path.join(dir, "old-tool", "status.json"))).toBe(true);
    expect(existsSync(path.join(dir, "staged by me.ts"))).toBe(true);
  });
});
