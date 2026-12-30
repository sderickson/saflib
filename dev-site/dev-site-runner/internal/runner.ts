import { appendFile, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { parseProposals, triageMessage, TRIAGE, type JobProposal } from "./proposals.ts";
import type { SaflibVersion } from "./saflib-version.ts";
import type { Stack } from "./stack.ts";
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
  /** The repository it works on, or `triage`, which works on none. */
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
  /** The product running from its clone; null when it isn't. */
  run: JobRun | null;
  /** The jobs a triage job proposes; null for any other. */
  proposals: JobProposal[] | null;
  /** When it was deleted, while it can still be restored; null when it wasn't. */
  deleted_at: string | null;
}

/** A product being run from a job's clone. */
export interface JobRun {
  /** The dev stack's folder. */
  stack: string;
  status: "starting" | "running" | "failed";
  /** Where it answers, once it's running. */
  url: string | null;
  /** Why it failed. */
  problem: string | null;
}

/** What a new job needs. */
export interface NewJob {
  target: string;
  message: string;
  model: string;
  /** Where its branch starts: the main branch, or what's checked out (without uncommitted changes). */
  base: "main" | "current";
  /** The dev stack to run from the start, by its folder. */
  stack?: string | null;
  /** The proposal it comes from, and the triage job that made it. */
  proposal?: { job: string; id: string } | null;
}

/** The parts of `jobs.ts` the runner drives; tests pass fakes. */
export interface JobOperations {
  createJob(options: { id: string; repo: string; branch: string; base: "main" | "current"; products: string[]; opsDir: string; reads?: { id: string; repo: string }[] }): Promise<unknown>;
  sendToJob(
    id: string,
    message: string,
    options: { token: string; opsDir: string; model?: string; onEvent: (event: Record<string, unknown>) => void },
  ): Promise<{ ok: boolean; outOfMemory: boolean }>;
  fetchJobBranch(id: string): Promise<{ repo: string; branch: string; commit: string }[]>;
  /** Puts the latest saflib in its clone; `sub` is where that is. Null when it already has it. */
  giveSaflib(id: string): Promise<(SaflibVersion & { sub: string }) | null>;
  readProposals(id: string): Promise<string | null>;
  readNotes(id: string): Promise<string | null>;
  unsavedWork(id: string): Promise<string[]>;
  stopJob(id: string): Promise<void>;
  /** The dev stacks a repository has, by folder. */
  listStacks(repo: string): Promise<string[]>;
  runStack(id: string, options: { stack: string; opsDir: string; onLog: (chunk: string) => void }): Promise<Stack>;
  stopStack(id: string): Promise<void>;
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
/** How long a deleted job can be restored. */
const RESTORABLE_MS = 24 * 60 * 60_000;
const OUT_OF_MEMORY = "The agent was stopped because its container ran out of memory. Its files are as it left them: send a message to go on, and have it run less at once.";
const MAX_RUN_LOG = 20_000;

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
  private stacks = new Map<string, string[]>();
  private targetsAsked = 0;
  /** What each job's product has logged. */
  private readonly runLogs = new Map<string, string>();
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
      const job: JobSummary = { ...saved, target: repo?.id ?? saved.target, turn_failed: saved.turn_failed ?? false, run: null, proposals: saved.proposals ?? null, deleted_at: saved.deleted_at ?? null };
      this.jobs.set(job.id, job);
      this.lengths.set(job.id, (await this.readEvents(job.id)).length);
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
    this.purge();
  }

  targets(): JobTarget[] {
    return this.options.targets();
  }

  /** What a job can work on, with each one's dev stacks and saflib, once they've been looked up. */
  listTargets(): (Omit<JobTarget, "repo"> & { saflib: SaflibVersion | null; stacks: string[] })[] {
    if (Date.now() - this.targetsAsked >= SAFLIB_MS) {
      this.targetsAsked = Date.now();
      for (const { id, repo } of this.targets()) {
        this.options.operations.listStacks(repo).then(
          (stacks) => this.stacks.set(id, stacks),
          (error) => console.error(error),
        );
      }
      this.options.saflibVersions(this.targets()).then(
        (versions) => (this.saflib = versions),
        (error) => console.error(error),
      );
    }
    return this.targets().map(({ id, name, products }) => ({ id, name, products, saflib: this.saflib.get(id) ?? null, stacks: this.stacks.get(id) ?? [] }));
  }

  /** Every job, newest first. Memory is from the last time Docker was asked. */
  list(): JobSummary[] {
    this.askMemory();
    return [...this.jobs.values()].filter((job) => !job.deleted_at).sort((a, b) => b.created_at.localeCompare(a.created_at)).map((job) => this.withMemory(job));
  }

  get(id: string): JobSummary {
    return this.withMemory(this.find(id));
  }

  private find(id: string): JobSummary {
    const job = this.jobs.get(id);
    if (!job || job.deleted_at) throw new RunnerError(404, "No such job.");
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
    for (const job of this.jobs.values()) job.run = null;
    const started = [...this.jobs.values()].filter((job) => job.status === "working" || job.status === "idle");
    for (const job of started) if (job.status === "working") this.stopping.add(job.id);
    await Promise.allSettled(started.map((job) => this.options.operations.stopJob(job.id)));
    await this.writes;
  }

  /** A job's conversation after event `after`. */
  async events(id: string, after: number): Promise<JobEvent[]> {
    this.find(id);
    return (await this.readEvents(id)).filter((event) => event.n > after);
  }

  private async readEvents(id: string): Promise<JobEvent[]> {
    await this.writes;
    const text = await readFile(this.eventsFile(id), "utf8").catch(() => "");
    return text
      .split("\n")
      .filter(Boolean)
      .map((line) => JSON.parse(line) as JobEvent);
  }

  /** Starts a job and returns at once; setting up and the first turn go on in the background. */
  async create(input: NewJob): Promise<JobSummary> {
    const target = input.target === TRIAGE ? this.triageTarget() : this.targets().find((t) => t.id === input.target);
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
      run: null,
      proposals: target.id === TRIAGE ? [] : null,
      deleted_at: null,
    };
    this.jobs.set(id, job);
    this.lengths.set(id, 0);
    await this.update(job, "preparing");
    this.record(id, { kind: "you", text: input.message });
    const from = input.proposal && this.jobs.get(input.proposal.job);
    const proposal = from?.proposals?.find((listed) => listed.id === input.proposal!.id);
    if (proposal) {
      proposal.job = id;
      await this.save(from!);
    }
    void this.prepare(job, target, input);
    return { ...job };
  }

  /** What a triage job works from: saflib, with every product's ops data. */
  private triageTarget(): JobTarget | undefined {
    const saflib = this.targets().find(({ id }) => id === "saflib");
    return saflib && { ...saflib, id: TRIAGE, products: this.targets().flatMap(({ products }) => products) };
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
        ...(job.proposals && { reads: this.targets().filter(({ id }) => id !== "saflib").map(({ id, repo }) => ({ id, repo })) }),
      });
    } catch (error) {
      this.record(job.id, { kind: "failed", text: `Couldn't set up: ${reason(error)}` });
      await this.update(job, "failed");
      return;
    }
    if (job.proposals) {
      const others = this.list().filter(({ target: on, status }) => on !== TRIAGE && status !== "failed");
      await this.turn(job, triageMessage(input.message, this.targets(), others));
      return;
    }
    const message = await this.withSaflib(job, input.message);
    if (input.stack) await this.startRun(job, input.stack);
    await this.turn(job, message);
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
    if (job.run?.status === "starting") throw new RunnerError(409, "Its product is starting; its agent can take a message after that.");
    // Before anything is awaited, so two at once can't both start.
    job.status = "working";
    this.record(id, { kind: "you", text: message });
    void this.turn(job, message);
    return { ...job };
  }

  /** Runs the product from a job's clone, one of its dev stacks, and returns at once. */
  async run(id: string, stack: string): Promise<JobSummary> {
    const job = this.find(id);
    if (job.status !== "idle") throw new RunnerError(409, "Its product can be started once its agent is idle.");
    if (job.run && job.run.status !== "failed") throw new RunnerError(409, "It's already running.");
    void this.startRun(job, stack);
    return { ...job };
  }

  private async startRun(job: JobSummary, stack: string): Promise<void> {
    const run: JobRun = { stack, status: "starting", url: null, problem: null };
    job.run = run;
    this.runLogs.set(job.id, "");
    this.options.log?.(`${job.id}: starting ${stack}`);
    // Once it's been stopped, or started again, this isn't the job's run any more.
    const failed = async (problem: string) => {
      if (job.run !== run) return;
      Object.assign(run, { status: "failed", url: null, problem });
      this.record(job.id, { kind: "failed", text: `${stack} isn't running: ${problem}` });
      await this.options.operations.stopStack(job.id).catch((error) => console.error(error));
    };
    try {
      const onLog = (chunk: string) => {
        if (job.run === run) this.runLogs.set(job.id, ((this.runLogs.get(job.id) ?? "") + chunk).slice(-MAX_RUN_LOG));
      };
      const { url, logs } = await this.options.operations.runStack(job.id, { stack, opsDir: this.options.opsDir, onLog });
      if (job.run !== run) return;
      Object.assign(run, { status: "running", url });
      this.record(job.id, { kind: "copied", text: `${stack} is running at ${url}` });
      this.options.log?.(`${job.id}: running at ${url}`);
      logs.on("close", () => void failed("all its services stopped."));
    } catch (error) {
      await failed(reason(error));
    }
  }

  /** Stops a job's product. Its agent goes on. */
  async stopRun(id: string): Promise<JobSummary> {
    const job = this.find(id);
    job.run = null;
    await this.options.operations.stopStack(id);
    this.memory.delete(id);
    return { ...job };
  }

  /** The end of what a job's product has logged. */
  runLog(id: string): string {
    return this.find(id).run ? (this.runLogs.get(id) ?? "") : "";
  }

  /** Runs a turn; `correcting` when it's the runner asking for better notes, which it does once. */
  private async turn(job: JobSummary, message: string, correcting = false): Promise<void> {
    const { operations, token, opsDir } = this.options;
    let problem: string | null = null;
    let finished = false;
    let ended: "done" | "failed" = "failed";
    try {
      await this.update(job, "working");
      const { outOfMemory } = await operations.sendToJob(job.id, message, {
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
      if (!finished) this.record(job.id, { kind: "failed", text: this.stopping.has(job.id) ? "Stopped." : outOfMemory ? OUT_OF_MEMORY : "The agent ended without finishing." });
      // A triage job has nothing to copy: it only proposes.
      const copied = job.proposals ? [] : await operations.fetchJobBranch(job.id);
      const commit = copied.at(-1)?.commit;
      if (commit && commit !== job.fetched_commit) {
        job.fetched_commit = commit;
        this.record(job.id, { kind: "copied", text: `${job.branch} is in your checkout, at ${commit.slice(0, 9)}.` });
      }
      if (job.fetched_commit) problem = await this.publishNotes(job);
      if (job.proposals) problem = await this.takeProposals(job, job.proposals);
    } catch (error) {
      ended = "failed";
      this.record(job.id, { kind: "failed", text: reason(error).replaceAll(token, "[token]") });
    }
    const stopped = this.stopping.delete(job.id);
    if (problem && !correcting && !stopped) {
      const correction = `The dev site couldn't take your ${job.proposals ? "proposals" : "review notes"}. Fix the file; nothing else needs to change.\n\n${problem}`;
      this.record(job.id, { kind: "you", text: correction });
      await this.turn(job, correction, true);
      return;
    }
    job.turn_failed = ended === "failed";
    await this.update(job, "idle");
  }

  /** Takes over the list of jobs a triage agent wrote, if it did. Returns what it should fix in it. */
  private async takeProposals(job: JobSummary, before: JobProposal[]): Promise<string | null> {
    const json = await this.options.operations.readProposals(job.id);
    if (!json) return null;
    const read = parseProposals(json, this.targets(), before);
    if ("problem" in read) {
      this.record(job.id, { kind: "failed", text: read.problem });
      return read.problem;
    }
    job.proposals = read.proposals;
    return null;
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
    job.run = null;
    if (job.status !== "failed") await this.options.operations.stopJob(id);
    this.memory.delete(id);
  }

  /**
   * Takes a job off the list; refused while it's busy, or when it has work
   * nowhere else and `force` isn't set. {@link restore} brings it back until
   * it's really deleted, a day later.
   */
  async delete(id: string, options: { force: boolean; by: string }): Promise<void> {
    const job = this.find(id);
    if (job.status === "preparing" || job.status === "working") throw new RunnerError(409, "Stop it first.");
    if (job.status === "idle") {
      const unsaved = options.force ? [] : await this.options.operations.unsavedWork(id);
      if (unsaved.length) throw new RunnerError(409, `It has ${unsaved.join(", and ")}.`);
      await this.stop(id);
    }
    job.deleted_at = new Date().toISOString();
    await this.save(job);
    this.options.log?.(`${id}: deleted from ${options.by}; it can be restored for a day`);
  }

  /** Brings back a job that was deleted, as it was. */
  async restore(id: string): Promise<JobSummary> {
    const job = this.jobs.get(id);
    if (!job?.deleted_at) throw new RunnerError(404, "There's no deleted job with that name.");
    job.deleted_at = null;
    await this.save(job);
    this.options.log?.(`${id}: restored`);
    return { ...job };
  }

  /** The jobs that can still be restored, the last deleted first. */
  listDeleted(): JobSummary[] {
    this.purge();
    return [...this.jobs.values()].filter((job) => job.deleted_at).sort((a, b) => b.deleted_at!.localeCompare(a.deleted_at!));
  }

  /** Deletes for good what was deleted long enough ago. What fails is tried again by the next runner. */
  private purge(): void {
    for (const { id, deleted_at } of this.jobs.values()) {
      if (!deleted_at || Date.now() - Date.parse(deleted_at) < RESTORABLE_MS) continue;
      this.jobs.delete(id);
      this.runLogs.delete(id);
      this.remove(id).then(
        () => this.options.log?.(`${id}: deleted for good`),
        (error) => console.error(error),
      );
    }
  }

  private async remove(id: string): Promise<void> {
    await this.options.operations.deleteJob(id);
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
    await this.save(job);
  }

  private save = (job: JobSummary): Promise<void> => writeFile(this.summaryFile(job.id), JSON.stringify(job), { mode: 0o600 });

  private readonly eventsFile = (id: string) => path.join(this.options.dir, `${id}.events.jsonl`);
  private readonly summaryFile = (id: string) => path.join(this.options.dir, `${id}.summary.json`);
}

/** Asks the agent to take the saflib it's been given, before anything else. */
function saflibMessage({ commit, date, subject, sub }: SaflibVersion & { sub: string }): string {
  const where = sub === "." ? "this repository" : `\`${sub}/\``;
  const steps = [
    `In ${where}, on your own branch, merge \`main\`. With no commits of your own there, that only moves the branch forward.`,
    ...(sub === "." ? [] : ["Read what changed there since the commit this repository had, and make the changes here that it calls for."]),
    ...(sub === "." ? [] : ["If the `typecheck` script in `package.json` still runs `vue-tsc` over everything at once, have it use `saf-typecheck`, which needs far less memory."]),
    "Run `npm install`, then `npm run verify`, and fix what they turn up.",
    ...(sub === "." ? [] : [`Commit the new \`${sub}\` commit here, with the lockfile and those changes, apart from the work below. It gets a section of its own in your review notes.`]),
  ];
  return `First, update saflib to the latest: ${commit.slice(0, 9)}, "${subject}" (${date.slice(0, 10)}). It's in ${where} as the branch \`main\`, so there's nothing to fetch.\n\n${steps.map((step) => `- ${step}`).join("\n")}`;
}

const reason = (error: unknown): string => {
  const { stderr, message } = error as { stderr?: unknown; message?: string };
  return String(stderr || message || error).trim().slice(-1000);
};
