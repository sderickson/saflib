import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, expect, it } from "vitest";
import { deleteLandedBranch } from "./delete-branch.ts";

let repo: string;
const git = (...args: string[]) => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", ...args], { cwd: repo, encoding: "utf8" }).trim();
const branches = () => git("for-each-ref", "--format=%(refname:short)", "refs/heads").split("\n");
const remove = (branch: string, head = git("rev-parse", branch)) => deleteLandedBranch([{ id: "shop", repo }], { target: "shop", branch, head });

beforeEach(() => {
  repo = mkdtempSync(path.join(tmpdir(), "delete-branch-"));
  git("init", "-q", "-b", "main");
  git("commit", "-q", "--allow-empty", "-m", "first");
  git("checkout", "-q", "-b", "topic");
  writeFileSync(path.join(repo, "a"), "a");
  git("add", "a");
  git("commit", "-q", "-m", "topic");
  git("update-ref", "refs/remotes/origin/main", "main");
  git("checkout", "-q", "main");
});
afterEach(() => rmSync(repo, { recursive: true, force: true }));

const land = () => {
  const squash = git("commit-tree", "-p", "main", "-m", "Topic", "topic^{tree}");
  git("branch", "topic-squashed", squash);
  git("update-ref", "refs/remotes/origin/main", squash);
};

it("deletes a branch that landed squashed, and the copy its PR was made from", async () => {
  land();
  await remove("topic");
  expect(branches()).toEqual(["main"]);
});

it("keeps one with work that isn't on the main branch, whenever that was added", async () => {
  await expect(remove("topic")).rejects.toThrow("isn't on the main branch");
  land();
  await expect(remove("topic", git("rev-parse", "main"))).rejects.toThrow("has new commits since");
  await expect(remove("main")).rejects.toThrow("is the main branch");
  await expect(remove("gone", "abc")).rejects.toThrow("There's no branch gone");
  expect(branches()).toContain("topic");
});

it("keeps one that's checked out, and says where", async () => {
  land();
  git("checkout", "-q", "topic");
  await expect(remove("topic")).rejects.toThrow(/topic is checked out in .*delete-branch-/);
  expect(branches()).toContain("topic");
});
