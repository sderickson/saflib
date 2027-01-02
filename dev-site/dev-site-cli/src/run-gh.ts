import { execFileSync } from "node:child_process";

/** Where a repository is on GitHub, as `owner/name`; null when it's elsewhere. */
function onGithub(repo: string): string | null {
  const address = execFileSync("git", ["remote", "get-url", "origin"], { cwd: repo, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  return /github\.com[:/]([^/\s]+\/[^/\s]+)/.exec(address)?.[1] ?? null;
}

/** The token git reads a repository on GitHub with; null when it has none. Never asks for one. */
function gitToken(repo: string): string | null {
  const name = onGithub(repo);
  if (!name) return null;
  try {
    const found = execFileSync("git", ["credential", "fill"], {
      cwd: repo,
      env: { ...process.env, GIT_TERMINAL_PROMPT: "0", GIT_ASKPASS: "", SSH_ASKPASS: "" },
      input: `url=https://github.com/${name}\n\n`,
      encoding: "utf8",
      stdio: ["pipe", "pipe", "ignore"],
    });
    return /^password=(.+)$/m.exec(found)?.[1] ?? null;
  } catch {
    return null;
  }
}

/**
 * Runs `gh` in a repository, with the token git has for it: git can have one
 * for each owner, and `gh` has one for all. Without one, or with `GH_TOKEN`
 * set, `gh` is as it's signed in.
 */
export function runGh(args: string[], cwd: string): string {
  const token = process.env.GH_TOKEN ? null : gitToken(cwd);
  return execFileSync("gh", args, { cwd, env: token ? { ...process.env, GH_TOKEN: token } : process.env, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
}
