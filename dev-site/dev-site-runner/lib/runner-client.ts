import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { Deployment } from "#internal/deployments.ts";
import type { Landing } from "#internal/landings.ts";
import type { LandStep } from "./land-messages.ts";
import type { SaflibVersion } from "#internal/saflib-version.ts";
import type { JobEvent, JobSummary, JobTarget, NewJob } from "#internal/runner.ts";

/** How to reach a running runner, as it saved it. */
interface RunnerAddress {
  port: number;
  secret: string;
  pid: number;
}

const addressFile = (dir: string) => path.join(dir, "runner.json");

/** Saves where a runner is, for {@link RunnerClient} to find. */
export async function saveRunnerAddress(dir: string, address: RunnerAddress): Promise<void> {
  await mkdir(dir, { recursive: true, mode: 0o700 });
  await writeFile(addressFile(dir), JSON.stringify(address), { mode: 0o600 });
}

/** An answer from the runner that isn't a success; `status` 503 when there's no runner to ask. */
export class RunnerRequestError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

/** Asks the runner that `saf-dev-site up` started, found through the folder it saved its address in. */
export class RunnerClient {
  private readonly dir: string;
  private readonly host: string;

  /** `host` is the machine the runner is on, as seen from here: `host.docker.internal` from a container. */
  constructor(dir: string, host = "127.0.0.1") {
    this.dir = dir;
    this.host = host;
  }

  /** The runner's process, when it's running. */
  async pid(): Promise<number | null> {
    const running = await this.list().then(() => true, () => false);
    return running ? (await this.address()).pid : null;
  }

  list = () => this.ask<{ targets: (Omit<JobTarget, "repo"> & { saflib: SaflibVersion | null; stacks: string[] })[]; jobs: JobSummary[]; deleted: JobSummary[] }>("GET", "/jobs");
  create = (job: NewJob) => this.ask<{ job: JobSummary }>("POST", "/jobs", job);
  get = (id: string, after = 0) => this.ask<{ job: JobSummary; events: JobEvent[]; run_log: string }>("GET", `${jobPath(id)}?after=${after}`);
  send = (id: string, message: string) => this.ask<{ job: JobSummary }>("POST", `${jobPath(id)}/messages`, { message });
  stop = (id: string) => this.ask<{ job: JobSummary }>("POST", `${jobPath(id)}/stop`);
  run = (id: string, stack: string) => this.ask<{ job: JobSummary }>("POST", `${jobPath(id)}/run`, { stack });
  stopRun = (id: string) => this.ask<{ job: JobSummary }>("DELETE", `${jobPath(id)}/run`);
  delete = (id: string, { force = false, by }: { force?: boolean; by: "site" | "cli" }) => this.ask<object>("DELETE", `${jobPath(id)}?force=${force}&by=${by}`);
  restore = (id: string) => this.ask<{ job: JobSummary }>("POST", `${jobPath(id)}/restore`);

  landings = () => this.ask<{ landings: Landing[] }>("GET", "/landings");
  /** Starts landing a branch whose head, as the developer saw it, is `commit`. */
  land = (landing: Pick<Landing, "target" | "branch" | "commit">) => this.ask<{ landing: Landing }>("POST", "/landings", landing);
  /** Goes ahead with what a landing waits with; `action` and `commit` are of the step the developer saw. */
  confirmLanding = (landing: Pick<Landing, "target" | "branch"> & Pick<LandStep, "action" | "commit">) => this.ask<{ landing: Landing }>("POST", "/landings/confirm", landing);
  cancelLanding = (landing: Pick<Landing, "target" | "branch">) => this.ask<{ landing: Landing }>("POST", "/landings/cancel", landing);

  deployments = () => this.ask<{ deployments: Deployment[] }>("GET", "/deployments");
  /** Starts deploying a branch whose head, as the developer saw it, is `commit`, or the main one (null). It waits for {@link confirmDeployment} to compare it with production, and again to change that. */
  deploy = (deployment: { target: string; branch: string; commit: string } | { target: string; branch: null }) => this.ask<{ deployment: Deployment }>("POST", "/deployments", deployment);
  /** Goes ahead with what a deploy waits with: to compare, or to deploy, whichever the developer saw. */
  confirmDeployment = (deployment: { target: string; action: "compare" | "deploy"; commit: string }) => this.ask<{ deployment: Deployment }>("POST", "/deployments/confirm", deployment);
  cancelDeployment = (deployment: Pick<Deployment, "target">) => this.ask<{ deployment: Deployment }>("POST", "/deployments/cancel", deployment);

  /** One that has landed, still at `head`. */
  deleteBranch = (branch: { target: string; branch: string; head: string }) => this.ask<object>("POST", "/branches/delete", branch);

  private async address(): Promise<RunnerAddress> {
    try {
      return JSON.parse(await readFile(addressFile(this.dir), "utf8"));
    } catch {
      throw notRunning();
    }
  }

  private async ask<T>(method: string, route: string, body?: object): Promise<T> {
    const { port, secret } = await this.address();
    let response: Response;
    try {
      response = await fetch(`http://${this.host}:${port}${route}`, {
        method,
        headers: { authorization: `Bearer ${secret}`, "content-type": "application/json" },
        body: body && JSON.stringify(body),
        signal: AbortSignal.timeout(30_000),
      });
    } catch {
      throw notRunning();
    }
    const answer = await response.json();
    if (!response.ok) throw new RunnerRequestError(response.status, String((answer as { message?: string }).message));
    return answer as T;
  }
}

const jobPath = (id: string) => `/jobs/${encodeURIComponent(id)}`;
const notRunning = () => new RunnerRequestError(503, "The job runner isn't running. Start it with `saf-dev-site up`.");
