import { chmodSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { readSecret, signOutOfSecrets } from "./read-secret.ts";

let dir: string;
beforeEach(() => {
  dir = mkdtempSync(path.join(tmpdir(), "op-"));
  // Stands in for 1Password's `op`.
  writeFileSync(path.join(dir, "op"), `#!/bin/sh\necho "$*" >> ${dir}/asked\ncase "$*" in *good*) printf secret;; signout) ;; *) echo "no such item" >&2; exit 1;; esac\n`);
  chmodSync(path.join(dir, "op"), 0o755);
  vi.stubEnv("PATH", `${dir}:${process.env.PATH}`);
});
afterEach(() => {
  vi.unstubAllEnvs();
  rmSync(dir, { recursive: true, force: true });
});

it("signs out of 1Password once it has the secret, or didn't get it", () => {
  expect(readSecret("op://v/good/token")).toBe("secret");
  expect(() => readSecret("op://v/bad/token")).toThrow("no such item");
  expect(readFileSync(path.join(dir, "asked"), "utf8").split("\n")).toEqual(["read --no-newline op://v/good/token", "signout", "read --no-newline op://v/bad/token", "signout", ""]);
});

it("can read several with one approval", () => {
  readSecret("op://v/good/one", { staySignedIn: true });
  readSecret("op://v/good/two", { staySignedIn: true });
  signOutOfSecrets();
  expect(readFileSync(path.join(dir, "asked"), "utf8").split("\n")).toEqual(["read --no-newline op://v/good/one", "read --no-newline op://v/good/two", "signout", ""]);
});
