import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, expect, it } from "vitest";
import { describeSaflib, newestMain, publicUrl, SAFLIB_MAIN } from "./saflib-version.ts";

it.each([
  ["git@github.com:me/lib.git", "https://github.com/me/lib.git"],
  ["ssh://git@github.com/me/lib", "https://github.com/me/lib"],
  ["https://github.com/me/lib.git", "https://github.com/me/lib.git"],
  ["/src/lib.git", "/src/lib.git"],
])("fetches %s from %s, which needs no key", (remote, url) => {
  expect(publicUrl(remote)).toBe(url);
});

let dir: string | undefined;
afterEach(() => dir && rmSync(dir, { recursive: true, force: true }));

/** A repository with a commit on each of these days, and a function to run git in it. */
function repoWith(...days: string[]) {
  dir = mkdtempSync(path.join(tmpdir(), "saflib-version-"));
  const git = (args: string[], date = "2026-01-01") =>
    execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", ...args], {
      cwd: dir,
      encoding: "utf8",
      env: { ...process.env, GIT_AUTHOR_DATE: `${date}T12:00:00Z`, GIT_COMMITTER_DATE: `${date}T12:00:00Z` },
    }).trim();
  git(["init", "-q", "-b", "main"]);
  for (const day of days) git(["commit", "-q", "--allow-empty", "-m", `on ${day}`], day);
  return { repo: dir, git };
}

it("says how far a commit is behind the latest", async () => {
  const { repo, git } = repoWith("2026-01-01", "2026-01-05", "2026-01-13");
  git(["update-ref", SAFLIB_MAIN, "main"]);
  expect(await describeSaflib(repo, "main~2")).toMatchObject({ subject: "on 2026-01-01", behind: 2, days_behind: 12 });
  expect(await describeSaflib(repo, "main")).toMatchObject({ behind: 0, days_behind: 0 });
});

it("starts from the remote's main branch when the checkout only needs to pull", async () => {
  const { repo, git } = repoWith("2026-01-01", "2026-01-02");
  expect(await newestMain(repo)).toBe("main");
  git(["update-ref", "refs/remotes/origin/main", "main"]);
  git(["reset", "-q", "--hard", "main~1"]);
  expect(await newestMain(repo)).toBe("refs/remotes/origin/main");
  git(["commit", "-q", "--allow-empty", "-m", "not pushed"]);
  expect(await newestMain(repo)).toBe("main");
});
