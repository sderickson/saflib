/** A runner for working on the dev site: landing and deploying go through their steps and waits, and do nothing. */
import { execFileSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import type { AddressInfo } from "node:net";
import path from "node:path";
import { Deployments } from "#internal/deployments.ts";
import { Landings } from "#internal/landings.ts";
import { createRunnerServer } from "#internal/runner-server.ts";
import { RunnerError, type JobTarget, type Runner } from "#internal/runner.ts";
import { saveRunnerAddress } from "./runner-client.ts";

/** What a pretend runner is given. */
export interface PretendRunnerOptions {
  /** Where it saves its address, for a `RunnerClient`. */
  addressDir: string;
  /** The checkouts it knows, by name. All but `saflib` can be deployed. */
  repos: Record<string, string>;
  /** Has landings and deploys fail near the end. */
  fail?: boolean;
}

/** Starts one on this machine. It has no agent jobs, and can't start any. */
export async function startPretendRunner({ addressDir, repos, fail = false }: PretendRunnerOptions): Promise<{ close: () => Promise<void> }> {
  const targets: JobTarget[] = Object.entries(repos).map(([id, repo]) => ({ id, name: id, repo, products: id === "saflib" ? [] : [{ id, name: id }, ...(id === "shop" ? [{ id: "blog", name: "blog" }] : [])] }));
  const saflib = { commit: "c0ffee".padEnd(40, "0"), date: new Date().toISOString(), subject: "Pretend", behind: 41, days_behind: 2 };
  const command = (name: string) => [process.execPath, "--experimental-strip-types", "--disable-warning=ExperimentalWarning", path.join(import.meta.dirname, "../internal/pretend-command.ts"), name, ...(fail ? ["--fail"] : [])];
  const landings = new Landings(targets, command("land"));
  const deployments = new Deployments(targets, command("deploy"), addressDir);
  const runner: Pick<Runner, "list" | "listDeleted" | "listTargets" | "create"> = {
    list: () => [],
    listDeleted: () => [],
    listTargets: () => targets.map(({ id, name, products }) => ({ id, name, products, stacks: [], saflib: id === "saflib" ? null : saflib })),
    create: async () => {
      throw new RunnerError(409, "This dev site only pretends, so it has no agents.");
    },
  };
  const secret = randomBytes(32).toString("base64url");
  const server = createRunnerServer({ runner: runner as Runner, landings, deployments, repos: targets }, secret);
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  await saveRunnerAddress(addressDir, { port: (server.address() as AddressInfo).port, secret, pid: process.pid });
  return {
    close: async () => {
      server.close();
      await Promise.allSettled([landings.close(), deployments.close()]);
    },
  };
}

/** Makes a small repository with a branch to review, and returns that and its review notes. */
export function createPretendProduct(dir: string): { branch: string; markdown: string } {
  mkdirSync(dir, { recursive: true });
  const git = (...args: string[]) => execFileSync("git", ["-c", "user.name=Pretend", "-c", "user.email=pretend@example.com", "-c", "commit.gpgsign=false", "-c", "core.hooksPath=/dev/null", ...args], { cwd: dir, encoding: "utf8" }).trim();
  const commit = (file: string, text: string, message: string) => {
    mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
    writeFileSync(path.join(dir, file), text);
    git("add", "-A");
    git("commit", "-q", "-m", message);
    return git("rev-parse", "HEAD");
  };
  git("init", "-q", "-b", "main");
  commit("package.json", '{ "name": "shop", "private": true, "type": "module" }\n', "Start the shop");
  commit("lib/price.ts", "/** A price in cents, as text. */\nexport const price = (cents: number) => `$${(cents / 100).toFixed(2)}`;\n", "Show prices");
  git("update-ref", "refs/remotes/origin/main", "main");
  const branch = "add-tags";
  git("switch", "-q", "-c", branch);
  const tags = commit("lib/tags.ts", "/** Tags as they're stored: lower case, without repeats. */\nexport const cleanTags = (tags: string[]) => [...new Set(tags.map((tag) => tag.trim().toLowerCase()))];\n", "Add tags to products");
  const docs = commit("docs/tags.md", "# Tags\n\nA product can have any number of tags.\n", "Say how tags work");
  return {
    branch,
    markdown: `# Add tags to products\n\nA made-up branch, for trying out the dev site.\n\n## Feature: Tags {#tags}\n\nCommits: ${tags}\n\nProducts can have tags. Start with \`lib/tags.ts\`.\n\n### Question: Should tags keep their case?\n\n- [x] No, they're all lower case\n- [ ] Yes, as typed\n\n## Chore: Docs {#docs}\n\nCommits: ${docs}\n\nSays how tags work.\n`,
  };
}
