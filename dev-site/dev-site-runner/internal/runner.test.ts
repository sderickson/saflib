import { mkdtemp, rm } from "node:fs/promises";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Landings } from "./landings.ts";
import { createRunnerServer } from "./runner-server.ts";
import { Runner, type JobOperations, type JobSummary } from "./runner.ts";

const TOKEN = "claude-token";
const saflib = { commit: "fedcba9876543", date: "2026-01-02T00:00:00Z", subject: "Mask codes", behind: 2 };
let dir: string;
let endTurn: () => void;
let publish: ReturnType<typeof vi.fn<(job: JobSummary, notes: string) => Promise<string | null>>>;
let operations: { [K in keyof JobOperations]: ReturnType<typeof vi.fn<JobOperations[K]>> };

const makeRunner = async () => {
  const runner = new Runner({
    dir,
    opsDir: "/ops",
    token: TOKEN,
    targets: () => [{ id: "shop", name: "Shop", repo: "/src/shop", ops: true }],
    operations,
    publish,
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
    giveSaflib: vi.fn(async () => ({ ...saflib, behind: 0, sub: "saflib" })),
    createJob: vi.fn(async () => ({})),
    sendToJob: vi.fn(async (_id, message, { onEvent }) => {
      onEvent({ type: "assistant", message: { content: [{ type: "text", text: `on it: ${message} ${TOKEN}` }] } });
      await new Promise<void>((resolve) => (endTurn = resolve));
      onEvent({ type: "result", is_error: false });
      return { ok: true };
    }),
    fetchJobBranch: vi.fn(async () => [{ repo: "/src/shop", branch: "b", commit: "abcdef1234567" }]),
    unsavedWork: vi.fn(async () => [] as string[]),
    stopJob: vi.fn(async () => {}),
    deleteJob: vi.fn(async () => {}),
    jobMemory: vi.fn(async () => new Map([["shop-1", 75]])),
  };
});
afterEach(() => rm(dir, { recursive: true, force: true }));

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

  it("gives the agent the latest saflib, then asks it to update", async () => {
    const runner = await makeRunner();
    await started(runner);
    await expect(runner.updateSaflib("shop-1")).rejects.toMatchObject({ status: 409 });
    await finished(runner);
    await runner.updateSaflib("shop-1");
    await vi.waitFor(() => expect(operations.sendToJob).toHaveBeenCalledTimes(2));
    expect(operations.giveSaflib).toHaveBeenCalledWith("shop-1");
    expect(operations.sendToJob.mock.calls[1]![1]).toContain('fedcba987, "Mask codes" (2026-01-02)');
    await finished(runner);

    operations.giveSaflib.mockRejectedValue(new Error("It already has the latest."));
    await runner.updateSaflib("shop-1");
    await vi.waitFor(() => expect(runner.get("shop-1").status).toBe("idle"));
    expect((await runner.events("shop-1", 0)).at(-1)).toMatchObject({ kind: "failed", text: "Couldn't update saflib: It already has the latest." });
    expect(operations.sendToJob).toHaveBeenCalledTimes(2);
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
    await expect(runner.delete("shop-1", false)).rejects.toMatchObject({ status: 409 });
    expect(operations.deleteJob).not.toHaveBeenCalled();
    await runner.delete("shop-1", true);
    expect(runner.list()).toEqual([]);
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
    expect(second.get("shop-1").status).toBe("idle");
    expect(operations.stopJob).toHaveBeenCalledWith("shop-1");
    expect((await second.events("shop-1", 0)).at(-1)).toMatchObject({ n: 3, kind: "failed" });
    await finished(first);
  });
});

describe("createRunnerServer", () => {
  it("answers only with the secret, and only its own routes", async () => {
    const server = createRunnerServer(await makeRunner(), new Landings([], []), "s3cret");
    await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
    const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    const ask = (route: string, authorization: string, init: RequestInit = {}) => fetch(url + route, { ...init, headers: { authorization } });
    expect((await ask("/jobs", "Bearer wrong!")).status).toBe(401);
    const listed = await (await ask("/jobs", "Bearer s3cret")).json();
    expect(listed).toEqual({ targets: [{ id: "shop", name: "Shop", saflib: null }], jobs: [] });
    expect((await (await ask("/jobs", "Bearer s3cret")).json()).targets[0].saflib).toEqual(saflib);
    expect((await ask("/exec", "Bearer s3cret", { method: "POST", body: "{}" })).status).toBe(404);
    const unknown = await ask("/jobs", "Bearer s3cret", { method: "POST", body: JSON.stringify({ target: "../etc", message: "x", model: "m", base: "main" }) });
    expect(unknown.status).toBe(400);
    server.close();
  });
});
