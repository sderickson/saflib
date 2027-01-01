import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { githubEnv, withoutGithubToken } from "./github-token.ts";

const env = { ...process.env, ...githubEnv("t0ken") };
const git = (args: string[], input = "") => execFileSync("git", args, { env, input, encoding: "utf8" }).trim();

describe("githubEnv", () => {
  it.each(["git@github.com:shop/shop.git", "ssh://git@github.com/shop/shop.git"])("reaches %s over HTTPS", (url) => {
    expect(git(["ls-remote", "--get-url", url])).toBe("https://github.com/shop/shop.git");
  });

  it.each(["git@github.com:shop/shop.git", "ssh://git@github.com/shop/shop.git", "https://github.com/shop/shop.git"])("pushes to %s over SSH", (url) => {
    const dir = mkdtempSync(path.join(tmpdir(), "github-env-"));
    git(["init", "--quiet", dir]);
    git(["-C", dir, "remote", "add", "origin", url]);
    expect(git(["-C", dir, "remote", "get-url", "--push", "origin"])).toBe("git@github.com:shop/shop.git");
    rmSync(dir, { recursive: true });
  });

  it("gives git the token for GitHub, and nothing else", () => {
    expect(git(["credential", "fill"], "protocol=https\nhost=github.com\n\n")).toContain("password=t0ken");
    const elsewhere = () =>
      execFileSync("git", ["credential", "fill"], {
        env: { ...env, GIT_TERMINAL_PROMPT: "0", GIT_ASKPASS: "", SSH_ASKPASS: "" },
        input: "protocol=https\nhost=elsewhere.example\n\n",
        encoding: "utf8",
        stdio: "pipe",
      });
    expect(elsewhere).toThrow();
  });

  it("can be taken away again", () => {
    const left = withoutGithubToken({ PATH: "/bin", ...githubEnv("t0ken") });
    expect(left).toEqual({ PATH: "/bin" });
  });
});
