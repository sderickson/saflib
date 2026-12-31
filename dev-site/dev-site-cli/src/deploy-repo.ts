import { execFileSync, spawn, spawnSync } from "node:child_process";
import path from "node:path";
import { diffDeploy, loadDeployConfig, type DeployDiff } from "@saflib/deploy-cli";
import type { DeployPlan } from "@saflib/dev-site-runner/lib/deploy-messages";
import { deployDirs, missingAssets, withDeployCheckout } from "./deploy-checkout.ts";
import { deploySteps, planDeploy, type CheckedDeploy } from "./deploy-plan.ts";
import { saflibRoot } from "./fleet-compose.ts";
import { movedSubmodules, movesForwardOnMain } from "./land-branch.ts";
import type { ReviewSite } from "./review-publish.ts";

const git = (cwd: string, args: string[]) => execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();

/** A repository's deploy, and what it needs from outside. */
export interface DeployOptions {
  repo: string;
  /** An approved branch, and where its approval is; null for the main branch. */
  branch: { name: string; site: Pick<ReviewSite, "getNarrative"> } | null;
  log: (line: string) => void;
  /** Whether to go on, having seen the plan. Rejects when it's called off. */
  confirm: (plan: DeployPlan) => Promise<void>;
  /** Called off before anything is deployed. */
  signal?: AbortSignal;
  /** For tests: compares a deploy package with its server, and runs `saf-deploy` in one. */
  diff?: (deployDir: string) => Promise<DeployDiff>;
  run?: (deployDir: string, args: string[]) => Promise<void>;
}

/**
 * Deploys a repository's main branch, or an approved one, from a checkout of
 * its own: compares each of its deploy packages with production, asks, then
 * releases those that differ, one after the other. The tools are this
 * saflib's, not the branch's. Returns the commit, and those it's no
 * different from where nothing had to be deployed.
 */
export async function deployRepo(options: DeployOptions): Promise<{ commit: string; same: string[] }> {
  const { branch, log, confirm, signal, diff = diffPackage, run = runSafDeploy } = options;
  const root = git(options.repo, ["rev-parse", "--show-toplevel"]);
  const commit = branch ? await approvedCommit(root, branch) : fetchedMain(root);
  log(`Checking what ${branch?.name ?? "main"} (${commit.slice(0, 9)}) changes in production`);

  return withDeployCheckout(root, commit, async (checkout) => {
    const dirs = deployDirs(checkout);
    if (!dirs.length) throw new Error("This repository has nothing to deploy: no folder has an env.remote and a remote-assets/docker-compose.prod.yaml.");
    const checked: CheckedDeploy[] = [];
    for (const dir of dirs) {
      signal?.throwIfAborted();
      log(`  ${dir}`);
      checked.push({ dir, diff: await diff(path.join(checkout, dir)) });
    }
    const plan = await planDeploy(root, commit, checked);
    const steps = plan.deploys.map(({ dir }) => ({ dir, steps: stepsFor(checkout, dir) }));
    if (plan.skipped.length) log(`Never deployed, so left out: ${plan.skipped.join(", ")}. Do its first deploy from a terminal.`);

    const changing = new Set(plan.deploys.map(({ dir }) => dir));
    const replaced = new Set(plan.deploys.map(({ from }) => from));
    const kept = checked.filter(({ dir }) => !changing.has(dir) && !plan.skipped.includes(dir)).flatMap((deploy) => deploy.diff.deployedCommit ?? []);
    const same = [...new Set(kept)].filter((from) => from !== commit && !replaced.has(from) && !from.endsWith("-dirty"));
    if (!steps.length) {
      log("Nothing to deploy: production already runs this.");
      return { commit, same };
    }

    signal?.throwIfAborted();
    await confirm(plan);
    signal?.throwIfAborted();
    // It may have been withdrawn, or the branch moved on, while the plan was waiting.
    if (branch && (await approvedCommit(root, branch)) !== commit) throw new Error(`${branch.name} has changed since. Nothing was deployed.`);

    const done: string[] = [];
    for (const { dir, steps: commands } of steps) {
      log(`\n== Deploying ${dir}`);
      try {
        for (const args of commands) await run(path.join(checkout, dir), args);
      } catch (error) {
        const left = steps.map((step) => step.dir).filter((other) => other !== dir && !done.includes(other));
        throw new Error(
          `Deploying ${dir} failed: ${error instanceof Error ? error.message : String(error)}. ${done.length ? `Deployed before it: ${done.join(", ")}. ` : ""}${left.length ? `Not started: ${left.join(", ")}. ` : ""}Look at how production is doing before you try again.`,
        );
      }
      done.push(dir);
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

/** A branch's commit, once it's known to be approved as it is, with no submodule work that isn't on that one's main branch. */
async function approvedCommit(root: string, { name, site }: NonNullable<DeployOptions["branch"]>): Promise<string> {
  if (spawnSync("git", ["rev-parse", "--verify", "--quiet", `refs/heads/${name}`], { cwd: root }).status !== 0) throw new Error(`There's no branch ${name} in ${root}. Nothing was deployed.`);
  const head = git(root, ["rev-parse", `refs/heads/${name}`]);
  const narrative = await site.getNarrative();
  if (narrative?.approval?.head !== head) throw new Error(`Approve ${name} as it is now (${head.slice(0, 9)}) first. Nothing was deployed.`);
  const unlanded = movedSubmodules(root, `refs/remotes/origin/${narrative.base}...${head}`).find(({ sub, from, to }) => !movesForwardOnMain(path.join(root, sub), "origin", from, to));
  if (unlanded) throw new Error(`${name} moves ${unlanded.sub} to a commit that isn't further along its main branch. Land that first. Nothing was deployed.`);
  return head;
}

const diffPackage = (deployDir: string) => diffDeploy(loadDeployConfig(deployDir));

const SAF_DEPLOY = "deploy-cli/bin/saf-deploy/index.ts";

/** Runs this saflib's `saf-deploy` in a deploy package. */
function runSafDeploy(deployDir: string, args: string[]): Promise<void> {
  const child = spawn(process.execPath, ["--experimental-strip-types", "--disable-warning=ExperimentalWarning", path.join(saflibRoot(), SAF_DEPLOY), ...args], {
    cwd: deployDir,
    stdio: ["ignore", "inherit", "inherit"],
  });
  return new Promise((resolve, reject) => {
    child.on("error", reject);
    child.on("close", (code) => (code === 0 ? resolve() : reject(new Error(`\`saf-deploy ${args.join(" ")}\` ended with ${code}`))));
  });
}
