import { execFile } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { promisify } from "node:util";
import type { DeployDiff } from "@saflib/deploy-cli";
import type { DeployPlan } from "@saflib/dev-site-runner/lib/deploy-messages";
import { hasWork, type Git } from "@saflib/dev-site-runner/lib/landed-as";
import { submodulesAt } from "./deploy-checkout.ts";

const exec = promisify(execFile);
const gitIn = (cwd: string): Git => (args) => exec("git", args, { cwd, maxBuffer: 64 * 1024 * 1024 }).then(({ stdout }) => stdout.trim(), () => null);

const short = (commit: string) => commit.slice(0, 9);
const MAX_LISTED = 8;
const list = (items: string[]) => [...items.slice(0, MAX_LISTED), ...(items.length > MAX_LISTED ? [`and ${items.length - MAX_LISTED} more`] : [])].join("; ");

/** What one deploy package differs in from what its server runs. */
export interface CheckedDeploy {
  dir: string;
  diff: DeployDiff;
}

/** One that's never been deployed: its first time is for a terminal, where its server gets set up. */
const isNew = ({ diff }: CheckedDeploy) => diff.assets.deployed === null && diff.images.every(({ deployed }) => deployed.length === 0);

/** What deploying a commit would do, and what to know before it does. */
export async function planDeploy(root: string, commit: string, checked: CheckedDeploy[]): Promise<Omit<DeployPlan, "servers">> {
  const changed = checked.filter((deploy) => deploy.diff.changed && !isNew(deploy));
  const sourcesFrom = new Map<string, string[]>();
  for (const deploy of changed) {
    const from = deploy.diff.deployedCommit;
    if (from) sourcesFrom.set(from, [...(sourcesFrom.get(from) ?? []), ...changedSources(deploy)]);
  }
  return {
    commit,
    deploys: changed.map(({ dir, diff }) => ({
      dir,
      changes: [...diff.images.filter((image) => image.changed).map(({ image }) => image), ...(diff.assets.changed ? ["settings"] : [])],
      from: diff.deployedCommit,
    })),
    skipped: checked.filter(isNew).map(({ dir }) => dir),
    warnings: [...new Set((await Promise.all([...sourcesFrom].map(([deployed, sources]) => warningsFor(root, commit, deployed, sources)))).flat())],
  };
}

/** What the changed parts of a deploy are made from: files and folders, relative to the repository's root. */
const changedSources = ({ dir, diff }: CheckedDeploy) => [...diff.images.filter(({ changed }) => changed).flatMap(({ sources }) => sources), ...(diff.assets.changed ? [path.join(dir, "remote-assets")] : [])];

async function warningsFor(root: string, commit: string, deployed: string, sources: string[]): Promise<string[]> {
  const git = gitIn(root);
  const from = deployed.replace(/-dirty$/, "");
  const dirty = from === deployed ? [] : [`${short(from)} was deployed along with uncommitted changes. Whatever they were, this takes them out.`];
  if ((await git(["cat-file", "-e", `${from}^{commit}`])) === null) {
    return [...dirty, `Production runs ${short(from)}, which isn't in your checkout, so there's no telling what this takes out or whether it has migrations.`];
  }
  const lost = (await hasWork(git, commit, from)) ? [] : ((await git(["log", "--no-merges", "--format=%h %s", `${commit}..${from}`])) ?? "").split("\n").filter(Boolean);
  // Others are for something that isn't being deployed, such as a submodule's own tools.
  const migrations = (await newMigrations(root, from, commit)).filter((file) => sources.some((source) => source === "" || file === source || file.startsWith(`${source}/`)));
  return [
    ...dirty,
    ...(lost.length ? [`This takes out work that's in production now: ${list(lost)}.`] : []),
    ...(migrations.length ? [`It changes a database, which going back to an earlier version doesn't undo: ${list(migrations)}.`] : []),
  ];
}

/** Migrations that one commit has and another doesn't, in its submodules too. */
async function newMigrations(root: string, from: string, to: string): Promise<string[]> {
  const before = new Map(submodulesAt(root, from).map(({ sub, at }) => [sub, at]));
  const moved = submodulesAt(root, to).filter(({ sub, at }) => before.has(sub) && before.get(sub) !== at);
  const ranges = [{ at: "", from, to }, ...moved.map(({ sub, at }) => ({ at: sub, from: before.get(sub)!, to: at }))];
  const added = await Promise.all(
    ranges.map(async (range) => {
      const files = await gitIn(path.join(root, range.at))(["diff", "--name-only", "--diff-filter=A", range.from, range.to]);
      return (files ?? "").split("\n").filter((file) => /(^|\/)migrations\/.*\.sql$/.test(file)).map((file) => path.join(range.at, file));
    }),
  );
  return added.flat();
}

/**
 * What a deploy package's `full-deploy` script does, as `saf-deploy`
 * arguments: `release`, and for some, a script to run on the server after.
 * Anything else isn't run here.
 */
export function deploySteps(deployDir: string): string[][] {
  const file = path.join(deployDir, "package.json");
  const { scripts } = (existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {}) as { scripts?: Record<string, string> };
  const script = scripts?.["full-deploy"] ?? "saf-deploy release";
  const steps = script.split("&&").map((step) => /^saf-deploy (release|exec \.\/[\w./-]+)$/.exec(step.trim())?.[1]?.split(" "));
  if (steps[0]?.[0] !== "release" || !steps.every((step) => step !== undefined)) {
    throw new Error(`Its full-deploy script does something that only a terminal can: \`${script}\`.`);
  }
  return steps;
}
