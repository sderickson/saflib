import { spawn, type ChildProcess } from "node:child_process";
import { once } from "node:events";
import { setTimeout as sleep } from "node:timers/promises";
import { GO_AHEAD } from "../lib/deploy-messages.ts";
import type { LandMessage, LandStep } from "../lib/land-messages.ts";
import { requireCommit } from "./require-commit.ts";
import { RunnerError, type JobTarget } from "./runner.ts";

/** A branch being landed, or the last attempt at it. */
export interface Landing {
  target: string;
  branch: string;
  /** The branch's head, as the developer reviewed it. */
  commit: string;
  status: "running" | "landed" | "failed" | "cancelled";
  /** What it waits for the developer's yes to, while it's `running`. */
  step: LandStep | null;
  /** What the land command has printed. */
  log: string;
}

const MAX_LOG = 20_000;
/** How long {@link Landings.close} waits. */
const CLOSE_MS = 30_000;

/**
 * Lands branches on the dev site's request, one at a time per repository,
 * each in a process of its own, which waits for a yes before each use of the
 * developer's SSH key. Remembers how each went until the runner stops.
 */
export class Landings {
  private readonly targets: Pick<JobTarget, "id" | "repo">[];
  private readonly command: string[];
  private readonly landings = new Map<string, Landing>();
  private readonly children = new Map<Landing, ChildProcess>();
  private readonly cancelled = new Set<Landing>();

  private readonly log: (line: string) => void;

  constructor(targets: Pick<JobTarget, "id" | "repo">[], command: string[], log: (line: string) => void = () => {}) {
    this.log = log;
    this.targets = targets;
    this.command = command;
  }

  list(): Landing[] {
    return [...this.landings.values()];
  }

  /** `commit`: the branch's head the developer was shown. Refused when it has moved on. */
  start(targetId: string, branch: string, commit: string): Landing {
    const target = this.targets.find(({ id }) => id === targetId);
    if (!target) throw new RunnerError(404, `There's no repository "${targetId}".`);
    const running = this.list().find((other) => other.target === targetId && other.status === "running");
    if (running) throw new RunnerError(409, `${running.branch} is being landed. Wait for it to finish.`);
    requireCommit(target.repo, branch, commit);

    const landing: Landing = { target: targetId, branch, commit, status: "running", step: null, log: "" };
    this.landings.set(`${targetId} ${branch}`, landing);
    const [program, ...args] = this.command;
    const repo = targetId === "saflib" ? [] : [`--repo=@${targetId}`];
    const child = spawn(program!, [...args, `--branch=${branch}`, `--commit=${commit}`, ...repo], { cwd: target.repo, stdio: ["ignore", "pipe", "pipe", "ipc"] });
    this.children.set(landing, child);
    const add = (chunk: string) => {
      landing.log = (landing.log + chunk).slice(-MAX_LOG);
      for (const line of chunk.split("\n").filter((text) => text.trim())) this.log(`${branch}: ${line.trim()}`);
    };
    child.stdout!.setEncoding("utf8").on("data", add);
    child.stderr!.setEncoding("utf8").on("data", add);
    child.on("message", ({ step }: LandMessage) => {
      landing.step = step;
      this.log(`${branch}: waiting for a yes to ${step.action}`);
    });
    child.on("error", (error) => {
      add(error.message);
      landing.status = "failed";
    });
    child.on("close", (code) => {
      this.children.delete(landing);
      landing.step = null;
      // One that was too far along to be cancelled has landed.
      landing.status = code === 0 ? "landed" : this.cancelled.has(landing) ? "cancelled" : "failed";
      this.log(`${branch}: ${{ landed: "landed", cancelled: "landing cancelled", failed: "landing failed" }[landing.status]}`);
    });
    return landing;
  }

  /** Goes ahead with the step a landing waits with; `action` and `commit` are of the one the developer saw. */
  confirm(targetId: string, branch: string, { action, commit }: Pick<LandStep, "action" | "commit">): Landing {
    const landing = this.landings.get(`${targetId} ${branch}`);
    if (!landing?.step || landing.step.action !== action || landing.step.commit !== commit || this.cancelled.has(landing)) {
      throw new RunnerError(409, "That isn't waiting any more. Look at what it's doing now.");
    }
    landing.step = null;
    this.log(`${branch}: told to ${action} ${commit.slice(0, 9)}`);
    this.children.get(landing)!.send(GO_AHEAD);
    return landing;
  }

  /** Asks a landing to stop. It does so between steps, and not once it's merging, so it's `running` until then. */
  cancel(targetId: string, branch: string): Landing {
    const landing = this.landings.get(`${targetId} ${branch}`);
    const child = landing && this.children.get(landing);
    if (!child) throw new RunnerError(409, `${branch} isn't being landed.`);
    if (!this.cancelled.has(landing)) this.log(`${branch}: cancelling`);
    this.cancelled.add(landing);
    child.kill("SIGTERM");
    return landing;
  }

  /** Cancels what's being landed and gives it a while to clean up, for when the runner itself is stopping. */
  async close(): Promise<void> {
    const ended = [...this.children].map(([landing, child]) => {
      const closed = once(child, "close");
      this.cancel(landing.target, landing.branch);
      return closed;
    });
    await Promise.race([Promise.allSettled(ended), sleep(CLOSE_MS, undefined, { ref: false })]);
  }
}
