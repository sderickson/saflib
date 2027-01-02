import { spawn, type ChildProcess } from "node:child_process";
import { once } from "node:events";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { GO_AHEAD, type DeployComparison, type DeployMessage, type DeployPlan } from "../lib/deploy-messages.ts";
import { requireCommit } from "./require-commit.ts";
import { RunnerError, type JobTarget } from "./runner.ts";

/** The latest deploy of a repository, or try at it. */
export interface Deployment {
  target: string;
  /** Null for the main branch. */
  branch: string | null;
  /** `waiting`: for the developer's yes, to its `comparison` or else to its `plan`. */
  status: "checking" | "waiting" | "deploying" | "deployed" | "failed" | "cancelled";
  /** What it waits to connect to; null once it may. */
  comparison: DeployComparison | null;
  plan: DeployPlan | null;
  /** What the deploy command has printed. */
  log: string;
  /** What was last deployed from here: by this, or, until it has, by one before it. */
  commit: string | null;
  /** Other commits that `commit` is no different from, for products that weren't deployed because of it; `-dirty` when deployed with uncommitted changes. */
  same: string[];
  /** When `same` was found out; null when nothing has been deployed from here. */
  compared_at: string | null;
  ended_at: string | null;
}

const MAX_LOG = 40_000;
/** How long a plan is good for: production, or the developer's mind, moves on. */
const WAIT_MS = 15 * 60_000;

const over = (deployment: Deployment) => ["deployed", "failed", "cancelled"].includes(deployment.status);

/**
 * Deploys repositories on the dev site's request, each in a process of its
 * own and one at a time per repository: that waits for a yes, compares it with
 * production, and waits for another to change that. What was last deployed is remembered when the
 * runner stops.
 */
export class Deployments {
  private readonly targets: Pick<JobTarget, "id" | "repo" | "products">[];
  private readonly command: string[];
  private readonly file: string;
  private readonly log: (line: string) => void;
  private readonly latest = new Map<string, Deployment>();
  private readonly children = new Map<Deployment, ChildProcess>();
  private readonly cancelled = new Set<Deployment>();

  constructor(targets: Pick<JobTarget, "id" | "repo" | "products">[], command: string[], dir: string, log: (line: string) => void = () => {}) {
    this.targets = targets;
    this.command = command;
    this.file = path.join(dir, "deployments.json");
    this.log = log;
  }

  async load(): Promise<void> {
    const saved = await readFile(this.file, "utf8").then((text) => JSON.parse(text) as Deployment[], () => []);
    for (const deployment of saved) {
      // One saved before these were kept.
      const plan = deployment.plan && { ...deployment.plan, servers: deployment.plan.servers ?? [] };
      this.latest.set(deployment.target, { ...deployment, compared_at: deployment.compared_at ?? null, comparison: null, plan });
    }
  }

  list(): Deployment[] {
    return [...this.latest.values()];
  }

  isRunning(targetId: string): boolean {
    const latest = this.latest.get(targetId);
    return latest !== undefined && !over(latest);
  }

  /** `reviewed`: a branch, at the head the developer was shown, or null for the main one. Refused when the branch has moved on. */
  start(targetId: string, reviewed: { branch: string; commit: string } | null): Deployment {
    const target = this.targets.find(({ id }) => id === targetId);
    if (!target?.products.length) throw new RunnerError(404, `There's no repository "${targetId}" with products to deploy.`);
    if (this.isRunning(targetId)) throw new RunnerError(409, `${targetId} is already being deployed. Wait for it to finish, or cancel it.`);
    if (reviewed) requireCommit(target.repo, reviewed.branch, reviewed.commit);
    const branch = reviewed?.branch ?? null;

    const previous = this.latest.get(targetId);
    const deployment: Deployment = { target: targetId, branch, status: "checking", comparison: null, plan: null, log: "", commit: previous?.commit ?? null, same: previous?.same ?? [], compared_at: previous?.compared_at ?? null, ended_at: null };
    this.latest.set(targetId, deployment);
    const [program, ...args] = this.command;
    const child = spawn(program!, [...args, `--repo=@${targetId}`, ...(reviewed ? [`--branch=${reviewed.branch}`, `--commit=${reviewed.commit}`] : [])], { cwd: target.repo, stdio: ["ignore", "pipe", "pipe", "ipc"] });
    this.children.set(deployment, child);
    let done = false;
    let stopped = false;
    const add = (chunk: string) => {
      deployment.log = (deployment.log + chunk).slice(-MAX_LOG);
    };
    child.stdout!.setEncoding("utf8").on("data", add);
    child.stderr!.setEncoding("utf8").on("data", add);
    child.on("message", (message: DeployMessage) => {
      if (message.type === "compare") {
        deployment.comparison = message.comparison;
        deployment.status = "waiting";
        return this.log(`${targetId}: waiting for a yes to compare it with production`);
      }
      if (message.type === "plan") return this.wait(deployment, message.plan);
      if (message.type === "cancelled") return void (stopped = true);
      done = true;
      deployment.commit = message.commit;
      deployment.same = message.same;
      deployment.compared_at = new Date().toISOString();
    });
    child.on("error", (error) => add(error.message));
    child.on("close", (code, signal) => {
      this.children.delete(deployment);
      deployment.comparison = null;
      deployment.status = code === 0 && done ? "deployed" : stopped || (signal === "SIGTERM" && this.cancelled.has(deployment)) ? "cancelled" : "failed";
      deployment.ended_at = new Date().toISOString();
      this.log(`${targetId}: ${{ deployed: "deployed", cancelled: "deploy cancelled" }[deployment.status as string] ?? "deploying failed"}`);
      void this.save();
    });
    this.log(`${targetId}: checking what ${branch ?? "main"} would deploy`);
    return deployment;
  }

  /** Goes ahead with what one waits with: `compare` or `deploy`, whichever the developer saw, of `commit`. */
  confirm(targetId: string, action: "compare" | "deploy", commit: string): Deployment {
    const deployment = this.latest.get(targetId);
    const waiting = deployment?.comparison ? "compare" : "deploy";
    const shown = deployment?.comparison ?? deployment?.plan;
    if (deployment?.status !== "waiting" || this.cancelled.has(deployment) || waiting !== action || shown?.commit !== commit) {
      throw new RunnerError(409, "That isn't waiting any more. Look at what it's doing now, or start again.");
    }
    deployment.comparison = null;
    deployment.status = action === "compare" ? "checking" : "deploying";
    this.log(`${targetId}: ${action === "compare" ? "comparing" : "deploying"} ${deployment.branch ?? "main"} at ${commit.slice(0, 9)}`);
    this.children.get(deployment)!.send(GO_AHEAD);
    return deployment;
  }

  /** Asks one to stop. It finishes what it's changing in production first, so it can be `deploying` for a while yet. */
  cancel(targetId: string): Deployment {
    const deployment = this.latest.get(targetId);
    if (!deployment || over(deployment)) throw new RunnerError(409, `${targetId} isn't being deployed.`);
    if (this.cancelled.has(deployment)) return deployment;
    this.log(`${targetId}: cancelling the deploy`);
    this.cancelled.add(deployment);
    this.children.get(deployment)?.kill("SIGTERM");
    return deployment;
  }

  /** For when the runner itself is stopping: cancels each, and waits for what it's changing in production. */
  async close(): Promise<void> {
    await Promise.allSettled(
      [...this.children].map(([deployment, child]) => {
        const closed = once(child, "close");
        this.cancel(deployment.target);
        return closed;
      }),
    );
    await this.save();
  }

  private wait(deployment: Deployment, plan: DeployPlan): void {
    deployment.plan = plan;
    deployment.status = "waiting";
    this.log(`${deployment.target}: waiting for a yes to deploy ${plan.commit.slice(0, 9)}`);
    setTimeout(() => {
      if (deployment.status === "waiting") this.cancel(deployment.target);
    }, WAIT_MS).unref();
  }

  private async save(): Promise<void> {
    await writeFile(this.file, JSON.stringify(this.list().filter(over)), { mode: 0o600 });
  }
}
