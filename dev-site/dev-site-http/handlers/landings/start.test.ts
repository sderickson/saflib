import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import request from "supertest";
import { RunnerClient, RunnerRequestError } from "@saflib/dev-site-runner/lib/runner-client";
import { releaseSlimRouteTest } from "#test/slim-route-test.ts";
import { createDevSiteHttpApp, type DevSiteHttpAppLease } from "../../http.ts";
import { createLandingsRouter } from "./index.ts";

describe("landings", () => {
  let lease: DevSiteHttpAppLease;
  const runner = new RunnerClient("/nowhere");
  const landing = { target: "shop", branch: "agent/shop-1", commit: "c0ffee", status: "running" as const, step: null, log: "" };
  const { target: _, ...rest } = landing;
  const seen = { repo: "@shop", ...rest };

  beforeAll(() => {
    lease = createDevSiteHttpApp({ runner, mounts: [{ kind: "router", createRouter: createLandingsRouter }] });
  });
  afterAll(() => {
    releaseSlimRouteTest(lease);
  });

  it("asks the runner to land a product's branch, or the dev site's own", async () => {
    runner.land = vi.fn(async () => ({ landing }));
    const response = await request(lease.app).post("/api/landings").send({ repo: "@shop", branch: landing.branch, commit: "c0ffee" });
    expect(response.body).toEqual({ landing: seen });
    await request(lease.app).post("/api/landings").send({ branch: "topic", commit: "abc" });
    expect((await request(lease.app).post("/api/landings").send({ branch: "topic" })).status).toBe(400);
    expect(vi.mocked(runner.land).mock.calls).toEqual([[{ target: "shop", branch: landing.branch, commit: "c0ffee" }], [{ target: "saflib", branch: "topic", commit: "abc" }]]);
  });

  it("asks the runner to stop landing one", async () => {
    runner.cancelLanding = vi.fn(async () => ({ landing }));
    const response = await request(lease.app).put("/api/landings/cancel").send({ repo: "@shop", branch: landing.branch });
    expect(response.body).toEqual({ landing: seen });
    expect(runner.cancelLanding).toHaveBeenCalledWith({ target: "shop", branch: landing.branch });
  });

  it("asks the runner to go ahead with the step that was shown", async () => {
    runner.confirmLanding = vi.fn(async () => ({ landing }));
    const step = { branch: landing.branch, action: "merge", commit: "abc" };
    const response = await request(lease.app).put("/api/landings/confirm").send({ repo: "@shop", ...step });
    expect(response.body).toEqual({ landing: seen });
    expect(runner.confirmLanding).toHaveBeenCalledWith({ target: "shop", ...step });
    expect((await request(lease.app).put("/api/landings/confirm").send({ ...step, action: "deploy" })).status).toBe(400);
  });

  it("lists them, or says why there can't be any", async () => {
    runner.landings = async () => ({ landings: [landing] });
    expect((await request(lease.app).get("/api/landings")).body).toEqual({ problem: null, landings: [seen] });
    runner.landings = async () => {
      throw new RunnerRequestError(503, "It isn't running.");
    };
    expect((await request(lease.app).get("/api/landings")).body).toEqual({ problem: "It isn't running.", landings: [] });
  });
});
