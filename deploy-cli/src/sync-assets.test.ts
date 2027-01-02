import { execFileSync } from "node:child_process";
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { loadDeployConfig } from "./config.ts";
import type { ReleaseStamp } from "./release.ts";
import { syncAssets } from "./remote.ts";

let dir: string;
let repo: string;
const git = (...args: string[]) => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", ...args], { cwd: repo, encoding: "utf8" }).trim();

beforeEach(() => {
  dir = mkdtempSync(path.join(tmpdir(), "sync-assets-"));
  repo = path.join(dir, "shop");
  mkdirSync(path.join(repo, "deploy/remote-assets"), { recursive: true });
  writeFileSync(path.join(repo, "package-lock.json"), "{}");
  writeFileSync(path.join(repo, "deploy/env.remote"), "SSH_HOSTNAME=nowhere\nREMOTE_ZIP_PATH=/root\nREMOTE_ASSETS_FOLDER_PATH=/root/shop\n");
  writeFileSync(path.join(repo, "deploy/remote-assets/Caddyfile"), "shop");
  git("init", "-q", "-b", "main");
  git("add", "-A");
  git("commit", "-q", "-m", "shop");
  // Stand in for the server: keeps the uploaded zip, and runs nothing.
  writeFileSync(path.join(dir, "sftp"), `#!/bin/bash\nread -r line\neval "set -- $line"\ncp "$2" ${dir}/uploaded.zip\ncat > /dev/null\n`);
  writeFileSync(path.join(dir, "ssh"), "#!/bin/bash\ncat > /dev/null\n");
  for (const name of ["sftp", "ssh"]) chmodSync(path.join(dir, name), 0o755);
  vi.stubEnv("PATH", `${dir}:${process.env.PATH}`);
  vi.stubEnv("SAF_CLEAN_CHECKOUT", undefined);
});
afterEach(() => {
  vi.unstubAllEnvs();
  rmSync(dir, { recursive: true, force: true });
});

async function uploadedStamp(): Promise<ReleaseStamp> {
  await syncAssets(loadDeployConfig(path.join(repo, "deploy")));
  const unzip = (file: string) => execFileSync("unzip", ["-p", path.join(dir, "uploaded.zip"), file], { encoding: "utf8" });
  expect(unzip("Caddyfile")).toBe("shop");
  return JSON.parse(unzip("release/release.json")) as ReleaseStamp;
}

it("says a release had uncommitted changes only when it did", async () => {
  const head = git("rev-parse", "HEAD");
  expect((await uploadedStamp()).commits.root).toBe(head);
  expect(git("status", "--short")).toBe("");
  writeFileSync(path.join(repo, "half-done.ts"), "");
  expect((await uploadedStamp()).commits.root).toBe(`${head}-dirty`);
  expect(readFileSync(path.join(repo, "half-done.ts"), "utf8")).toBe("");
});
