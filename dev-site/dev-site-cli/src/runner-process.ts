import { spawn } from "node:child_process";
import { mkdirSync, openSync, statSync } from "node:fs";
import { homedir } from "node:os";
import path from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import type { RunnerSettings } from "@saflib/dev-site-runner/lib/runner-main";
import { RunnerClient } from "@saflib/dev-site-runner/lib/runner-client";
import { FLEET_SITE_URL, saflibRoot } from "./fleet-compose.ts";
import { opsConnectDir } from "./ops-connect.ts";
import { readSecret } from "./read-secret.ts";

const cacheDir = () => path.join(homedir(), ".cache", "saf-dev-site");

/** Where the runner saves its address and secret. Its own folder: it's mounted into the dev site's container. */
export const runnerDir = (): string => path.join(cacheDir(), "runner");

/** Asks the runner on this machine. */
export const runnerClient = (): RunnerClient => new RunnerClient(runnerDir());

/** Where the runner logs. */
export const runnerLog = (): string => path.join(cacheDir(), "runner.log");

/** How much the runner has logged so far, in bytes. */
export const runnerLogSize = (): number => statSync(runnerLog(), { throwIfNoEntry: false })?.size ?? 0;

/** What the runner is in the middle of: "shop-1 is at work". Null when it's nothing, or there's no runner. */
export async function runnerBusy(): Promise<string | null> {
  const client = runnerClient();
  const [list, landings, deployments] = await Promise.all([client.list().catch(() => null), client.landings().catch(() => null), client.deployments().catch(() => null)]);
  const jobs = list?.jobs.filter((job) => job.status === "working" || job.status === "preparing").map(({ id }) => id) ?? [];
  const landing = landings?.landings.filter(({ status }) => status === "running").map(({ branch }) => branch) ?? [];
  const deploying = deployments?.deployments.filter(({ status }) => status === "checking" || status === "deploying").map(({ target }) => target) ?? [];
  const parts = [
    ...(jobs.length ? [`${jobs.join(", ")} ${jobs.length === 1 ? "is" : "are"} at work`] : []),
    ...(landing.length ? [`${landing.join(", ")} ${landing.length === 1 ? "is" : "are"} landing`] : []),
    ...(deploying.length ? [`${deploying.join(", ")} ${deploying.length === 1 ? "is" : "are"} being deployed`] : []),
  ];
  return parts.join(", and ") || null;
}

const START_MS = 15_000;

/**
 * Starts the job runner in the background, replacing one that's idle so it
 * has this checkout's code and the current repositories. One with an agent at
 * work is left alone. Returns what to tell the user. Signing out of
 * 1Password is the caller's to do.
 */
export async function startRunner(options: { repos: RunnerSettings["targets"]; tokenRef: string; githubTokenRef: string | null }): Promise<string> {
  const client = runnerClient();
  const busy = await runnerBusy();
  if (busy) return `still running, as it was: ${busy}`;
  const token = readSecret(options.tokenRef, { staySignedIn: true });
  await stopRunner();

  const node = [process.execPath, "--experimental-strip-types", "--disable-warning=ExperimentalWarning"];
  const settings: RunnerSettings = {
    dir: path.join(cacheDir(), "conversations"),
    addressDir: runnerDir(),
    opsDir: opsConnectDir(),
    token,
    siteUrl: FLEET_SITE_URL,
    landCommand: [...node, path.join(saflibRoot(), "dev-site/dev-site-cli/bin/saf-dev-site/index.ts"), "review", "land", "--url", FLEET_SITE_URL, ...(options.githubTokenRef ? ["--github-token-ref", options.githubTokenRef] : [])],
    deployCommand: [...node, path.join(saflibRoot(), "dev-site/dev-site-cli/bin/saf-dev-site/index.ts"), "deploy", "--url", FLEET_SITE_URL],
    targets: [
      ...options.repos,
      { id: "saflib", name: "saflib", repo: saflibRoot(), products: [] },
    ],
  };
  mkdirSync(cacheDir(), { recursive: true, mode: 0o700 });
  const logFile = runnerLog();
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
