import { execFileSync, spawn, spawnSync } from "node:child_process";
import path from "node:path";
import { diffDeploy, loadDeployConfig, openConnections, type DeployDiff } from "@saflib/deploy-cli";
import type { DeployComparison, DeployPlan } from "@saflib/dev-site-runner/lib/deploy-messages";
import { deployDirs, missingAssets, withDeployCheckout } from "./deploy-checkout.ts";
import { deploySteps, planDeploy, type CheckedDeploy } from "./deploy-plan.ts";
import { saflibRoot } from "./fleet-compose.ts";
import { movedSubmodules, movesForwardOnMain } from "./land-branch.ts";
import { movedOn, type ReviewSite } from "./review-publish.ts";

const git = (cwd: string, args: string[]) => execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();

/** It was asked to stop, and did, with production in one piece. */
export class CancelledError extends Error {}

/** A repository's deploy, and what it needs from outside. */
export interface DeployOptions {
  repo: string;
  /** A branch, the head of it that was reviewed (omitted: the one it has now), and where its review is; null for the main branch. */
  branch: { name: string; commit?: string; site: Pick<ReviewSite, "getNarrative"> } | null;
  log: (line: string) => void;
  /** Whether to connect to production, to compare. That uses the developer's SSH key. Rejects when it's called off. */
  confirmCompare: (comparison: DeployComparison) => Promise<void>;
  /** Whether to go on, having seen the plan. Rejects when it's called off. */
  confirm: (plan: DeployPlan) => Promise<void>;
  /** Asks it to stop, which it does where that leaves production in one piece: not in the middle of changing it. */
  signal?: AbortSignal;
  /** For tests: connects to servers once for all that follows, until what it returns is called. */
  connect?: typeof openConnections;
  /** For tests: compares a deploy package with its server, and runs `saf-deploy` in one. */
  diff?: (deployDir: string) => Promise<DeployDiff>;
  run?: (deployDir: string, args: string[], signal?: AbortSignal) => Promise<void>;
}

/**
 * Deploys a repository's main branch, or a reviewed one, from a checkout of
 * its own: asks, compares each of its deploy packages with production, asks again,
 * then releases those that differ, one after the other. The tools are this
 * saflib's, not the branch's. Returns the commit, and those it's no
 * different from where nothing had to be deployed.
 */
export async function deployRepo(options: DeployOptions): Promise<{ commit: string; same: string[] }> {
  const { branch, log, confirmCompare, confirm, signal, connect = openConnections, diff = diffPackage, run = runSafDeploy } = options;
  const root = git(options.repo, ["rev-parse", "--show-toplevel"]);
  const commit = branch ? await reviewedCommit(root, branch) : fetchedMain(root);
  log(`Checking what ${branch?.name ?? "main"} (${commit.slice(0, 9)}) changes in production`);

  return withDeployCheckout(root, commit, async (checkout) => {
    const dirs = deployDirs(checkout);
    if (!dirs.length) throw new Error("This repository has nothing to deploy: no folder has an env.remote and a remote-assets/docker-compose.prod.yaml.");
    const serversOf = (some: string[]) => [...new Set(some.flatMap((dir) => loadDeployConfig(path.join(checkout, dir)).env.SSH_HOSTNAME ?? []))];
    const servers = serversOf(dirs);
    signal?.throwIfAborted();
    await confirmCompare({ commit, servers });
    signal?.throwIfAborted();
    log(`Connecting to ${servers.join(" and ")}; approve the use of your SSH key if you're asked`);
    const checked: CheckedDeploy[] = [];
    const disconnect = await connect(servers);
    try {
      for (const dir of dirs) {
        signal?.throwIfAborted();
        log(`  ${dir}`);
        checked.push({ dir, diff: await diff(path.join(checkout, dir)) });
      }
    } finally {
      await disconnect();
    }
    const planned = await planDeploy(root, commit, checked);
    const plan: DeployPlan = { ...planned, servers: serversOf(planned.deploys.map(({ dir }) => dir)) };
    const steps = plan.deploys.map(({ dir }) => ({ dir, steps: stepsFor(checkout, dir) }));
    if (plan.skipped.length) log(`Never deployed, so left out: ${plan.skipped.join(", ")}. Do its first deploy from a terminal.`);

    const changing = new Set(plan.deploys.map(({ dir }) => dir));
    const replaced = new Set(plan.deploys.map(({ from }) => from));
    const kept = checked.filter(({ dir }) => !changing.has(dir) && !plan.skipped.includes(dir)).flatMap((deploy) => deploy.diff.deployedCommit ?? []);
    const same = [...new Set(kept)].filter((from) => from !== commit && !replaced.has(from));
    if (!steps.length) {
      log("Nothing to deploy: production already runs this.");
      return { commit, same };
    }

    signal?.throwIfAborted();
    await confirm(plan);
    signal?.throwIfAborted();
    // It may have moved on while the plan was waiting.
    if (branch) await reviewedCommit(root, { ...branch, commit });

    log(`Connecting to ${plan.servers.join(" and ")}; approve the use of your SSH key if you're asked`);
    // Before the images are built, which can take longer than the key's agent waits.
    const done: string[] = [];
    const end = await connect(plan.servers, { ownGroup: true });
    try {
      for (const { dir, steps: commands } of steps) {
        const left = steps.map((step) => step.dir).filter((other) => other !== dir && !done.includes(other));
        const stopped = () => new CancelledError(done.length ? `Cancelled. Deployed before that: ${done.join(", ")}. As they were: ${[dir, ...left].join(", ")}.` : "Cancelled. Nothing was deployed.");
        if (signal?.aborted) throw stopped();
        log(`\n== Deploying ${dir}`);
        try {
          for (const args of commands) await run(path.join(checkout, dir), args, args[0] === "release" ? signal : undefined);
        } catch (error) {
          if (error instanceof CancelledError) throw stopped();
          throw new Error(
            `Deploying ${dir} failed: ${error instanceof Error ? error.message : String(error)}. ${done.length ? `Deployed before it: ${done.join(", ")}. ` : ""}${left.length ? `Not started: ${left.join(", ")}. ` : ""}Look at how production is doing before you try again.`,
          );
        }
        done.push(dir);
      }
    } finally {
      await end();
    }
    log(`\nDeployed ${done.join(", ")} at ${commit.slice(0, 9)}.`);
    return { commit, same };
  });
}

function stepsFor(checkout: string, dir: string): string[][] {
  const deployDir = path.join(checkout, dir);
  const missing = missingAssets(deployDir);
  if (missing.length) throw new Error(`${dir}/remote-assets lacks ${missing.join(", ")}, which its containers need. Secrets are taken from your own checkout. Nothing was deployed.`);
  try {
    return deploySteps(deployDir);
  } catch (error) {
    throw new Error(`${dir}: ${(error as Error).message} Nothing was deployed.`);
  }
}

/** The main branch as it is on the remote now, whatever the developer's own is at. */
function fetchedMain(root: string): string {
  const main = ["main", "master"].find((name) => spawnSync("git", ["rev-parse", "--verify", "--quiet", `refs/remotes/origin/${name}`], { cwd: root }).status === 0);
  if (!main) throw new Error("There's no main branch on origin.");
  git(root, ["fetch", "--quiet", "--no-recurse-submodules", "origin", main]);
  return git(root, ["rev-parse", `refs/remotes/origin/${main}`]);
}

/** A branch's commit, once it's known to be the one that was reviewed, with no submodule work that isn't on that one's main branch. */
async function reviewedCommit(root: string, { name, commit, site }: NonNullable<DeployOptions["branch"]>): Promise<string> {
  if (spawnSync("git", ["rev-parse", "--verify", "--quiet", `refs/heads/${name}`], { cwd: root }).status !== 0) throw new Error(`There's no branch ${name} in ${root}. Nothing was deployed.`);
  const head = git(root, ["rev-parse", `refs/heads/${name}`]);
  if (commit && head !== commit) throw new Error(`${movedOn(name, head, commit)} Nothing was deployed.`);
  const narrative = await site.getNarrative();
  if (!narrative) throw new Error(`${name} has no review notes yet. Nothing was deployed.`);
  const unlanded = movedSubmodules(root, `refs/remotes/origin/${narrative.base}...${head}`).find(({ sub, from, to }) => !movesForwardOnMain(path.join(root, sub), "origin", from, to));
  if (unlanded) throw new Error(`${name} moves ${unlanded.sub} to a commit that isn't further along its main branch. Land that first. Nothing was deployed.`);
  return head;
}

const diffPackage = (deployDir: string) => diffDeploy(loadDeployConfig(deployDir));

const SAF_DEPLOY = "deploy-cli/bin/saf-deploy/index.ts";

/** What `saf-deploy release` ends with when it was told to stop in time. */
const STOPPED = 143;

/** Runs this saflib's `saf-deploy` in a deploy package. */
function runSafDeploy(deployDir: string, args: string[], signal?: AbortSignal): Promise<void> {
  const child = spawn(process.execPath, ["--experimental-strip-types", "--disable-warning=ExperimentalWarning", path.join(saflibRoot(), SAF_DEPLOY), ...args], {
    cwd: deployDir,
    env: { ...process.env, SAF_CLEAN_CHECKOUT: "1" },
    stdio: ["ignore", "inherit", "inherit"],
    // A group of its own: a Ctrl-C isn't for it, and what it started can be ended with it.
    detached: true,
  });
  const stop = () => child.kill("SIGTERM");
  signal?.addEventListener("abort", stop, { once: true });
  return new Promise((resolve, reject) => {
    child.on("error", reject);
    child.on("exit", (code, killed) => {
      signal?.removeEventListener("abort", stop);
      if (code === 0) return resolve();
      if (signal?.aborted && (code === STOPPED || killed === "SIGTERM")) {
        endGroup(child.pid!);
        return reject(new CancelledError());
      }
      reject(new Error(`\`saf-deploy ${args.join(" ")}\` ended with ${code}`));
    });
  });
}

/** Ends the image builds a stopped release leaves. */
function endGroup(leader: number): void {
  try {
    process.kill(-leader, "SIGTERM");
  } catch {
    // There are none.
  }
}
