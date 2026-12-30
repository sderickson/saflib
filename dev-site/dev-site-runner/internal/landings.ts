import { spawn } from "node:child_process";
import { RunnerError, type JobTarget } from "./runner.ts";

/** A branch being landed, or the last attempt at it. */
export interface Landing {
  target: string;
  branch: string;
  status: "running" | "landed" | "failed";
  /** What the land command has printed. */
  log: string;
}

const MAX_LOG = 20_000;

/**
 * Lands branches on the dev site's request, one at a time per repository,
 * each in a process of its own. Remembers how each went until the runner
 * stops.
 */
export class Landings {
  private readonly targets: Pick<JobTarget, "id" | "repo">[];
  private readonly command: string[];
  private readonly landings = new Map<string, Landing>();

  private readonly log: (line: string) => void;

  constructor(targets: Pick<JobTarget, "id" | "repo">[], command: string[], log: (line: string) => void = () => {}) {
    this.log = log;
    this.targets = targets;
    this.command = command;
  }

  list(): Landing[] {
    return [...this.landings.values()];
  }

  start(targetId: string, branch: string): Landing {
    const target = this.targets.find(({ id }) => id === targetId);
    if (!target) throw new RunnerError(404, `There's no repository "${targetId}".`);
    const running = this.list().find((other) => other.target === targetId && other.status === "running");
    if (running) throw new RunnerError(409, `${running.branch} is being landed. Wait for it to finish.`);

    const landing: Landing = { target: targetId, branch, status: "running", log: "" };
    this.landings.set(`${targetId} ${branch}`, landing);
    const [program, ...args] = this.command;
    const repo = targetId === "saflib" ? [] : [`--repo=@${targetId}`];
    const child = spawn(program!, [...args, `--branch=${branch}`, ...repo], { cwd: target.repo, stdio: ["ignore", "pipe", "pipe"] });
    const add = (chunk: string) => {
      landing.log = (landing.log + chunk).slice(-MAX_LOG);
      for (const line of chunk.split("\n").filter((text) => text.trim())) this.log(`${branch}: ${line.trim()}`);
    };
    child.stdout.setEncoding("utf8").on("data", add);
    child.stderr.setEncoding("utf8").on("data", add);
    child.on("error", (error) => {
      add(error.message);
      landing.status = "failed";
    });
    child.on("close", (code) => {
      landing.status = code === 0 ? "landed" : "failed";
      this.log(`${branch}: ${landing.status === "landed" ? "landed" : "landing failed"}`);
    });
    return landing;
  }
}
