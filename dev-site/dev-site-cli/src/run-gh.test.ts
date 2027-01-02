import { execFileSync } from "node:child_process";
import { chmodSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { runGh } from "./run-gh.ts";

let dir: string;
const repo = (address: string) => {
  const at = mkdtempSync(path.join(dir, "repo-"));
  execFileSync("git", ["init", "--quiet", at]);
  execFileSync("git", ["-C", at, "remote", "add", "origin", address]);
  return at;
};

beforeEach(() => {
  dir = mkdtempSync(path.join(tmpdir(), "run-gh-"));
  // Stands in for `gh`: says what token it has.
  writeFileSync(path.join(dir, "gh"), '#!/bin/sh\necho "$1 as ${GH_TOKEN:-itself}"\n');
  chmodSync(path.join(dir, "gh"), 0o755);
  // As the docs have it.
  const section = (owner: string) => `[credential "https://github.com/${owner}"]\n\thelper =\n\thelper = store --file ${dir}/${owner}\n`;
  // The first line drops this machine's own helpers, or the developer's real token could end up in a failure's output.
  writeFileSync(path.join(dir, "gitconfig"), `[credential]\n\thelper =\n${["shop", "ShopOrg"].map(section).join("")}`);
  for (const owner of ["shop", "ShopOrg"]) {
    execFileSync("git", ["credential-store", "--file", path.join(dir, owner), "store"], { input: `protocol=https\nhost=github.com\nusername=x-access-token\npassword=for-${owner}\n\n` });
  }
  vi.stubEnv("PATH", `${dir}:${process.env.PATH}`);
  vi.stubEnv("GIT_CONFIG_GLOBAL", path.join(dir, "gitconfig"));
  vi.stubEnv("GIT_CONFIG_SYSTEM", "/dev/null");
  vi.stubEnv("GH_TOKEN", undefined);
});
afterEach(() => {
  vi.unstubAllEnvs();
  rmSync(dir, { recursive: true, force: true });
});

it.each([
  ["https://github.com/shop/web.git", "for-shop"],
  ["git@github.com:ShopOrg/web.git", "for-ShopOrg"],
  ["https://github.com/stranger/web", "itself"],
  ["/srv/git/web.git", "itself"],
])("has gh use the token git has for %s: %s", (address, token) => {
  expect(runGh(["pr"], repo(address))).toBe(`pr as ${token}`);
});

it("leaves a token that's been set alone", () => {
  vi.stubEnv("GH_TOKEN", "mine");
  expect(runGh(["pr"], repo("https://github.com/shop/web.git"))).toBe("pr as mine");
});
