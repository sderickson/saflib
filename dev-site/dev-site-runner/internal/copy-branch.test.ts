import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { copyBranch } from "./copy-branch.ts";

const ref = "refs/heads/agent/work";
let dir: string;
let agent: string;
let target: string;

const git = (cwd: string, ...args: string[]) =>
  execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", ...args], { cwd, encoding: "utf8", stdio: "pipe" }).trim();
const commit = (cwd: string, message: string, ...args: string[]) => {
  git(cwd, "commit", "-q", "--allow-empty", "-m", message, ...args);
  return git(cwd, "rev-parse", "HEAD");
};
const copy = (lastCopied?: string) => {
  const bundle = path.join(dir, "b.bundle");
  git(agent, "bundle", "create", "--quiet", bundle, ref, "^main");
  return copyBranch({ target, bundle, ref, lastCopied });
};
const copied = () => git(target, "rev-parse", ref);

beforeEach(() => {
  dir = mkdtempSync(path.join(tmpdir(), "copy-branch-"));
  agent = path.join(dir, "agent");
  target = path.join(dir, "target");
  git(dir, "init", "-q", "-b", "main", target);
  commit(target, "base");
  git(dir, "clone", "-q", target, agent);
  git(agent, "checkout", "-q", "-b", "agent/work");
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

describe("copyBranch", () => {
  it("brings over new commits, and ones the agent has since amended", async () => {
    const first = commit(agent, "first");
    await copy();
    expect(copied()).toBe(first);
    const amended = commit(agent, "better", "--amend");
    await copy(first);
    expect(copied()).toBe(amended);
  });

  it("doesn't replace a branch that someone else has moved", async () => {
    const first = commit(agent, "first");
    await copy();
    git(target, "checkout", "-q", "agent/work");
    const theirs = commit(target, "theirs");
    git(target, "checkout", "-q", "main");
    commit(agent, "better", "--amend");
    await expect(copy(first)).rejects.toThrow(/non-fast-forward/);
    expect(copied()).toBe(theirs);
  });
});
