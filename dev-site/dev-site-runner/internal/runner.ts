import { appendFile, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import type { SaflibVersion } from "./saflib-version.ts";
import { turnEvents, type TurnEvent } from "./turn-events.ts";

/** A repository an agent can work on. */
export interface JobTarget {
  id: string;
  name: string;
  /** The checkout's absolute path. */
  repo: string;
  /** The products in it, whose ops APIs the agent can read. None in saflib's. */
  products: { id: string; name: string }[];
}

/** One line of a job's conversation, numbered from 1. */
export interface JobEvent extends TurnEvent {
  n: number;
  at: string;
}

/**
 * `preparing`: cloning and installing. `working`: a turn is going. `idle`:
 * waiting for a message. `failed`: it was never set up; delete it.
 */
export type JobStatus = "preparing" | "working" | "idle" | "failed";

/** A job as the dev site shows it. */
export interface JobSummary {
  id: string;
  target: string;
  /** The start of its first message. */
  title: string;
  branch: string;
  model: string;
  status: JobStatus;
  created_at: string;
  /** The commit last copied to the checkout; null when there's nothing yet. */
  fetched_commit: string | null;
  /** What its containers use; null when they're stopped. */
  memory_mb: number | null;
  /** Whether its last turn failed, or was stopped. */
  turn_failed: boolean;
}

/** What a new job needs. */
export interface NewJob {
  target: string;
  message: string;
  model: string;
  /** Where its branch starts: the main branch, or what's checked out (without uncommitted changes). */
  base: "main" | "current";
}

/** The parts of `jobs.ts` the runner drives; tests pass fakes. */
export interface JobOperations {
  createJob(options: { id: string; repo: string; branch: string; base: "main" | "current"; products: string[]; opsDir: string }): Promise<unknown>;
  sendToJob(
    id: string,
    message: string,
    options: { token: string; opsDir: string; model?: string; onEvent: (event: Record<string, unknown>) => void },
  ): Promise<{ ok: boolean }>;
  fetchJobBranch(id: string): Promise<{ repo: string; branch: string; commit: string }[]>;
  /** Puts the latest saflib in its clone; `sub` is where that is. Null when it already has it. */
  giveSaflib(id: string): Promise<(SaflibVersion & { sub: string }) | null>;
  readNotes(id: string): Promise<string | null>;
  unsavedWork(id: string): Promise<string[]>;
  stopJob(id: string): Promise<void>;
  deleteJob(id: string): Promise<void>;
  jobMemory(): Promise<Map<string, number>>;
}

/** A request the runner turns down, with the HTTP status that says why. */
export class RunnerError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

const TITLE_LENGTH = 100;
/** Asking Docker takes a second or two, so answers are kept this long. */
const MEMORY_MS = 10_000;
/** This one asks GitHub. */
const SAFLIB_MS = 10 * 60_000;

/**
 * Keeps agent jobs going in the background: a turn runs to its end whoever
 * is watching, each job's conversation is on disk, and its commits are
 * copied to the checkout after every turn. One per machine.
 */
export class Runner {
  private readonly jobs = new Map<string, JobSummary>();
  private readonly lengths = new Map<string, number>();
  private readonly stopping = new Set<string>();
  private memory = new Map<string, number>();
  private memoryAsked = 0;
  private saflib = new Map<string, SaflibVersion>();
  private saflibAsked = 0;
  private readonly options: {
    /** Saves a branch's review notes on the dev site; what's wrong with them when it won't take them. */
    publish: (job: JobSummary, notes: string) => Promise<string | null>;
    dir: string;
    opsDir: string;
    token: string;
    targets: () => JobTarget[];
    operations: JobOperations;
    /** The saflib each target has. */
    saflibVersions: (targets: JobTarget[]) => Promise<Map<string, SaflibVersion>>;
    /** Says what jobs start and finish doing, and what goes wrong. */
    log?: (line: string) => void;
  };
  /** Appends in order, a job at a time. */
  private writes: Promise<void> = Promise.resolve();

  constructor(options: Runner["options"]) {
    this.options = options;
  }

  /** Loads the saved jobs. A turn the last runner was cut off in is stopped, not resumed. */
  async load(): Promise<void> {
    await mkdir(this.options.dir, { recursive: true, mode: 0o700 });
    for (const file of await readdir(this.options.dir)) {
      if (!file.endsWith(".summary.json")) continue;
      const saved: JobSummary = JSON.parse(await readFile(path.join(this.options.dir, file), "utf8"));
      // Jobs used to be for a product; they're for its repository.
      const repo = this.targets().find(({ id, products }) => id === saved.target || products.some((product) => product.id === saved.target));
      const job: JobSummary = { ...saved, target: repo?.id ?? saved.target, turn_failed: saved.turn_failed ?? false };
      this.jobs.set(job.id, job);
      this.lengths.set(job.id, (await this.events(job.id, 0)).length);
      if (job.status === "preparing") {
        this.record(job.id, { kind: "failed", text: "The runner stopped while this was being set up." });
        await this.options.operations.deleteJob(job.id).catch((error) => console.error(error));
        await this.update(job, "failed");
      } else if (job.status === "working") {
        await this.options.operations.stopJob(job.id).catch(() => {});
        this.record(job.id, { kind: "failed", text: "The runner stopped during this turn. Send a message to go on." });
        job.turn_failed = true;
        await this.update(job, "idle");
      }
    }
  }

  targets(): JobTarget[] {
    return this.options.targets();
  }

  /** What a job can work on, with the saflib each has; null until that's been looked up. */
  listTargets(): (Omit<JobTarget, "repo"> & { saflib: SaflibVersion | null })[] {
    if (Date.now() - this.saflibAsked >= SAFLIB_MS) {
      this.saflibAsked = Date.now();
      this.options.saflibVersions(this.targets()).then(
        (versions) => (this.saflib = versions),
        (error) => console.error(error),
      );
    }
    return this.targets().map(({ id, name, products }) => ({ id, name, products, saflib: this.saflib.get(id) ?? null }));
  }

  /** Every job, newest first. Memory is from the last time Docker was asked. */
  list(): JobSummary[] {
    this.askMemory();
    return [...this.jobs.values()].sort((a, b) => b.created_at.localeCompare(a.created_at)).map((job) => this.withMemory(job));
  }

  get(id: string): JobSummary {
    return this.withMemory(this.find(id));
  }

  private find(id: string): JobSummary {
    const job = this.jobs.get(id);
    if (!job) throw new RunnerError(404, "No such job.");
    return job;
  }

  private withMemory = (job: JobSummary): JobSummary => ({ ...job, memory_mb: this.memory.get(job.id) ?? null });

  private askMemory(): void {
    if (Date.now() - this.memoryAsked < MEMORY_MS) return;
    this.memoryAsked = Date.now();
    this.options.operations.jobMemory().then(
      (memory) => (this.memory = memory),
      () => {},
    );
  }

  /** Stops every job's containers, for when the runner itself is stopping. */
  async close(): Promise<void> {
    const started = [...this.jobs.values()].filter((job) => job.status === "working" || job.status === "idle");
    for (const job of started) if (job.status === "working") this.stopping.add(job.id);
    await Promise.allSettled(started.map((job) => this.options.operations.stopJob(job.id)));
    await this.writes;
  }

  /** A job's conversation after event `after`. */
  async events(id: string, after: number): Promise<JobEvent[]> {
    this.find(id);
    await this.writes;
    const text = await readFile(this.eventsFile(id), "utf8").catch(() => "");
    return text
      .split("\n")
      .filter(Boolean)
      .map((line) => JSON.parse(line) as JobEvent)
      .filter((event) => event.n > after);
  }

  /** Starts a job and returns at once; setting up and the first turn go on in the background. */
  async create(input: NewJob): Promise<JobSummary> {
    const target = this.targets().find((t) => t.id === input.target);
    if (!target) throw new RunnerError(400, "No such repository.");
    let n = 1;
    while (this.jobs.has(`${target.id}-${n}`)) n++;
    const id = `${target.id}-${n}`;
    const created_at = new Date().toISOString();
    const job: JobSummary = {
      id,
      target: target.id,
      title: input.message.split("\n")[0]!.slice(0, TITLE_LENGTH),
      // Dated, so a number used again after a job is deleted doesn't meet its old branch.
      branch: `agent/${id}-${created_at.slice(0, 16).replace(/[-:T]/g, "")}`,
      model: input.model,
      status: "preparing",
      created_at,
      fetched_commit: null,
      memory_mb: null,
      turn_failed: false,
    };
    this.jobs.set(id, job);
    this.lengths.set(id, 0);
    await this.update(job, "preparing");
    this.record(id, { kind: "you", text: input.message });
    void this.prepare(job, target, input);
    return { ...job };
  }

  private async prepare(job: JobSummary, target: JobTarget, input: NewJob): Promise<void> {
    try {
      await this.options.operations.createJob({
        id: job.id,
        repo: target.repo,
        branch: job.branch,
        base: input.base,
        products: target.products.map((product) => product.id),
        opsDir: this.options.opsDir,
      });
    } catch (error) {
      this.record(job.id, { kind: "failed", text: `Couldn't set up: ${reason(error)}` });
      await this.update(job, "failed");
      return;
    }
    await this.turn(job, await this.withSaflib(job, input.message));
  }

  /** A job starts on the latest saflib: gives it that, and puts updating to it before its first message. */
  private async withSaflib(job: JobSummary, message: string): Promise<string> {
    try {
      const saflib = await this.options.operations.giveSaflib(job.id);
      if (!saflib) return message;
      const first = saflibMessage(saflib);
      this.record(job.id, { kind: "tool", text: `Given the latest saflib, ${saflib.commit.slice(0, 9)}, to update to first`, detail: first });
      return `${first}\n\nThen:\n\n${message}`;
    } catch (error) {
      this.record(job.id, { kind: "failed", text: `Couldn't get the latest saflib, so it's going on with the one it has: ${reason(error)}` });
      return message;
    }
  }

  /** Sends a follow-up and returns at once. One turn at a time. */
  async send(id: string, message: string): Promise<JobSummary> {
    const job = this.find(id);
    if (job.status !== "idle") throw new RunnerError(409, "It can take a message once it's idle.");
    // Before anything is awaited, so two at once can't both start.
    job.status = "working";
    this.record(id, { kind: "you", text: message });
    void this.turn(job, message);
    return { ...job };
  }

  /** Runs a turn; `correcting` when it's the runner asking for better notes, which it does once. */
  private async turn(job: JobSummary, message: string, correcting = false): Promise<void> {
    const { operations, token, opsDir } = this.options;
    let problem: string | null = null;
    let finished = false;
    let ended: "done" | "failed" = "failed";
    try {
      await this.update(job, "working");
      await operations.sendToJob(job.id, message, {
        token,
        opsDir,
        model: job.model,
        onEvent: (event) => {
          for (const e of turnEvents(event)) {
            if (e.kind === "done" || e.kind === "failed") {
              finished = true;
              ended = e.kind;
            }
            this.record(job.id, { ...e, text: e.text.replaceAll(token, "[token]") });
          }
        },
      });
      if (!finished) this.record(job.id, { kind: "failed", text: this.stopping.has(job.id) ? "Stopped." : "The agent ended without finishing." });
      const copied = await operations.fetchJobBranch(job.id);
      const commit = copied.at(-1)?.commit;
      if (commit && commit !== job.fetched_commit) {
        job.fetched_commit = commit;
        this.record(job.id, { kind: "copied", text: `${job.branch} is in your checkout, at ${commit.slice(0, 9)}.` });
      }
      if (job.fetched_commit) problem = await this.publishNotes(job);
    } catch (error) {
      ended = "failed";
      this.record(job.id, { kind: "failed", text: reason(error).replaceAll(token, "[token]") });
    }
    const stopped = this.stopping.delete(job.id);
    if (problem && !correcting && !stopped) {
      const correction = `The dev site couldn't take your review notes. Fix the file; nothing else needs to change.\n\n${problem}`;
      this.record(job.id, { kind: "you", text: correction });
      await this.turn(job, correction, true);
      return;
    }
    job.turn_failed = ended === "failed";
    await this.update(job, "idle");
  }

  /** Publishes the agent's review notes, if it wrote any. Returns what the agent should fix in them. */
  private async publishNotes(job: JobSummary): Promise<string | null> {
    const notes = await this.options.operations.readNotes(job.id);
    if (!notes) return null;
    const problem = await this.options.publish(job, notes);
    this.record(job.id, problem ? { kind: "failed", text: problem } : { kind: "copied", text: "Its review notes are on the Review page." });
    return problem;
  }

  /** Stops a job's containers, and the turn it's in. Its work and conversation stay. */
  async stop(id: string): Promise<void> {
    const job = this.find(id);
    if (job.status === "preparing") throw new RunnerError(409, "It's still being set up.");
    if (job.status === "working") this.stopping.add(id);
    if (job.status !== "failed") await this.options.operations.stopJob(id);
    this.memory.delete(id);
  }

  /** Deletes a job; refused while it's busy, or when that would lose work and `force` isn't set. */
  async delete(id: string, force: boolean): Promise<void> {
    const job = this.find(id);
    if (job.status === "preparing" || job.status === "working") throw new RunnerError(409, "Stop it first.");
    if (job.status === "idle") {
      const unsaved = force ? [] : await this.options.operations.unsavedWork(id);
      if (unsaved.length) throw new RunnerError(409, `It has ${unsaved.join(", and ")}.`);
    }
    await this.options.operations.deleteJob(id);
    this.jobs.delete(id);
    await this.writes;
    await rm(this.eventsFile(id), { force: true });
    await rm(this.summaryFile(id), { force: true });
  }

  private record(id: string, event: TurnEvent): void {
    const n = (this.lengths.get(id) ?? 0) + 1;
    this.lengths.set(id, n);
    if (event.kind === "failed") this.options.log?.(`${id}: ERROR ${event.text}`);
    const line = JSON.stringify({ n, at: new Date().toISOString(), ...event } satisfies JobEvent);
    this.writes = this.writes.then(() => appendFile(this.eventsFile(id), `${line}\n`, { mode: 0o600 })).catch((error) => console.error(error));
  }

  private async update(job: JobSummary, status: JobStatus): Promise<void> {
    job.status = status;
    this.options.log?.(`${job.id}: ${status}${status === "idle" && job.turn_failed ? ", its turn didn't finish" : ""}`);
    await writeFile(this.summaryFile(job.id), JSON.stringify(job), { mode: 0o600 });
  }

  private readonly eventsFile = (id: string) => path.join(this.options.dir, `${id}.events.jsonl`);
  private readonly summaryFile = (id: string) => path.join(this.options.dir, `${id}.summary.json`);
}

/** Asks the agent to take the saflib it's been given, before anything else. */
function saflibMessage({ commit, date, subject, sub }: SaflibVersion & { sub: string }): string {
  const where = sub === "." ? "this repository" : `\`${sub}/\``;
  const steps = [
    `In ${where}, on your own branch, merge \`main\`. With no commits of your own there, that only moves the branch forward.`,
    ...(sub === "." ? [] : ["Read what changed there since the commit this repository had, and make the changes here that it calls for."]),
    "Run `npm install`, then `npm run verify`, and fix what they turn up.",
    ...(sub === "." ? [] : [`Commit the new \`${sub}\` commit here, with the lockfile and those changes, apart from the work below. It gets a section of its own in your review notes.`]),
  ];
  return `First, update saflib to the latest: ${commit.slice(0, 9)}, "${subject}" (${date.slice(0, 10)}). It's in ${where} as the branch \`main\`, so there's nothing to fetch.\n\n${steps.map((step) => `- ${step}`).join("\n")}`;
}

const reason = (error: unknown): string => {
  const { stderr, message } = error as { stderr?: unknown; message?: string };
  return String(stderr || message || error).trim().slice(-1000);
};
