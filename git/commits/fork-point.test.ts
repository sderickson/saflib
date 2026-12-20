import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { forkPoint } from "./fork-point.ts";

describe("forkPoint", () => {
  let dir: string;
  const git = (...args: string[]) =>
    execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", ...args], {
      cwd: dir,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    }).trim();
  const commit = (message: string) => {
    git("commit", "-q", "--no-verify", "--allow-empty", "-m", message);
    return git("rev-parse", "HEAD");
  };

  beforeEach(() => {
    dir = mkdtempSync(path.join(tmpdir(), "fork-point-"));
    git("init", "-q", "-b", "main");
  });
  afterEach(() => rmSync(dir, { recursive: true, force: true }));

  it("uses the local branch when there's no remote", () => {
    const fork = commit("one");
    git("checkout", "-q", "-b", "feature");
    commit("two");
    expect(forkPoint(dir, "main", "HEAD").result).toBe(fork);
  });

  it("uses origin's branch when the local one is behind or missing", () => {
    commit("one");
    git("checkout", "-q", "-b", "feature");
    const merged = commit("merged upstream");
    git("update-ref", "refs/remotes/origin/main", merged);
    commit("mine");
    expect(forkPoint(dir, "main", "HEAD").result).toBe(merged);
    git("branch", "-q", "-D", "main");
    expect(forkPoint(dir, "main", "HEAD").result).toBe(merged);
  });

  it("uses the local branch when origin's is behind", () => {
    git("update-ref", "refs/remotes/origin/main", commit("one"));
    const local = commit("merged locally");
    git("checkout", "-q", "-b", "feature");
    commit("mine");
    expect(forkPoint(dir, "main", "HEAD").result).toBe(local);
  });

  it("fails for an unknown base", () => {
    commit("one");
    expect(forkPoint(dir, "nope", "HEAD").error).toBeDefined();
  });
});
