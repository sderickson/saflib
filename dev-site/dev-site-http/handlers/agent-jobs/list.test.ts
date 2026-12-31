import { mkdtemp, rm } from "node:fs/promises";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import path from "node:path";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { RunnerClient, saveRunnerAddress } from "@saflib/dev-site-runner/lib/runner-client";
import { releaseSlimRouteTest } from "#test/slim-route-test.ts";
import { createDevSiteHttpApp, type DevSiteHttpAppLease } from "../../http.ts";
import { createAgentJobsRouter } from "./index.ts";

const job = {
  id: "shop-1",
  target: "shop",
  title: "Fix it",
  branch: "agent/shop-1",
  model: "claude-opus-5-6",
  status: "idle",
  created_at: "2026-01-02T00:00:00.000Z",
  fetched_commit: null,
  memory_mb: null,
  run: null, proposals: null,
};

/** What the runner was asked, and what it says to the next request. */
const asked: { route: string; body: unknown }[] = [];
let answer: { status: number; body: object } = { status: 200, body: { job } };

describe("agent jobs", () => {
  let dir: string;
  let runner: Server;
  let lease: DevSiteHttpAppLease;

  beforeAll(async () => {
    dir = await mkdtemp(path.join(tmpdir(), "agent-jobs-"));
    runner = createServer(async (req, res) => {
      let body = "";
      for await (const chunk of req) body += chunk;
      asked.push({ route: `${req.headers.authorization} ${req.method} ${req.url}`, body: body ? JSON.parse(body) : null });
      res.writeHead(answer.status).end(JSON.stringify(answer.body));
    });
    await new Promise<void>((resolve) => runner.listen(0, "127.0.0.1", resolve));
    await saveRunnerAddress(dir, { port: (runner.address() as AddressInfo).port, secret: "s", pid: 1 });
    lease = createDevSiteHttpApp({
      runner: new RunnerClient(dir),
      mounts: [{ kind: "router", createRouter: createAgentJobsRouter }],
    });
  });
  afterAll(async () => {
    releaseSlimRouteTest(lease);
    runner.close();
    await rm(dir, { recursive: true, force: true });
  });

  it("passes each request on to the runner", async () => {
    const message = "Fix <b>this</b>";
    const create = { target: "shop", message, model: "claude-opus-5-6", base: "main" };
    const responses = [
      await request(lease.app).post("/api/agent-jobs").send(create),
      await request(lease.app).post("/api/agent-jobs/shop-1/messages").send({ message }),
      await request(lease.app).put("/api/agent-jobs/shop-1/stop"),
      await request(lease.app).put("/api/agent-jobs/shop-1/run").send({ stack: "shop/dev" }),
      await request(lease.app).delete("/api/agent-jobs/shop-1/run"),
      await request(lease.app).delete("/api/agent-jobs/shop-1?force=true"),
      await request(lease.app).put("/api/agent-jobs/shop-1/restore"),
    ];
    expect(responses.map((r) => r.status)).toEqual([200, 200, 200, 200, 200, 204, 200]);
    expect(responses[0]!.body).toEqual({ job });
    answer = { status: 200, body: { job, events: [], run_log: "" } };
    expect((await request(lease.app).get("/api/agent-jobs/shop-1?after=7")).body).toEqual({ job, events: [], run_log: "" });
    expect(asked).toEqual([
      { route: "Bearer s POST /jobs", body: create },
      { route: "Bearer s POST /jobs/shop-1/messages", body: { message } },
      { route: "Bearer s POST /jobs/shop-1/stop", body: null },
      { route: "Bearer s POST /jobs/shop-1/run", body: { stack: "shop/dev" } },
      { route: "Bearer s DELETE /jobs/shop-1/run", body: null },
      { route: "Bearer s DELETE /jobs/shop-1?force=true&by=site", body: null },
      { route: "Bearer s POST /jobs/shop-1/restore", body: null },
      { route: "Bearer s GET /jobs/shop-1?after=7", body: null },
    ]);
  });

  it("gives the runner's reason when it turns one down", async () => {
    answer = { status: 409, body: { message: "Stop it first." } };
    const response = await request(lease.app).delete("/api/agent-jobs/shop-1");
    expect(response.status).toBe(409);
    expect(response.body.message).toBe("Stop it first.");
  });

  it("lists nothing, and says why, without a runner", async () => {
    const without = createDevSiteHttpApp({ mounts: [{ kind: "router", createRouter: createAgentJobsRouter }] });
    const response = await request(without.app).get("/api/agent-jobs");
    expect(response.body).toMatchObject({ targets: [], jobs: [] });
    expect(response.body.problem).toContain("saf-dev-site up");
    releaseSlimRouteTest(without);
  });
});
