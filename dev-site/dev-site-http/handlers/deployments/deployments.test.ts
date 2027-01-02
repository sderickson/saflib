import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import request from "supertest";
import { RunnerClient, RunnerRequestError } from "@saflib/dev-site-runner/lib/runner-client";
import { releaseSlimRouteTest } from "#test/slim-route-test.ts";
import { createDevSiteHttpApp, type DevSiteHttpAppLease } from "../../http.ts";
import { createDeploymentsRouter } from "./index.ts";

describe("deployments", () => {
  let lease: DevSiteHttpAppLease;
  const runner = new RunnerClient("/nowhere");
  const deployment = { target: "shop", branch: null, status: "checking" as const, comparison: null, plan: null, log: "", commit: "a", same: ["b"], compared_at: null, ended_at: null };
  const seen = { repo: "@shop", branch: null, status: "checking", comparison: null, plan: null, log: "", ended_at: null };

  beforeAll(() => {
    lease = createDevSiteHttpApp({ runner, mounts: [{ kind: "router", createRouter: createDeploymentsRouter }] });
  });
  afterAll(() => {
    releaseSlimRouteTest(lease);
  });

  it("asks the runner to check, confirm and call off a deploy", async () => {
    runner.deploy = vi.fn(async () => ({ deployment }));
    runner.confirmDeployment = vi.fn(async () => ({ deployment }));
    runner.cancelDeployment = vi.fn(async () => ({ deployment }));
    expect((await request(lease.app).post("/api/deployments").send({ repo: "@shop" })).body).toEqual({ deployment: seen });
    await request(lease.app).post("/api/deployments").send({ repo: "@shop", branch: "topic", commit: "abc" });
    expect((await request(lease.app).post("/api/deployments").send({ repo: "@shop", branch: "topic" })).status).toBe(400);
    await request(lease.app).put("/api/deployments/confirm").send({ repo: "@shop", action: "deploy", commit: "abc" });
    await request(lease.app).put("/api/deployments/cancel").send({ repo: "@shop" });
    expect(vi.mocked(runner.deploy).mock.calls).toEqual([[{ target: "shop", branch: null }], [{ target: "shop", branch: "topic", commit: "abc" }]]);
    expect(runner.confirmDeployment).toHaveBeenCalledWith({ target: "shop", action: "deploy", commit: "abc" });
    expect(runner.cancelDeployment).toHaveBeenCalledWith({ target: "shop" });
  });

  it("needs to be told which plan it's saying yes to", async () => {
    expect((await request(lease.app).put("/api/deployments/confirm").send({ repo: "@shop" })).status).toBe(400);
  });

  it("lists them, or says why there can't be any", async () => {
    runner.deployments = async () => ({ deployments: [deployment] });
    expect((await request(lease.app).get("/api/deployments")).body).toEqual({ problem: null, deployments: [seen] });
    runner.deployments = async () => {
      throw new RunnerRequestError(503, "It isn't running.");
    };
    expect((await request(lease.app).get("/api/deployments")).body).toEqual({ problem: "It isn't running.", deployments: [] });
  });
});
