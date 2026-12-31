import { execFile } from "node:child_process";
import { promisify } from "node:util";
import type { AgentJobStage, ReviewedBranch } from "@saflib/dev-site-spec";
import type { RunnerClient } from "@saflib/dev-site-runner/lib/runner-client";
import { getReviewApproval } from "@saflib/dev-site-db/queries/review-approval/get";
import { listReviewNarratives } from "@saflib/dev-site-db/queries/review-narratives/list";
import { gitDirEnv } from "@saflib/git/refs/git-dir-env";
import type { DevSiteHttpContext } from "../context.ts";
import { readListedProducts } from "../ops/product-api.ts";
import { runningCommit } from "../ops/product-status.ts";
import { narrativeKey, reviewTarget, submoduleRepos } from "../review/review-target.ts";
import { jobStage, type BranchFacts } from "./job-stage.ts";

const exec = promisify(execFile);

type Target = Runs["targets"][number];
type Runs = Pick<Awaited<ReturnType<RunnerClient["list"]>>, "targets" | "jobs"> & Awaited<ReturnType<RunnerClient["landings"]>>;
type Git = (args: string[]) => Promise<string | null>;

/** Ends the name of the branch a PR is made from: the reviewed one, squashed. */
const SQUASHED = "-squashed";

/** What each product runs is asked over the internet, so an answer is kept this long. */
const RUNNING_MS = 60_000;
const running = new Map<string, { at: number; commit: Promise<string | null> }>();

/** Branches found to be done, which they stay: by repository, name and commit. */
const done = new Set<string>();

/**
 * The branches with review notes that aren't a job's: someone's own, or that
 * of an agent in the developer's checkout. One that's done is left out, as is
 * one that's gone, such as after a rebase under another name, and the copy
 * of one that publishing it made for its PR.
 */
export async function reviewedBranches(context: DevSiteHttpContext, { targets, jobs, landings }: Runs): Promise<ReviewedBranch[]> {
  const { result: narratives } = await listReviewNarratives(context.dbKey);
  const heads = new Map(await Promise.all(targets.map(async (target) => [target.id, await branchHeads(context, target)] as const)));
  const keys = new Set(narratives!.map(({ branch }) => branch));
  const isCopy = (key: string) => key.endsWith(SQUASHED) && keys.has(key.slice(0, -SQUASHED.length));
  const found = narratives!.filter(({ branch }) => !isCopy(branch)).map(async ({ branch: key, document }): Promise<ReviewedBranch | null> => {
    const { target: id, branch } = parseNarrativeKey(key);
    const target = targets.find((listed) => listed.id === id);
    const head = heads.get(id)?.get(branch);
    if (!target || !head || done.has(`${key} ${head}`) || jobs.some((job) => job.target === id && job.branch === branch)) return null;
    const landing = landingOf(landings, id, branch);
    const facts = await branchFacts(context, targetRepo(id), branch, target.products);
    const stage = jobStage({ status: "idle", turn_failed: false }, { landing, ...facts });
    if (stage.name === "done") {
      done.add(`${key} ${head}`);
      return null;
    }
    return { id: `${id}:${branch}`, target: id, branch, title: document.title, head, stage };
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

const landingOf = (landings: Runs["landings"], id: string, branch: string) => landings.find((landing) => landing.target === id && landing.branch === branch) ?? null;

async function branchHeads(context: DevSiteHttpContext, target: Target): Promise<Map<string, string>> {
  const refs = await repoGit(context, targetRepo(target.id))?.(["for-each-ref", "--format=%(objectname) %(refname:lstrip=2)", "refs/heads"]);
  return new Map((refs ?? "").split("\n").filter(Boolean).map((line) => [line.slice(line.indexOf(" ") + 1), line.slice(0, line.indexOf(" "))]));
}

/** Where each job's branch is, by the job's id. */
export async function jobStages(context: DevSiteHttpContext, { targets, jobs, landings }: Runs): Promise<Map<string, AgentJobStage>> {
  return new Map(
    await Promise.all(
      jobs.map(async (job) => {
        const products = targets.find(({ id }) => id === job.target)?.products ?? [];
        const landing = landingOf(landings, job.target, job.branch);
        return [job.id, jobStage(job, { landing, ...(await branchFacts(context, targetRepo(job.target), job.branch, products)) })] as const;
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
  const nothing = { head: null, approved: null, landed: false, behind: null, products: { running: [], others: [] } };
  const git = repoGit(context, repo);
  if (!git) return nothing;
  const head = await git(["rev-parse", "--verify", "--quiet", `refs/heads/${branch}`]);
  if (!head) return nothing;
  const landed = await landedAs(git, head);
  const approval = (await getReviewApproval(context.dbKey, narrativeKey({ repo }, branch))).result;
  const facts = { head, approved: approval?.head ?? null, landed: landed !== null, behind: landed && (await missing(context, repo, git, landed)) };
  const runs = landed ? await Promise.all(products.map(({ id }) => runsCommit(context, git, id, landed))) : [];
  return {
    ...facts,
    products: { running: products.filter((_, i) => runs[i]).map(({ name }) => name), others: products.filter((_, i) => !runs[i]).map(({ name }) => name) },
  };
}

/** Git in a repository; null for one that's no longer in the products file. */
function repoGit(context: DevSiteHttpContext, repo: string | null): Git | null {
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

/** What the checkout is behind on: `main` when that lacks a commit, or a submodule that isn't where main has it, which pulling doesn't see to. */
async function missing(context: DevSiteHttpContext, repo: string | null, git: Git, commit: string): Promise<string | null> {
  const main = await mainWith(git, commit);
  if (!main) return "main";
  for (const name of submoduleRepos(context, repo, "HEAD")) {
    const sub = repo ? name.slice(repo.length + 1) : name;
    const pinned = await git(["rev-parse", "--verify", "--quiet", `${main}:${sub}`]);
    if (pinned && (await repoGit(context, name)?.(["rev-parse", "HEAD"])) !== pinned) return sub;
  }
  return null;
}

/** The checkout's own main branch, when it has a commit. */
async function mainWith(git: Git, commit: string): Promise<string | null> {
  for (const main of ["refs/heads/main", "refs/heads/master"]) {
    if ((await git(["merge-base", "--is-ancestor", commit, main])) !== null) return main;
  }
  return null;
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
