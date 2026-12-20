import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { diffCommits } from "./diff-commits.ts";

describe("diffCommits", () => {
  let dir: string;
  let lines: string[];
  const git = (...args: string[]) =>
    execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", ...args], {
      cwd: dir,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    }).trim();
  /** Commit `f` with line `at` set to `text`. */
  const change = (at: number, text: string) => {
    lines[at] = text;
    writeFileSync(path.join(dir, "f"), `${lines.join("\n")}\n`);
    git("add", "f");
    git("commit", "-q", "--no-verify", "-m", text);
    return git("rev-parse", "HEAD");
  };
  /** The diff's changed lines, and how many separate diffs it has. */
  const shown = (base: string, commits: string[]) => {
    const { text } = diffCommits(dir, base, "HEAD", commits, "f").result!;
    return {
      changes: text.split("\n").filter((l) => /^[+-](?![+-])/.test(l)),
      diffs: text.match(/^diff --git/gm)?.length ?? 0,
    };
  };

  beforeEach(() => {
    dir = mkdtempSync(path.join(tmpdir(), "diff-commits-"));
    git("init", "-q", "-b", "main");
    lines = Array.from({ length: 30 }, (_, i) => `line ${i}`);
  });
  afterEach(() => rmSync(dir, { recursive: true, force: true }));

  it("shows only the given commits' changes", () => {
    const base = change(0, "start");
    const mine = change(1, "mine");
    const theirs = change(20, "theirs");
    expect(shown(base, [mine])).toEqual({ changes: ["-line 1", "+mine"], diffs: 1 });
    expect(shown(base, [theirs])).toEqual({ changes: ["-line 20", "+theirs"], diffs: 1 });
  });

  it("joins commits in a row, and splits around someone else's", () => {
    const base = change(0, "start");
    const a = change(1, "draft");
    const b = change(1, "final");
    change(20, "theirs");
    const c = change(25, "later");
    // In any order; the branch's order counts.
    expect(shown(base, [c, b, a])).toEqual({
      changes: ["-line 1", "+final", "-line 25", "+later"],
      diffs: 2,
    });
  });

  it("leaves out what a merge brought in, and commits off the branch", () => {
    const base = change(0, "start");
    git("checkout", "-q", "-b", "feature");
    const mine = change(1, "mine");
    git("checkout", "-q", "main");
    lines[1] = "line 1";
    const upstream = change(20, "upstream");
    git("checkout", "-q", "feature");
    git("merge", "-q", "--no-edit", "main");
    const merge = git("rev-parse", "HEAD");
    expect(shown(base, [mine, merge]).changes).toEqual(["-line 1", "+mine"]);
    expect(shown(upstream, [base])).toEqual({ changes: [], diffs: 0 });
  });

  it("truncates a huge diff", () => {
    const base = change(0, "start");
    const big = change(1, "x".repeat(500));
    expect(diffCommits(dir, base, "HEAD", [big], "f", { maxBytes: 100 }).result!.truncated).toBe(true);
  });
});
