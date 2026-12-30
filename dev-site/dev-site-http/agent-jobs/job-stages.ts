import { execFile } from "node:child_process";
import { promisify } from "node:util";
import type { AgentJobStage } from "@saflib/dev-site-spec";
import type { RunnerClient } from "@saflib/dev-site-runner/lib/runner-client";
import { getReviewApproval } from "@saflib/dev-site-db/queries/review-approval/get";
import { gitDirEnv } from "@saflib/git/refs/git-dir-env";
import type { DevSiteHttpContext } from "../context.ts";
import { readListedProducts } from "../ops/product-api.ts";
import { runningCommit } from "../ops/product-status.ts";
import { narrativeKey, reviewTarget } from "../review/review-target.ts";
import { jobStage, type BranchFacts } from "./job-stage.ts";

const exec = promisify(execFile);

type Runs = Awaited<ReturnType<RunnerClient["list"]>> & Awaited<ReturnType<RunnerClient["landings"]>>;
type Git = (args: string[]) => Promise<string | null>;

/** What each product runs is asked over the internet, so an answer is kept this long. */
const RUNNING_MS = 60_000;
const running = new Map<string, { at: number; commit: Promise<string | null> }>();

/** Where each job's branch is, by the job's id. */
export async function jobStages(context: DevSiteHttpContext, { targets, jobs, landings }: Runs): Promise<Map<string, AgentJobStage>> {
  return new Map(
    await Promise.all(
      jobs.map(async (job) => {
        const repo = job.target === "saflib" ? null : `@${job.target}`;
        const products = targets.find(({ id }) => id === job.target)?.products ?? [];
        const landing = landings.find(({ target, branch }) => target === job.target && branch === job.branch) ?? null;
        return [job.id, jobStage(job, { landing, ...(await branchFacts(context, repo, job.branch, products)) })] as const;
      }),
    ),
  );
}

async function branchFacts(
  context: DevSiteHttpContext,
  repo: string | null,
  branch: string,
  products: { id: string; name: string }[],
): Promise<Omit<BranchFacts, "landing">> {
  const nothing = { head: null, approved: null, landed: false, pulled: false, products: { running: [], others: [] } };
  let git: Git;
  try {
    git = gitIn(reviewTarget(context, repo).repo_root);
  } catch {
    return nothing; // A repository that's no longer in the products file.
  }
  const head = await git(["rev-parse", "--verify", "--quiet", `refs/heads/${branch}`]);
  if (!head) return nothing;
  const landed = await landedAs(git, head);
  const approval = (await getReviewApproval(context.dbKey, narrativeKey({ repo }, branch))).result;
  const facts = { head, approved: approval?.head ?? null, landed: landed !== null, pulled: landed !== null && (await isPulled(git, landed)) };
  const runs = landed ? await Promise.all(products.map(({ id }) => runsCommit(context, git, id, landed))) : [];
  return {
    ...facts,
    products: { running: products.filter((_, i) => runs[i]).map(({ name }) => name), others: products.filter((_, i) => !runs[i]).map(({ name }) => name) },
  };
}

const gitIn = (repoRoot: string): Git => {
  const env = { ...process.env, ...gitDirEnv(repoRoot) };
  return (args) => exec("git", args, { cwd: repoRoot, env, maxBuffer: 16 * 1024 * 1024 }).then(({ stdout }) => stdout.trim(), () => null);
};

/**
 * The first commit on the remote's main branch, as last fetched, that is the
 * branch's, or has exactly its files; null when none does. Landing squashes, so the
 * branch's own commits never get there, but this holds however it was
 * merged, by hand on GitHub too.
 */
async function landedAs(git: Git, head: string): Promise<string | null> {
  const tree = await git(["rev-parse", `${head}^{tree}`]);
  for (const main of ["refs/remotes/origin/main", "refs/remotes/origin/master"]) {
    const base = await git(["merge-base", head, main]);
    if (!base) continue;
    if (base === head) return head; // Merged as it is.
    const commits = await git(["log", "--reverse", "--format=%T %H", `${base}..${main}`]);
    const match = commits?.split("\n").find((line) => line.startsWith(`${tree} `));
    if (match) return match.split(" ")[1]!;
  }
  return null;
}

/** Whether the checkout's own main branch has a commit. */
async function isPulled(git: Git, commit: string): Promise<boolean> {
  for (const main of ["refs/heads/main", "refs/heads/master"]) {
    if ((await git(["merge-base", "--is-ancestor", commit, main])) !== null) return true;
  }
  return false;
}

/** Whether what a product runs includes a commit. False when it can't be told. */
async function runsCommit({ ops_dir }: DevSiteHttpContext, git: Git, id: string, commit: string): Promise<boolean> {
  const product = (await readListedProducts(ops_dir))?.find((listed) => listed.id === id);
  if (!ops_dir || !product) return false;
  let known = running.get(product.api);
  if (!known || Date.now() - known.at > RUNNING_MS) {
    known = { at: Date.now(), commit: runningCommit(ops_dir, product) };
    running.set(product.api, known);
  }
  const deployed = await known.commit;
  return deployed !== null && (await git(["merge-base", "--is-ancestor", commit, deployed])) !== null;
}
