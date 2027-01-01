import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { GitCommandError } from "../errors/git-command-error.ts";
import { logMessages } from "./log-messages.ts";

describe("logMessages", () => {
  let repo: string;
  const git = (...args: string[]) =>
    execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", ...args], { cwd: repo, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
  const commit = (...message: string[]) => git("commit", "-q", "--allow-empty", ...message.flatMap((m) => ["-m", m]));

  beforeAll(() => {
    repo = mkdtempSync(join(tmpdir(), "saflib-git-messages-"));
    git("init", "-q", "-b", "main");
    commit("base");
    git("checkout", "-q", "-b", "topic");
    commit("one", "First.\n\nMore.");
    commit("two");
    git("checkout", "-q", "main");
    commit("meanwhile");
    git("merge", "-q", "--no-ff", "topic", "-m", "Topic (#1)", "-m", "About it.");
  });
  afterAll(() => rmSync(repo, { recursive: true, force: true }));

  it("lists what was merged into a branch, with its message and what it merged", () => {
    const { result } = logMessages(repo, "main", { commits: "merged" });
    expect(result).toEqual([
      {
        hash: git("rev-parse", "main"),
        parentHashes: [git("rev-parse", "main^1"), git("rev-parse", "topic")],
        committedAt: expect.stringMatching(/^\d{4}-\d\d-\d\dT/),
        subject: "Topic (#1)",
        body: "About it.",
      },
    ]);
  });

  it("lists a range's own commits, newest first, up to a limit", () => {
    const { result } = logMessages(repo, "main^1..topic", { commits: "work" });
    expect(result!.map((c) => [c.subject, c.body])).toEqual([["two", ""], ["one", "First.\n\nMore."]]);
    expect(logMessages(repo, "main", { commits: "work", limit: 1 }).result).toHaveLength(1);
  });

  it("is an error for a ref that isn't there", () => {
    expect(logMessages(repo, "nope", { commits: "work" }).error).toBeInstanceOf(GitCommandError);
  });
});
