import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it, vi } from "vitest";
import { log } from "../commits/log.ts";
import { gitDirEnv } from "./git-dir-env.ts";

const dir = mkdtempSync(path.join(tmpdir(), "git-dir-env-"));
const git = (...args: string[]) =>
  execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", ...args], { cwd: dir, stdio: "pipe" });
afterAll(() => rmSync(dir, { recursive: true, force: true }));

describe("gitDirEnv", () => {
  it("lets history be read from a git directory, whatever GIT_DIR and its working tree say", () => {
    git("init", "-q", "-b", "main");
    git("commit", "-q", "--allow-empty", "-m", "first");
    git("config", "core.worktree", "../../gone");
    const gitDir = path.join(dir, ".git");
    expect(gitDirEnv(dir)).toBeUndefined();
    vi.stubEnv("GIT_DIR", "/somewhere/else");
    expect(log(gitDir, { ref: "main" }).result?.map((c) => c.subject)).toEqual(["first"]);
    vi.unstubAllEnvs();
  });
});
