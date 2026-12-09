import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import { makeAdminHeaders, makeUserHeaders } from "@saflib/express";
import {
  acquireRouterSlimRouteTest,
  releaseSlimRouteTest,
  type SlimRouteTestContext,
} from "#test/slim-route-test.ts";
import { createSupportMaintenanceRouter } from "./index.ts";

describe("runSupportAutoCloseMaintenance", () => {
  let ctx: SlimRouteTestContext;
  beforeAll(() => {
    ctx = acquireRouterSlimRouteTest(createSupportMaintenanceRouter);
  });
  afterAll(() => releaseSlimRouteTest(ctx));

  it("runs the pass for a site admin", async () => {
    const response = await request(ctx.app).post("/maintenance/support-auto-close").set(makeAdminHeaders()).send({});
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ reminded: 0, closed: 0 });
  });

  it("is admin only", async () => {
    const response = await request(ctx.app).post("/maintenance/support-auto-close").set(makeUserHeaders()).send({});
    expect(response.status).toBe(403);
  });
});
