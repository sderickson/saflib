import { execFile } from "node:child_process";
import { promisify } from "node:util";
import type { AgentJobStage, ReviewedBranch } from "@saflib/dev-site-spec";
import { hasWork, landedAs, type Git } from "@saflib/dev-site-runner/lib/landed-as";
import type { RunnerClient } from "@saflib/dev-site-runner/lib/runner-client";
import { getReviewApproval } from "@saflib/dev-site-db/queries/review-approval/get";
import { listReviewNarratives } from "@saflib/dev-site-db/queries/review-narratives/list";
import { gitDirEnv } from "@saflib/git/refs/git-dir-env";
import type { DevSiteHttpContext } from "../context.ts";
import { readListedProducts } from "../ops/product-api.ts";
import { runningCommit } from "../ops/product-status.ts";
import { narrativeKey, reviewTarget } from "../review/review-target.ts";
import { jobStage, type BranchFacts } from "./job-stage.ts";

const exec = promisify(execFile);

type Target = Runs["targets"][number];
type Runs = Pick<Awaited<ReturnType<RunnerClient["list"]>>, "targets" | "jobs"> & Awaited<ReturnType<RunnerClient["landings"]>> & Awaited<ReturnType<RunnerClient["deployments"]>>;
type Deployment = Runs["deployments"][number];

/** Ends the name of the branch a PR is made from: the reviewed one, squashed. */
const SQUASHED = "-squashed";

/** What each product runs is asked over the internet, so an answer is kept this long. */
const RUNNING_MS = 60_000;
const running = new Map<string, { at: number; commit: Promise<string | null> }>();

/** Where branches found to be done are, which they stay: by repository, name and commit. */
const done = new Map<string, AgentJobStage>();

/**
 * The branches with review notes that aren't a job's: someone's own, or that
 * of an agent in the developer's checkout. One that's gone is left out, such as
 * after a rebase under another name, and the copy of one that publishing it
 * made for its PR.
 */
export async function reviewedBranches(context: DevSiteHttpContext, { targets, jobs, landings, deployments }: Runs): Promise<ReviewedBranch[]> {
  const { result: narratives } = await listReviewNarratives(context.dbKey);
  const heads = new Map(await Promise.all(targets.map(async (target) => [target.id, await branchHeads(context, target)] as const)));
  const keys = new Set(narratives!.map(({ branch }) => branch));
  const isCopy = (key: string) => key.endsWith(SQUASHED) && keys.has(key.slice(0, -SQUASHED.length));
  const found = narratives!.filter(({ branch }) => !isCopy(branch)).map(async ({ branch: key, document }): Promise<ReviewedBranch | null> => {
    const { target: id, branch } = parseNarrativeKey(key);
    const target = targets.find((listed) => listed.id === id);
    const head = heads.get(id)?.get(branch);
    if (!target || !head || jobs.some((job) => job.target === id && job.branch === branch)) return null;
    const listed = { id: `${id}:${branch}`, target: id, branch, title: document.title, head };
    const over = done.get(`${key} ${head}`);
    if (over) return { ...listed, stage: over };
    const landing = landingOf(landings, id, branch);
    const facts = await branchFacts(context, targetRepo(id), branch, target.products, deploymentOf(deployments, id));
    const stage = jobStage({ status: "idle", turn_failed: false }, { landing, ...facts });
    if (stage.name === "done") done.set(`${key} ${head}`, stage);
    return { ...listed, stage };
  });
  return (await Promise.all(found)).filter((branch) => branch !== null);
}

/** The repository, by a target's id, and branch a narrative is stored under (see {@link narrativeKey}). A submodule's matches no target. */
function parseNarrativeKey(key: string): { target: string; branch: string } {
  const [, repo, branch] = /^(?:(.+?):)?(.+)$/.exec(key)!;
  if (!repo) return { target: OWN, branch: branch! };
  return { target: repo.startsWith("@") ? repo.slice(1) : `submodule ${repo}`, branch: branch! };
}

/** The dev site's own repository, as a target. */
const OWN = "saflib";
const targetRepo = (id: string) => (id === OWN ? null : `@${id}`);

const deploymentOf = (deployments: Deployment[], id: string) => deployments.find(({ target }) => target === id) ?? null;
const landingOf = (landings: Runs["landings"], id: string, branch: string) => landings.find((landing) => landing.target === id && landing.branch === branch) ?? null;

async function branchHeads(context: DevSiteHttpContext, target: Target): Promise<Map<string, string>> {
  const refs = await repoGit(context, targetRepo(target.id))?.(["for-each-ref", "--format=%(objectname) %(refname:lstrip=2)", "refs/heads"]);
  return new Map((refs ?? "").split("\n").filter(Boolean).map((line) => [line.slice(line.indexOf(" ") + 1), line.slice(0, line.indexOf(" "))]));
}

/** Where each job's branch is, by the job's id. */
export async function jobStages(context: DevSiteHttpContext, { targets, jobs, landings, deployments }: Runs): Promise<Map<string, AgentJobStage>> {
  return new Map(
    await Promise.all(
      jobs.map(async (job) => {
        const products = targets.find(({ id }) => id === job.target)?.products ?? [];
        const landing = landingOf(landings, job.target, job.branch);
        return [job.id, jobStage(job, { landing, ...(await branchFacts(context, targetRepo(job.target), job.branch, products, deploymentOf(deployments, job.target))) })] as const;
      }),
    ),
  );
}

async function branchFacts(
  context: DevSiteHttpContext,
  repo: string | null,
  branch: string,
  products: { id: string; name: string }[],
  deployment: Deployment | null,
): Promise<Omit<BranchFacts, "landing">> {
  const nothing = { head: null, approved: null, landed: false, deployment: null, products: { running: [], others: [] } };
  const git = repoGit(context, repo);
  if (!git) return nothing;
  const head = await git(["rev-parse", "--verify", "--quiet", `refs/heads/${branch}`]);
  if (!head) return nothing;
  const landed = await landedAs(git, head);
  const approval = (await getReviewApproval(context.dbKey, narrativeKey({ repo }, branch))).result;
  const facts = { head, approved: approval?.head ?? null, landed: landed !== null, deployment: deployment?.branch === (landed ? null : branch) ? deployment : null };
  // One that hasn't landed may be running all the same: an approved branch can be deployed.
  const wanted = landed ?? (facts.approved === head ? head : null);
  const runs = await Promise.all(products.map(({ id }) => wanted !== null && runsCommit(context, git, id, wanted, deployment)));
  return {
    ...facts,
    products: { running: products.filter((_, i) => runs[i]).map(({ name }) => name), others: products.filter((_, i) => !runs[i]).map(({ name }) => name) },
  };
}

/** Git in a repository; null for one that's no longer in the products file. */
export function repoGit(context: DevSiteHttpContext, repo: string | null): Git | null {
  try {
    return gitIn(reviewTarget(context, repo).repo_root);
  } catch {
    return null;
  }
}

const gitIn = (repoRoot: string): Git => {
  const env = { ...process.env, ...gitDirEnv(repoRoot) };
  return (args) => exec("git", args, { cwd: repoRoot, env, maxBuffer: 16 * 1024 * 1024 }).then(({ stdout }) => stdout.trim(), () => null);
};

/** Whether what a product runs includes a commit's work. False when it can't be told. */
async function runsCommit({ ops_dir }: DevSiteHttpContext, git: Git, id: string, commit: string, deployment: Deployment | null): Promise<boolean> {
  const product = (await readListedProducts(ops_dir))?.find((listed) => listed.id === id);
  if (!ops_dir || !product) return false;
  let known = running.get(product.api);
  // A deploy that has ended since it was asked may have changed the answer.
  if (!known || Date.now() - known.at > RUNNING_MS || (deployment?.ended_at && known.at < Date.parse(deployment.ended_at))) {
    known = { at: Date.now(), commit: runningCommit(ops_dir, product) };
    running.set(product.api, known);
  }
  const deployed = await known.commit;
  return deployed !== null && (await includesWork(git, deployed, commit, deployment));
}

/** Whether a product that says it runs one commit has another's work. */
export async function includesWork(git: Git, deployed: string, commit: string, deployment: Pick<Deployment, "commit" | "same"> | null): Promise<boolean> {
  if (await hasWork(git, deployed, commit)) return true;
  // Nothing in it had to be deployed for this product, so it still says it runs what it did.
  return deployment?.commit != null && deployment.same.includes(deployed) && (await hasWork(git, deployment.commit, commit));
}
