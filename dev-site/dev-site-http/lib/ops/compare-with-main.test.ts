import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, expect, it } from "vitest";
import { compareWithMain } from "./compare-with-main.ts";

let dir: string;
let first: string;
let second: string;
const run = (...args: string[]) => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", ...args], { cwd: dir, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
const git = async (args: string[]) => {
  try {
    return run(...args);
  } catch {
    return null;
  }
};
const commit = (message: string) => {
  run("commit", "-q", "--allow-empty", "-m", message);
  return run("rev-parse", "HEAD");
};

beforeAll(() => {
  dir = mkdtempSync(path.join(tmpdir(), "compare-"));
  run("init", "-q", "-b", "main");
  first = commit("first");
  second = commit("second");
  run("update-ref", "refs/remotes/origin/main", second);
});
afterAll(() => rmSync(dir, { recursive: true, force: true }));

const at = "2026-01-02T00:00:00.000Z";
const later = "2026-01-03T00:00:00.000Z";

it("tells whether a product runs all of main", async () => {
  expect(await compareWithMain(git, { commit: second, at }, null)).toBe("current");
  expect(await compareWithMain(git, { commit: first, at }, null)).toBe("behind");
  expect(await compareWithMain(git, { commit: null, at }, null)).toBeNull();
  expect(await compareWithMain(git, { commit: "0".repeat(40), at }, null)).toBeNull();
});

it("says there were uncommitted changes until a later comparison finds none", async () => {
  const deployed = { commit: `${first}-dirty`, at };
  expect(await compareWithMain(git, deployed, null)).toBe("uncommitted");
  const compared = { commit: second, same: [`${first}-dirty`], compared_at: later };
  expect(await compareWithMain(git, deployed, compared)).toBe("current");
  expect(await compareWithMain(git, deployed, { ...compared, commit: first })).toBe("behind");
  // Deployed from a terminal after that, with who knows what.
  expect(await compareWithMain(git, { ...deployed, at: "2026-01-04T00:00:00.000Z" }, compared)).toBe("uncommitted");
  expect(await compareWithMain(git, deployed, { ...compared, same: [] })).toBe("uncommitted");
});
