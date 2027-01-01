import type { ChildProcess } from "node:child_process";
import { EventEmitter } from "node:events";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Deployments } from "./deployments.ts";
import { Landings } from "./landings.ts";
import { createRunnerServer } from "./runner-server.ts";
import { Runner, type JobOperations, type JobSummary } from "./runner.ts";

const TOKEN = "claude-token";
const saflib = { commit: "fedcba9876543", date: "2026-01-02T00:00:00Z", subject: "Mask codes", behind: 2, days_behind: 3 };
let dir: string;
let endTurn: () => void;
let stackLogs: EventEmitter;
let publish: ReturnType<typeof vi.fn<(job: JobSummary, notes: string) => Promise<string | null>>>;
let operations: { [K in keyof JobOperations]: ReturnType<typeof vi.fn<JobOperations[K]>> };

const makeRunner = async (log?: (line: string) => void) => {
  const runner = new Runner({
    dir,
    opsDir: "/ops",
    token: TOKEN,
    targets: () => [{ id: "shop", name: "Shop", repo: "/src/shop", products: [{ id: "store", name: "Store" }] }],
    operations,
    publish,
    log,
    saflibVersions: async () => new Map([["shop", saflib]]),
  });
  await runner.load();
  return runner;
};
const kinds = async (runner: Runner, id = "shop-1") => (await runner.events(id, 0)).map((e) => e.kind);

beforeEach(async () => {
  dir = await mkdtemp(path.join(tmpdir(), "runner-"));
  publish = vi.fn(async () => null);
  operations = {
    readNotes: vi.fn(async () => null),
    readProposals: vi.fn<JobOperations["readProposals"]>(async () => null),
    giveSaflib: vi.fn<JobOperations["giveSaflib"]>(async () => null),
    createJob: vi.fn(async () => ({})),
    sendToJob: vi.fn(async (_id, message, { onEvent }) => {
      onEvent({ type: "assistant", message: { content: [{ type: "text", text: `on it: ${message} ${TOKEN}` }] } });
      await new Promise<void>((resolve) => (endTurn = resolve));
      onEvent({ type: "result", is_error: false });
      return { ok: true, outOfMemory: false };
    }),
    fetchJobBranch: vi.fn(async () => [{ repo: "/src/shop", branch: "b", commit: "abcdef1234567" }]),
    unsavedWork: vi.fn(async () => [] as string[]),
    stopJob: vi.fn(async () => {}),
    listStacks: vi.fn(async () => ["store/dev"]),
    runStack: vi.fn(async (_id, { onLog }) => {
      onLog("clients | ready");
      return { url: "http://store.docker.localhost:8110", logs: (stackLogs = new EventEmitter()) as unknown as ChildProcess };
    }),
    stopStack: vi.fn(async () => {}),
    deleteJob: vi.fn(async () => {}),
    jobMemory: vi.fn(async () => new Map([["shop-1", 75]])),
  };
});
// A job may still be saving.
afterEach(() => rm(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 20 }));

const started = async (runner: Runner) => {
  await runner.create({ target: "shop", message: "fix it", model: "m", base: "main" });
  await vi.waitFor(async () => expect(await kinds(runner)).toEqual(["you", "agent"]));
};
const finished = async (runner: Runner) => {
  endTurn();
  await vi.waitFor(() => expect(runner.get("shop-1").status).toBe("idle"));
};

describe("Runner", () => {
  it("runs a job's turns in the background, copying its commits out after each", async () => {
    const runner = await makeRunner();
    await started(runner);
    expect(runner.get("shop-1").status).toBe("working");
    await expect(runner.send("shop-1", "also")).rejects.toMatchObject({ status: 409 });
    await finished(runner);
    expect(await kinds(runner)).toEqual(["you", "agent", "done", "copied"]);
    expect(runner.get("shop-1").fetched_commit).toBe("abcdef1234567");
    expect(JSON.stringify(await runner.events("shop-1", 0))).not.toContain(TOKEN);

    await runner.send("shop-1", "also");
    await vi.waitFor(async () => expect((await runner.events("shop-1", 4)).map((e) => e.kind)).toEqual(["you", "agent"]));
    await finished(runner);
  });

  it("publishes the agent's notes, asking it once to fix ones the dev site won't take", async () => {
    operations.readNotes.mockResolvedValue("# Notes");
    publish.mockResolvedValue("Check one option.");
    const runner = await makeRunner();
    await started(runner);
    endTurn();
    await vi.waitFor(() => expect(operations.sendToJob).toHaveBeenCalledTimes(2));
    expect(operations.sendToJob.mock.calls[1]![1]).toContain("Check one option.");
    await vi.waitFor(async () => expect((await kinds(runner)).at(-1)).toBe("agent"));
    await finished(runner);
    expect(operations.sendToJob).toHaveBeenCalledTimes(2);
    expect(publish).toHaveBeenLastCalledWith(expect.objectContaining({ id: "shop-1" }), "# Notes");
  });

  it("only starts one turn when two messages arrive together", async () => {
    const runner = await makeRunner();
    await started(runner);
    await finished(runner);
    const sent = await Promise.allSettled([runner.send("shop-1", "a"), runner.send("shop-1", "b")]);
    expect(sent.map((s) => s.status)).toEqual(["fulfilled", "rejected"]);
    await vi.waitFor(() => expect(operations.sendToJob).toHaveBeenCalledTimes(2));
    await finished(runner);
  });

  it("has the agent update to the latest saflib before its first message", async () => {
    operations.giveSaflib.mockResolvedValue({ ...saflib, sub: "saflib" });
    const runner = await makeRunner();
    await runner.create({ target: "shop", message: "fix it", model: "m", base: "main" });
    await vi.waitFor(async () => expect(await kinds(runner)).toEqual(["you", "tool", "agent"]));
    const sent = operations.sendToJob.mock.calls[0]![1];
    expect(sent).toContain('fedcba987, "Mask codes" (2026-01-02)');
    expect(sent.endsWith("Then:\n\nfix it")).toBe(true);
    await finished(runner);
    await runner.send("shop-1", "also");
    await vi.waitFor(() => expect(operations.sendToJob).toHaveBeenCalledTimes(2));
    expect(operations.sendToJob.mock.calls[1]![1]).toBe("also");
    await finished(runner);
  });

  it("goes on with the saflib it has when it can't get the latest", async () => {
    operations.giveSaflib.mockRejectedValue(new Error("offline"));
    const runner = await makeRunner();
    await runner.create({ target: "shop", message: "fix it", model: "m", base: "main" });
    await vi.waitFor(async () => expect(await kinds(runner)).toEqual(["you", "failed", "agent"]));
    expect(operations.sendToJob.mock.calls[0]![1]).toBe("fix it");
    await finished(runner);
    expect(runner.get("shop-1").turn_failed).toBe(false);
  });

  it("logs what jobs do, and what goes wrong", async () => {
    operations.sendToJob.mockRejectedValue(new Error("no space left"));
    const lines: string[] = [];
    const runner = await makeRunner((line) => lines.push(line));
    await runner.create({ target: "shop", message: "fix it", model: "m", base: "main" });
    await vi.waitFor(() => expect(lines.at(-1)).toBe("shop-1: idle, its turn didn't finish"));
    expect(lines).toEqual(["shop-1: preparing", "shop-1: working", "shop-1: ERROR no space left", "shop-1: idle, its turn didn't finish"]);
  });

  describe("running a job's product", () => {
    const idle = async () => {
      const runner = await makeRunner();
      await started(runner);
      await expect(runner.run("shop-1", "store/dev")).rejects.toMatchObject({ status: 409 });
      await finished(runner);
      return runner;
    };
    const runs = (runner: Runner, status: string | undefined) => vi.waitFor(() => expect(runner.get("shop-1").run?.status).toBe(status));

    it("starts it once the agent is idle, and says where it is", async () => {
      const runner = await idle();
      const running = runner.run("shop-1", "store/dev");
      await expect(runner.send("shop-1", "look")).rejects.toMatchObject({ status: 409 });
      await running;
      await runs(runner, "running");
      expect(runner.get("shop-1").run).toMatchObject({ stack: "store/dev", url: "http://store.docker.localhost:8110" });
      expect(runner.runLog("shop-1")).toBe("clients | ready");
      await expect(runner.run("shop-1", "store/dev")).rejects.toMatchObject({ status: 409 });
      await runner.stopRun("shop-1");
      expect(runner.get("shop-1").run).toBeNull();
      expect(operations.stopStack).toHaveBeenCalledTimes(1);
      // Its logs end because of that, which isn't a failure.
      stackLogs.emit("close");
      expect(runner.get("shop-1").run).toBeNull();
    });

    it("says why it didn't start, or that it ended, and can start it again", async () => {
      const runner = await idle();
      operations.runStack.mockRejectedValueOnce(new Error("Port 8110 is taken."));
      await runner.run("shop-1", "store/dev");
      await runs(runner, "failed");
      expect(runner.get("shop-1").run!.problem).toContain("Port 8110 is taken.");
      expect(operations.stopStack).toHaveBeenCalledTimes(1);
      await runner.run("shop-1", "store/dev");
      await runs(runner, "running");
      stackLogs.emit("close");
      await runs(runner, "failed");
    });

    it("cleans up one that was stopped while it was starting", async () => {
      const runner = await idle();
      let fail!: (error: Error) => void;
      operations.runStack.mockImplementationOnce(() => new Promise((_, reject) => (fail = reject)));
      await runner.run("shop-1", "store/dev");
      await runner.stopRun("shop-1");
      fail(new Error("It was stopped."));
      await new Promise((resolve) => setTimeout(resolve));
      expect(runner.get("shop-1").run).toBeNull();
    });

    it("starts it before the first message when the job asks for it", async () => {
      const runner = await makeRunner();
      await runner.create({ target: "shop", message: "fix it", model: "m", base: "main", stack: "store/dev" });
      await vi.waitFor(() => expect(operations.sendToJob).toHaveBeenCalled());
      expect(runner.get("shop-1").run?.status).toBe("running");
      await finished(runner);
    });
  });

  it("gives a job the ops data of every product in its repository", async () => {
    const runner = await makeRunner();
    await started(runner);
    expect(operations.createJob).toHaveBeenCalledWith(expect.objectContaining({ products: ["store"] }));
    await finished(runner);
  });

  it("has a triage job propose others, and remembers which were started", async () => {
    const saflibToo = [{ id: "shop", name: "Shop", repo: "/src/shop", products: [{ id: "store", name: "Store" }] }, { id: "saflib", name: "saflib", repo: "/src/saflib", products: [] }];
    const runner = new Runner({ dir, opsDir: "/ops", token: TOKEN, targets: () => saflibToo, operations, publish, saflibVersions: async () => new Map() });
    await runner.load();
    operations.readProposals.mockResolvedValue("[");
    const triage = await runner.create({ target: "triage", message: "Look", model: "m", base: "main" });
    expect(triage).toMatchObject({ id: "triage-1", target: "triage", proposals: [] });
    await vi.waitFor(() => expect(operations.sendToJob).toHaveBeenCalledTimes(1));
    expect(operations.createJob).toHaveBeenCalledWith(expect.objectContaining({ repo: "/src/saflib", products: ["store"], reads: [{ id: "shop", repo: "/src/shop" }] }));

    // It's asked once to fix what can't be read.
    endTurn();
    await vi.waitFor(() => expect(operations.sendToJob).toHaveBeenCalledTimes(2));
    expect(operations.sendToJob.mock.calls[1]![1]).toContain("couldn't take your proposals");
    operations.readProposals.mockResolvedValue(JSON.stringify([{ id: "fix", target: "shop", title: "Fix", message: "Fix it.", items: [] }]));
    endTurn();
    await vi.waitFor(() => expect(runner.get("triage-1").proposals).toHaveLength(1));
    expect(operations.fetchJobBranch).not.toHaveBeenCalled();
    expect(operations.giveSaflib).not.toHaveBeenCalled();

    await runner.create({ target: "shop", message: "Fix it.", model: "m", base: "main", proposal: { job: "triage-1", id: "fix" } });
    expect(runner.get("triage-1").proposals![0]!.job).toBe("shop-1");
    expect(runner.get("shop-1").proposals).toBeNull();
    await vi.waitFor(() => expect(operations.sendToJob).toHaveBeenCalledTimes(3));
    endTurn();
    await vi.waitFor(() => expect(runner.get("shop-1").status).toBe("idle"));
  });

  it("moves a job saved for a product to the product's repository", async () => {
    const saved = { id: "store-1", target: "store", title: "Old", branch: "b", model: "m", status: "idle", created_at: "2026-01-01T00:00:00Z", fetched_commit: null, memory_mb: null };
    await writeFile(path.join(dir, "store-1.summary.json"), JSON.stringify(saved));
    expect((await makeRunner()).get("store-1")).toMatchObject({ target: "shop", turn_failed: false });
  });

  it("says when the agent was stopped because its memory ran out", async () => {
    operations.sendToJob.mockResolvedValue({ ok: false, outOfMemory: true });
    const runner = await makeRunner();
    await runner.create({ target: "shop", message: "fix it", model: "m", base: "main" });
    await vi.waitFor(() => expect(runner.get("shop-1").status).toBe("idle"));
    expect((await runner.events("shop-1", 0)).some(({ kind, text }) => kind === "failed" && text.includes("ran out of memory"))).toBe(true);
    expect(runner.get("shop-1").turn_failed).toBe(true);
  });

  it("says why a job couldn't be set up", async () => {
    operations.createJob.mockRejectedValue(Object.assign(new Error("x"), { stderr: "no space left" }));
    const runner = await makeRunner();
    await runner.create({ target: "shop", message: "fix it", model: "m", base: "main" });
    await vi.waitFor(() => expect(runner.get("shop-1").status).toBe("failed"));
    expect((await runner.events("shop-1", 0)).at(-1)!.text).toContain("no space left");
  });

  it("won't delete work that isn't in the checkout unless told to", async () => {
    const runner = await makeRunner();
    await started(runner);
    await finished(runner);
    operations.unsavedWork.mockResolvedValue(["changes the agent hasn't committed"]);
    await expect(runner.delete("shop-1", { force: false, by: "a test" })).rejects.toMatchObject({ status: 409 });
    expect(operations.deleteJob).not.toHaveBeenCalled();
    await runner.delete("shop-1", { force: true, by: "a test" });
    expect(runner.list()).toEqual([]);
  });

  it("keeps a deleted job for a day, to restore as it was", async () => {
    const runner = await makeRunner();
    await started(runner);
    await finished(runner);
    const events = await runner.events("shop-1", 0);
    await runner.delete("shop-1", { force: false, by: "a test" });
    expect(operations.stopJob).toHaveBeenCalledWith("shop-1");
    expect(() => runner.get("shop-1")).toThrow("No such job.");
    await expect(runner.send("shop-1", "hi")).rejects.toMatchObject({ status: 404 });

    // Another runner knows of it too, and doesn't use its name again.
    const next = await makeRunner();
    expect(next.list()).toEqual([]);
    expect(next.listDeleted().map(({ id }) => id)).toEqual(["shop-1"]);
    expect((await next.create({ target: "shop", message: "more", model: "m", base: "main" })).id).toBe("shop-2");
    await next.restore("shop-1");
    expect(next.listDeleted()).toEqual([]);
    expect(await next.events("shop-1", 0)).toEqual(events);
    await expect(next.restore("shop-1")).rejects.toMatchObject({ status: 404 });
    expect(operations.deleteJob).not.toHaveBeenCalled();
  });

  it("deletes it for good after that", async () => {
    const runner = await makeRunner();
    await started(runner);
    await finished(runner);
    await runner.delete("shop-1", { force: false, by: "a test" });
    vi.useFakeTimers({ toFake: ["Date"], now: Date.now() + 25 * 60 * 60_000 });
    expect(runner.listDeleted()).toEqual([]);
    vi.useRealTimers();
    expect(operations.deleteJob).toHaveBeenCalledExactlyOnceWith("shop-1");
    await vi.waitFor(async () => expect((await makeRunner()).listDeleted()).toEqual([]));
    await expect(runner.restore("shop-1")).rejects.toMatchObject({ status: 404 });
  });

  it("says what each job's containers use, and stops them all when it closes", async () => {
    const runner = await makeRunner();
    await started(runner);
    runner.list();
    await vi.waitFor(() => expect(runner.list()[0]!.memory_mb).toBe(75));
    await runner.close();
    expect(operations.stopJob).toHaveBeenCalledWith("shop-1");
    await finished(runner);
  });

  it("keeps jobs across a restart, ending a turn that was cut off", async () => {
    const first = await makeRunner();
    await started(first);
    const second = await makeRunner();
    expect(second.get("shop-1")).toMatchObject({ status: "idle", turn_failed: true });
    expect(operations.stopJob).toHaveBeenCalledWith("shop-1");
    expect((await second.events("shop-1", 0)).at(-1)).toMatchObject({ n: 3, kind: "failed" });
    await finished(first);
  });
});

describe("createRunnerServer", () => {
  it("answers only with the secret, and only its own routes", async () => {
    const server = createRunnerServer({ runner: await makeRunner(), landings: new Landings([], []), deployments: new Deployments([], [], tmpdir()), repos: [] }, "s3cret");
    await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
    const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    const ask = (route: string, authorization: string, init: RequestInit = {}) => fetch(url + route, { ...init, headers: { authorization } });
    expect((await ask("/jobs", "Bearer wrong!")).status).toBe(401);
    const listed = await (await ask("/jobs", "Bearer s3cret")).json();
    expect(listed).toEqual({ targets: [{ id: "shop", name: "Shop", products: [{ id: "store", name: "Store" }], saflib: null, stacks: [] }], jobs: [], deleted: [] });
    expect((await (await ask("/jobs", "Bearer s3cret")).json()).targets[0].saflib).toEqual(saflib);
    expect((await ask("/exec", "Bearer s3cret", { method: "POST", body: "{}" })).status).toBe(404);
    const unknown = await ask("/jobs", "Bearer s3cret", { method: "POST", body: JSON.stringify({ target: "../etc", message: "x", model: "m", base: "main" }) });
    expect(unknown.status).toBe(400);
    server.close();
  });
});
