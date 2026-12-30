import { execFileSync, spawn } from "node:child_process";
import { mkdirSync, openSync } from "node:fs";
import { homedir } from "node:os";
import path from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import type { RunnerSettings } from "@saflib/dev-site-runner/lib/runner-main";
import { RunnerClient } from "@saflib/dev-site-runner/lib/runner-client";
import { FLEET_SITE_URL, saflibRoot } from "./fleet-compose.ts";
import { opsConnectDir } from "./ops-connect.ts";
import type { ProductEntry } from "./products.ts";

const cacheDir = () => path.join(homedir(), ".cache", "saf-dev-site");

/** Where the runner saves its address and secret. Its own folder: it's mounted into the dev site's container. */
export const runnerDir = (): string => path.join(cacheDir(), "runner");

/** Asks the runner on this machine. */
export const runnerClient = (): RunnerClient => new RunnerClient(runnerDir());

const START_MS = 15_000;

/**
 * Starts the job runner in the background, replacing one that's idle so it
 * has this checkout's code and the current products. One with an agent at
 * work is left alone. Returns what to tell the user.
 */
export async function startRunner(options: { products: ProductEntry[]; productsFile: string; tokenRef: string }): Promise<string> {
  const client = runnerClient();
  const running = await client.list().catch(() => null);
  const busy = running?.jobs.filter((job) => job.status === "working" || job.status === "preparing") ?? [];
  if (busy.length) return `still running, with ${busy.map((job) => job.id).join(", ")} at work`;
  const landings = running ? await client.landings().catch(() => null) : null;
  const landing = landings?.landings.find(({ status }) => status === "running");
  if (landing) return `still running, landing ${landing.branch}`;
  const token = execFileSync("op", ["read", "--no-newline", options.tokenRef], { encoding: "utf8" });
  await stopRunner();

  const node = [process.execPath, "--experimental-strip-types", "--disable-warning=ExperimentalWarning"];
  const settings: RunnerSettings = {
    dir: path.join(cacheDir(), "conversations"),
    addressDir: runnerDir(),
    opsDir: opsConnectDir(),
    token,
    siteUrl: FLEET_SITE_URL,
    landCommand: [...node, path.join(saflibRoot(), "dev-site/dev-site-cli/bin/saf-dev-site/index.ts"), "review", "land", "--url", FLEET_SITE_URL],
    targets: [
      { id: "saflib", name: "saflib", repo: saflibRoot(), ops: false },
      ...options.products.map(({ id, name, repo }) => ({
        id,
        name,
        repo: path.resolve(path.dirname(options.productsFile), repo),
        ops: true,
      })),
    ],
  };
  mkdirSync(cacheDir(), { recursive: true, mode: 0o700 });
  const logFile = path.join(cacheDir(), "runner.log");
  const log = openSync(logFile, "a", 0o600);
  const main = path.join(saflibRoot(), "dev-site/dev-site-runner/lib/runner-main.ts");
  const child = spawn(node[0]!, [...node.slice(1), main], {
    cwd: saflibRoot(),
    detached: true,
    stdio: ["pipe", log, log],
  });
  child.stdin!.end(JSON.stringify(settings));
  child.unref();
  for (const end = Date.now() + START_MS; Date.now() < end; await sleep(200)) {
    if ((await client.pid()) === child.pid) return "ready";
  }
  throw new Error(`The job runner didn't start; see ${logFile}`);
}

/** Stops the runner, if it's running, and with it every job's containers. */
export async function stopRunner(): Promise<void> {
  const pid = await runnerClient().pid();
  if (pid === null) return;
  process.kill(pid, "SIGTERM");
  // Until it's gone: it's stopping the jobs' containers.
  for (;;) {
    try {
      process.kill(pid, 0);
    } catch {
      return;
    }
    await sleep(200);
  }
}
