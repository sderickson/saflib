import { execFile, spawn } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { homedir, tmpdir } from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import { browserImage } from "./browser-image.ts";
import { copyBranch } from "./copy-branch.ts";
import { describeSaflib, fetchSaflib, newestMain, SAFLIB_MAIN, type SaflibVersion } from "./saflib-version.ts";
import {
  agentArgs,
  containersArgs,
  gatewayArgs,
  gitArgs,
  jobNames,
  importArgs,
  joinArgs,
  networkArgs,
  notesArgs,
  proposalsArgs,
  setupArgs,
  turnArgs,
  volumeArgs,
  stackUrlArgs,
  type JobSpec,
} from "./job-docker.ts";
import { deleteStack, startStack, type Stack } from "./stack.ts";
import { describeUncommitted } from "./uncommitted.ts";

const exec = promisify(execFile);
const docker = async (args: string[]) => (await exec("docker", args, { maxBuffer: 64 * 1024 * 1024 })).stdout.trim();
const git = async (cwd: string, args: string[]) => (await exec("git", args, { cwd })).stdout.trim();

/** Where the files the containers mount are. */
const INTERNAL = import.meta.dirname;

/** A job as saved on the host. */
export interface Job extends JobSpec {
  created_at: string;
  /** The conversation, once there's been a turn. */
  session_id: string | null;
  /** The commit last copied out of each of its repositories, by path. */
  copied?: Record<string, string>;
  /** The saflib it was last given, and which of its repositories that is. */
  saflib?: { sub: string; commit: string };
}

/** Where jobs are saved, a file each. */
const jobsDir = () => path.join(homedir(), ".cache", "saf-dev-site", "jobs");
const jobFile = (id: string) => path.join(jobsDir(), `${id}.json`);

const save = async (job: Job) => {
  await mkdir(jobsDir(), { recursive: true, mode: 0o700 });
  await writeFile(jobFile(job.id), `${JSON.stringify(job, null, 2)}\n`, { mode: 0o600 });
};

/** A saved job; throws when there's none by that id. */
export async function readJob(id: string): Promise<Job> {
  checkId(id);
  try {
    const { product, ...job } = JSON.parse(await readFile(jobFile(id), "utf8")) as Job & { product?: string | null };
    // One made when a job was for a single product.
    return { ...job, products: job.products ?? (product ? [product] : []) };
  } catch {
    throw new Error(`No job "${id}".`);
  }
}

/** How much memory each job's containers use, in MB. A job that's stopped isn't in it. */
export async function jobMemory(): Promise<Map<string, number>> {
  const running = await docker(["ps", "--filter", "label=saf.job", "--format", '{{.Names}}\t{{.Label "saf.job"}}']);
  const memory = new Map<string, number>();
  if (!running) return memory;
  const jobs = new Map(running.split("\n").map((line) => line.split("\t") as [string, string]));
  // One that stops in between makes the command fail; the next call gets it right.
  const stats = await docker(["stats", "--no-stream", "--format", "{{.Name}}\t{{.MemUsage}}", ...jobs.keys()]);
  for (const line of stats.split("\n")) {
    const [name, usage = ""] = line.split("\t");
    const job = jobs.get(name!);
    if (job) memory.set(job, (memory.get(job) ?? 0) + megabytes(usage));
  }
  return memory;
}

/** Docker's `75.49MiB / 3GiB`, in MB. */
function megabytes(usage: string): number {
  const [, amount, unit] = /^([\d.]+)([KMG]?i?B)/.exec(usage) ?? [];
  const scale = { B: 1 / 1024 / 1024, KiB: 1 / 1024, MiB: 1, GiB: 1024 }[unit ?? ""] ?? 0;
  return Math.round(Number(amount ?? 0) * scale);
}

function checkId(id: string): void {
  if (!/^[a-z0-9][a-z0-9-]{0,40}$/.test(id)) throw new Error("A job's id is lowercase letters, digits and dashes.");
}

/**
 * Makes a job: clones the checkout, at its main branch or what's checked out,
 * onto a new branch in the job's own volume, installs dependencies, and
 * starts its containers. Uncommitted changes aren't included. Cleans up
 * after itself when a step fails.
 */
export async function createJob(options: {
  id: string;
  repo: string;
  branch: string;
  base: "main" | "current";
  products: string[];
  opsDir: string;
  /** For a triage job: the other repositories it reads. */
  reads?: { id: string; repo: string }[];
}): Promise<Job> {
  checkId(options.id);
  if (await readJob(options.id).then(() => true, () => false)) throw new Error(`There's already a job "${options.id}".`);
  const repo = await git(options.repo, ["rev-parse", "--show-toplevel"]);
  await git(repo, ["check-ref-format", "--branch", options.branch]);
  // Its main branch may have a saflib that landed since this checkout last fetched; offline, there's what there is.
  await fetchSaflib(await saflibOf(repo)).catch(() => {});
  const base = await git(repo, ["rev-parse", "--verify", "--end-of-options", `${options.base === "main" ? await newestMain(repo) : "HEAD"}^{commit}`]);
  const gitDir = await git(repo, ["rev-parse", "--path-format=absolute", "--git-common-dir"]);
  const job: Job = {
    id: options.id,
    repo,
    branch: options.branch,
    base,
    products: options.products,
    ...(options.reads && { reads: await Promise.all(options.reads.map(readable)) }),
    created_at: new Date().toISOString(),
    session_id: null,
  };
  try {
    await docker(volumeArgs(job.id));
    await docker(setupArgs(job, gitDir, path.join(INTERNAL, "setup.sh")));
    await startContainers(job, options.opsDir);
  } catch (error) {
    await removeContainers(job.id);
    await docker(["volume", "rm", "-f", jobNames(job.id).volume]);
    throw error;
  }
  await save(job);
  return job;
}

/** A repository to read, at its main branch. */
async function readable({ id, repo: checkout }: { id: string; repo: string }) {
  const repo = await git(checkout, ["rev-parse", "--show-toplevel"]);
  const [commit, gitDir] = await Promise.all([
    newestMain(repo).then((main) => git(repo, ["rev-parse", "--verify", `${main}^{commit}`])),
    git(repo, ["rev-parse", "--path-format=absolute", "--git-common-dir"]),
  ]);
  return { id, repo, gitDir, commit };
}

/** The jobs a triage agent proposes, as it wrote them; null when it hasn't. */
export const readProposals = (id: string): Promise<string | null> => docker(proposalsArgs(id)).catch(() => null);

/** Where a checkout keeps saflib: a submodule, or itself when it is saflib. */
async function saflibOf(repo: string): Promise<string> {
  const sub = await git(repo, ["ls-tree", "HEAD", "saflib"]);
  return sub.startsWith("160000 ") ? path.join(repo, "saflib") : repo;
}

async function startContainers(job: Job, opsDir: string): Promise<void> {
  // What was running went with the last containers.
  await docker(stackUrlArgs(job.id, null));
  await docker(networkArgs(job.id));
  await docker(gatewayArgs(job, INTERNAL, opsDir));
  await docker(joinArgs(job.id));
  await docker(agentArgs(job));
}

async function removeContainers(id: string): Promise<void> {
  const containers = await docker(containersArgs(id));
  if (containers) await docker(["rm", "-f", ...containers.split("\n")]);
  await docker(["network", "rm", jobNames(id).network]).catch(() => {});
}

/** Stops a job's containers. Its work and conversation stay, and the next message starts it again. */
export async function stopJob(id: string): Promise<void> {
  await readJob(id);
  await removeContainers(id);
}

/**
 * Runs one of the repository's dev stacks from a job's clone (see
 * {@link startStack}). Its agent has to be idle: its container is made
 * again, with a browser to look at the product with.
 */
export async function runStack(id: string, options: { stack: string; opsDir: string; onLog: (chunk: string) => void }): Promise<Stack> {
  const job = await readJob(id);
  const image = await browserImage(job.repo);
  await removeContainers(id);
  if (image) job.image = image;
  await save(job);
  await startContainers(job, options.opsDir);
  return startStack({ id, repo: job.repo, stack: options.stack, onLog: options.onLog });
}

/** Deletes a job and its work, even one that was only partly made. Check {@link unsavedWork} first. */
export async function deleteJob(id: string): Promise<void> {
  checkId(id);
  await removeContainers(id);
  await Promise.all([docker(["volume", "rm", "-f", jobNames(id).volume]), deleteStack(id)]);
  await rm(jobFile(id), { force: true });
}

/**
 * Sends the agent a message and streams its answer: each of Claude Code's
 * `stream-json` events goes to `onEvent`. Starts the job if it's stopped.
 */
export async function sendToJob(
  id: string,
  message: string,
  options: { token: string; opsDir: string; model?: string; onEvent: (event: Record<string, unknown>) => void },
): Promise<{ ok: boolean; outOfMemory: boolean }> {
  const job = await readJob(id);
  if (!(await docker(["ps", "-q", "--filter", `name=^${jobNames(id).agent}$`]))) {
    await removeContainers(id);
    await startContainers(job, options.opsDir);
  }
  const killed = await memoryKills(id);
  const child = spawn("docker", turnArgs(id, { sessionId: job.session_id ?? undefined, model: options.model, triage: job.reads !== undefined }), {
    env: { ...process.env, CLAUDE_CODE_OAUTH_TOKEN: options.token },
    stdio: ["pipe", "pipe", "inherit"],
  });
  child.stdin.end(message);
  let ok = false;
  let answered = false;
  let buffer = "";
  child.stdout.setEncoding("utf8").on("data", (chunk: string) => {
    const lines = (buffer + chunk).split("\n");
    buffer = lines.pop()!;
    for (const line of lines) {
      let event: Record<string, unknown>;
      try {
        event = JSON.parse(line);
      } catch {
        continue;
      }
      if (typeof event.session_id === "string") job.session_id = event.session_id;
      answered ||= event.type === "assistant";
      if (event.type === "result") ok = event.is_error !== true;
      options.onEvent(event);
    }
  });
  await new Promise<void>((resolve, reject) => child.on("error", reject).on("close", () => resolve()));
  // Also after a turn that was stopped, so the conversation goes on from there.
  if (ok || answered) await save(job);
  return { ok, outOfMemory: (await memoryKills(id)) > killed };
}

/** How many of a job's processes have been killed because its memory ran out, since its container started. */
async function memoryKills(id: string): Promise<number> {
  const events = await docker(["exec", jobNames(id).agent, "cat", "/sys/fs/cgroup/memory.events"]).catch(() => "");
  return Number(/^oom_kill (\d+)$/m.exec(events)?.[1] ?? 0);
}

/** A repository in a job (it, or a submodule) and where its branch started and is now. */
interface JobRepo {
  sub: string;
  base: string;
  commit: string;
}

/** The job's repositories the agent committed to, submodules first. */
async function changedRepos(job: Job): Promise<JobRepo[]> {
  const inJob = (args: string[]) => docker(gitArgs(job.id, args));
  const repos = [{ sub: ".", base: job.base }];
  for (const line of (await inJob(["ls-tree", "-r", job.base])).split("\n")) {
    const match = /^160000 commit ([0-9a-f]+)\t(.+)$/.exec(line);
    if (match) repos.push({ sub: match[2]!, base: match[1]! });
  }
  // At once: each question to a job takes a container, and so a good part of a second.
  const changed = repos.reverse().map(async ({ sub, base }): Promise<JobRepo | null> => {
    // Fails for a submodule that wasn't checked out on the host, so isn't in the job.
    const commit = await inJob(["-C", sub, "rev-parse", "--verify", `refs/heads/${job.branch}`]).catch(() => null);
    if (!commit || commit === base) return null;
    // Only brought up to date with saflib's main, so there's nothing of the agent's to copy.
    if (job.saflib?.sub === sub && !(await inJob(["-C", sub, "rev-list", "--max-count=1", commit, `^${job.saflib.commit}`]))) return null;
    return { sub, base, commit };
  });
  return (await Promise.all(changed)).filter((repo) => repo !== null);
}

/**
 * Copies a job's branch into the host's checkout, and its submodules' into
 * theirs where the agent committed to them (see {@link copyBranch}). Nothing
 * is checked out. Returns what was copied.
 */
export async function fetchJobBranch(id: string): Promise<{ repo: string; branch: string; commit: string }[]> {
  const job = await readJob(id);
  const ref = `refs/heads/${job.branch}`;
  const copied: { repo: string; branch: string; commit: string }[] = [];
  // Submodules first, so the pointers in the repository's commits resolve.
  for (const { sub, base, commit } of await changedRepos(job)) {
    const dir = await mkdtemp(path.join(tmpdir(), "saf-job-"));
    try {
      const file = path.join(dir, "branch.bundle");
      const { stdout } = await exec("docker", gitArgs(id, ["-C", sub, "bundle", "create", "--quiet", "-", ref, `^${base}`]), {
        encoding: "buffer",
        maxBuffer: 512 * 1024 * 1024,
      });
      await writeFile(file, stdout);
      const target = path.join(job.repo, sub);
      await copyBranch({ target, bundle: file, ref, lastCopied: job.copied?.[sub] });
      job.copied = { ...job.copied, [sub]: commit };
      await save(job);
      copied.push({ repo: target, branch: job.branch, commit });
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  }
  return copied;
}

/**
 * Puts the latest of saflib's main branch in a job's clone, as the `main`
 * branch of its saflib (the clone itself, when that's what it works on). The
 * agent's own branch is left for it to update. `sub` is where that is; null
 * when the job already has the latest.
 */
export async function giveSaflib(id: string): Promise<(SaflibVersion & { sub: string }) | null> {
  const job = await readJob(id);
  const pinned = /^160000 commit ([0-9a-f]+)/.exec(await git(job.repo, ["ls-tree", job.base, "saflib"]))?.[1];
  const [sub, base] = pinned ? ["saflib", pinned] : [".", job.base];
  const saflib = path.join(job.repo, sub);
  await fetchSaflib(saflib);
  const latest = await describeSaflib(saflib, SAFLIB_MAIN);
  const has = await docker(gitArgs(id, ["-C", sub, "merge-base", "--is-ancestor", latest.commit, `refs/heads/${job.branch}`])).then(() => true, () => false);
  if (has) return null;
  const dir = await mkdtemp(path.join(tmpdir(), "saf-job-"));
  try {
    const file = path.join(dir, "saflib.bundle");
    await git(saflib, ["bundle", "create", "--quiet", file, SAFLIB_MAIN, `^${base}`]);
    await docker(importArgs(id, file, sub, `+${SAFLIB_MAIN}:refs/heads/main`));
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
  job.saflib = { sub, commit: latest.commit };
  await save(job);
  return { ...latest, sub };
}

/** The review notes the agent has written; null when there are none. */
export async function readNotes(id: string): Promise<string | null> {
  const notes = await docker(notesArgs(id)).catch(() => "");
  return notes || null;
}

/** What deleting a job would lose: uncommitted changes, and branches the host doesn't have the latest of. */
export async function unsavedWork(id: string): Promise<string[]> {
  const job = await readJob(id);
  const unsaved: string[] = [];
  const [status, changed] = await Promise.all([docker(gitArgs(id, ["status", "--porcelain"])), changedRepos(job)]);
  const uncommitted = describeUncommitted(status);
  if (uncommitted) unsaved.push(uncommitted);
  for (const { sub, commit } of changed) {
    const has = await git(path.join(job.repo, sub), ["cat-file", "-e", `${commit}^{commit}`]).then(() => true, () => false);
    if (!has) unsaved.push(`commits on ${job.branch}${sub === "." ? "" : ` in ${sub}`} that haven't been fetched`);
  }
  return unsaved;
}

export { listStacks, stopStack } from "./stack.ts";
